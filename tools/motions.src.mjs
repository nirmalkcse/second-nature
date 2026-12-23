/**
 * The source of the motion inventory. `node tools/build-motions.mjs` checks it and writes
 * assets/motions.json, references/motion/inventory.md and references/motion/use-cases.md.
 *
 * A row: id | name | what is seen | the real thing it borrows from | how | ours | cost | fits | without motion
 * ours: `module.export` in assets/, or - when there is none. cost: low, medium, high (work and frame time together).
 */
export const FAMILIES = [
  { id: 'arrive', name: 'Arriving and leaving', say: 'One thing gets an entrance. The rest is simply there.', rows: `
mask-line | Lines from behind an edge | Each line of a headline slides up from a hidden edge and leaves through the top, faster than it came | a theatre fly bar | clip each line, move it by its own height, 60 ms apart | choreo | low | headline, title, brand, page | the line is there
settle-in | Set down, not faded in | The object comes from slightly above and larger, lands, and its shadow tightens | putting a cup on a table | scale 1.04 to 1 with y −8 px, shadow blur halves, critically damped | physics.springAt | low | product, card, dialog | shown in place
unfold | Unfolds from its crease | A panel opens in folds and the light on each fold changes | a letter, a map | hinged strips, angle from progress, shade by sine | transitions.foldPanel | low | disclosure, menu, invitation, map | opens at once
unroll | Rolls out along the floor | A surface unrolls from a tube, thick at the roll, flat behind it | a rug, a blueprint | cylinder maths: arc length kept, radius shrinks as it empties | choreo | medium | plan, poster, menu | flat from the start
assemble | Parts find their places | Pieces travel on arcs, overlap by a third, the last one clicks | a flat-pack done by an expert | exploded offsets per part, eased by distance, one accent at the end | stage | medium | product, brand, onboarding | assembled
develop | Comes up like a print | The picture appears from its darkest tones, unevenly, edges last | a darkroom tray | threshold on luminance plus noise, 900 ms, once | lens | low | photograph, portfolio, archive | the finished picture
stencil | Cut away to reveal | A shape is punched out and falls, showing what is behind | a hole punch, a stencil | mask path, the off-cut falls with spin | choreo | low | offer, event, launch | the hole is there
curtain | Drawn aside | Two cloths part with a lag at the hem | a stage curtain | cloth hung from a moving rail, or two warped masks | simulate | medium | event, opening, theatre | open
leave-with | Leaves with what caused it | The item goes to where it now lives: the basket, the folder, the archive | putting a letter in a tray | shared element from place to place, scale to the target, 280 ms | transitions.sharedExpand | low | shop, mail, files | it is there; a line says so
ink-in | Drawn before your eyes | A drawing is inked stroke by stroke in the order a hand would do it, pressure varying | a pen | stroke-dashoffset in hand order, width by speed | transitions.drawLine | low | illustration, map, signature, explainer | the finished drawing` },
  { id: 'cut', name: 'Cuts and segues', say: 'A change of place, told by one thing the two places share.', rows: `
match-cut | A shape becomes another | The round thing in one scene is the round thing in the next | film editing | align outline, size and position across the cut; cut on movement, no fade | story | medium | story, case study, campaign, timeline | a plain cut
carry-over | One object crosses the cut | The cover you pressed is the header of the next page | handing something over | view transition with a shared name, or shared bounds | transitions.sharedExpand | low | shop, portfolio, library, app | instant change
iris | Closes on the last thing you looked at | A circle closes on the pressed point and opens on the next scene | a silent film camera | clip-path circle, closing faster than opening, soft edge | transitions.themeWipe | low | game, brand, theme, lesson | a cut
shutter | Blades sweep across | Slats or a diagonal shutter pass once | a leaf shutter, blinds | clip-path polygon with staggered slats | transitions.themeWipe | low | photo, gallery, theme | a cut
whip | A whip pan between places | The view streaks sideways and lands in the next place, slightly past it | a camera thrown round | directional blur by speed, 220 ms out, 320 ms in, 3% overshoot | lens | medium | travel, sport, portfolio | a cut
page-turn | A sheet turns and can be caught | The page lifts at the corner, shades, and obeys the hand | paper | cone or cylinder curl, velocity kept when caught | lens | medium | magazine, catalogue, story, menu | next page
tear | Torn along a line | The strip parts with a ragged edge and curls | a ticket stub | noise edge, two clip paths, the loose part falls | simulate | medium | ticket, offer, calendar, checkout | shown torn
frost | Frost creeps over and clears | Crystals grow from the edges, hold, melt | a winter window | displacement and a growth mask from the corners | lens | medium | weather, drink, travel, season | a cross-fade
liquid | One picture pours into the other | The old picture drains along the shapes in it | wet ink | displacement by the picture's own luminance, not by noise | lens | medium | fashion, drink, gallery, perfume | a cross-fade
through-the-hole | Goes in through a detail | The camera enters the letter O, the window, the keyhole | a tracking shot | scale about the detail's centre with exponential speed, swap when it fills the frame | story | medium | brand, story, property, museum | a cut
pull-focus-cut | Focus leaves one, finds the other | The near thing softens as the far one sharpens, then the near one is gone | a focus puller | blur by depth, crossing at the middle | stage | medium | product, people, menu, gallery | a cut
light-change | The room goes dark, another lights | One lamp goes out, a second comes up on the next subject | stage lighting | two light levels on one curve with a 120 ms gap in the dark | stage | medium | product range, theatre, night mode | both lit
sound-bridge | The next scene is heard first | A sound begins before its picture | an L cut | start audio 400 ms before the cut; off until asked for | feedback | low | film, story, music | a cut
wipe-by-passer | Something passes and the scene has changed | A bus, a door, a hand crosses the frame and hides the cut | street filming | mask pinned to the passing object's edge | story | medium | city, travel, retail | a cut
split-flap-change | The board turns over | Every cell flips to the new state, not all at once | a station board | per-cell turn, seeded order | transitions.splitFlap | low | travel, status, time, results | the new text` },
  { id: 'scroll', name: 'Told by scrolling', say: 'The reader holds the crank. Never take it from them.', rows: `
hold-point | Arrive, hold, leave | The picture moves between ideas and stands still at each | an exhibition | sticky stage, progress mapped with flat parts at each stop | story | low | product, explainer, report | one still for each idea
crank | The film moves with the hand | Scrolling turns a machine whose parts mesh | a hand-cranked toy | scroll to time through a critically damped follower, 80 to 120 ms | story | medium | engineering, craft, energy | key frames as stills
walk-round | You walk round it | The object stays, the viewer circles and stops at the interesting side | a sculpture hall | camera on a curve, eased look-at, slower near stops | stage | medium | product, museum, vehicle | three stills
cutaway | The case becomes glass | The shell slides off or is cut by a plane to show the works | a sectioned engine | clip plane with a lit cap, or exploded offsets | stage | high | engineering, medicine, watch | a labelled section
growing-drawing | The diagram adds up | Each step adds one part to the same drawing | a teacher at a board | one drawing, states by step, only the new part moves | story | low | explainer, science, finance | all states, numbered
journey-line | A line walks the map | The route is drawn as you read and stops where the story stops | a finger on a map | path length by section, camera follows with a lag | transitions.drawLine | low | travel, history, delivery | the whole route
layer-peel | Peels to what is underneath | Skin, then muscle; paint, then wood | tracing paper overlays | stacked layers with a mask edge that follows scroll | story | medium | medicine, restoration, architecture | layers side by side
time-of-day | The day passes | Light and shadow turn from morning to night over the page | a window | one value from 0 to 1 drives colour, sun angle and lamps | trace | medium | hotel, house, food, place | the best hour
seasons | The same place, four times | Leaves, snow, light change while the place stays | a time-lapse from one tripod | locked camera, layers swap on a noise edge | lens | medium | garden, farm, travel, wine | four pictures
speed-reads | Speed changes the picture | Slow shows detail, fast shows streaks and headings | a train window | smoothed scroll velocity to stretch and detail | story | medium | archive, history, long list | always the detail
sticky-ledger | The number stays, its reasons pass | A total is pinned while each line that makes it goes by and adds | a till receipt | sticky figure, rolling digits at each step | micro.rollNumber | low | finance, impact, checkout | the full receipt
side-by-side | One drag, two states | A divider moves between before and after and leans to the side you read | a sliding door | clip-path by pointer or keys, spring to 8% at the ends | tactile.scrubber | low | renovation, photo, health | both pictures
pinned-caption | Captions hand over | Words swap in one place while the picture works above | a gallery label | word by word exchange in a fixed box | transitions.swapText | low | explainer, story, museum | captions beside pictures
descent | Going down | Depth, pressure and light change with the page, true to scale | a lift shaft | linear scale, marks at true positions, light by depth | story | low | mine, sea, history, data | a tall chart` },
  { id: 'camera', name: 'The camera', say: 'Someone is holding it. Decide who, and how heavy it is.', rows: `
crane | A heavy camera on a crane | Starts late, moves slowly, settles without a bounce | a film crane | mass and damping, 1.2 to 2.4 s, one move at a time | stage | medium | product, architecture, brand | the last frame
breath-held | A hand-held camera, nearly still | Tiny drift that never repeats | someone holding their breath | two octaves of noise, under 0.3 degrees, off while reading | stage | low | documentary, people, food | still
rack-focus | Focus goes where attention goes | One thing turns sharp as another softens | a focus puller | focus distance eased in dioptres, not metres | stage | medium | product, table, portrait | all sharp
push-in | A slow push towards what matters | You notice it only when it stops | a dolly | 4 to 8% over 6 s, ease in and out, once | stage | low | quote, portrait, product | the close frame
dolly-zoom | The room stretches, the face stays | Background rushes while the subject keeps its size | a famous vertigo shot | distance and field of view solved for constant size | stage | medium | shock, scale, story | two stills
macro-skim | Skimming a surface | The lens travels a millimetre above cloth, wood or skin | a probe lens | shallow focus, repeating detail, speed tied to scroll | stage | medium | textile, wood, watch, food | a macro photograph
overhead | Straight down on the table | Things are laid out and moved as on a kitchen table | a copy stand | orthographic or long lens, contact shadows, no perspective | choreo | low | recipe, kit, stationery, craft | the laid table
follow-lag | The camera is led | It follows late, looks a little ahead, and never overtakes | a steadicam | target plus velocity × 0.25 s, critically damped | stage | medium | game, map, tour | a wide view
parallax-true | Depth by real distances | Near things pass faster in exact proportion | a train window | shift by 1 ÷ distance, one light direction | story | low | place, travel, story | flat layers` },
  { id: 'object', name: 'Objects in space', say: 'It stands on something, under a light you could point to.', rows: `
jewel | A humble thing lit like a jewel | One cork, one screw, one egg, on a real surface, close | still-life photography | soft key, dark flag, true contact shadow, long lens | stage | high | craft, food, hardware, launch | a photograph
exploded | Comes apart along its own axis | Parts separate in the order you would take them out | a service manual | offsets along the assembly axis, overlap, labels in the page | stage | medium | product, repair, hardware | a labelled drawing
turn-by-hand | Turned by a hand, with weight | Drag turns it, a throw carries, it settles facing you | a thing on a turntable | inertia with a gentle pull to good views | fidget.spinnable | medium | product, shoe, instrument | six views
configure | Changes its material while you hold it | Leather becomes canvas from the touched point outwards | a swatch laid on | material blend with a spreading edge in object space | stage | medium | shop, furniture, car | swatches and pictures
blueprint | The drawing becomes the thing | Lines rest exactly on the object, then the object is there | a drafting table | the same camera for lines and mesh; swap by a sweep | stage | medium | architecture, engineering, brand | drawing beside photo
growth | Grows as its kind grows | Branches, shells or crystals add at the tip | a plant, a shell | rules in time order, thickness by age | shapes.phyllotaxis | medium | garden, science, bank, beauty | grown
packed | It packs itself | Things nest into the box with nothing left over | packing a suitcase | pre-solved packing, arcs, last item presses down | simulate | medium | delivery, travel, storage | the packed box
sculpted | One mass becomes another | A pebble swells into a bottle with no seam | clay | blend of two distance fields, volume kept roughly even | trace | high | perfume, ceramics, brand | both forms
diorama | A small world in a box | A room or a street you look into, lit from one side | a museum case | one scene per case, painted detail on simple shapes | stage | high | luxury, museum, holiday | a picture of it
paper-model | Folded from a flat sheet | The net lifts, folds and closes | a paper model | hinges in a tree, fold order from the leaves | rig | medium | packaging, architecture, learning | the net and the box` },
  { id: 'light', name: 'Material and light', say: 'Light moves; the thing answers.', rows: `
key-moves | The lamp is moved, not the object | Highlights travel over the form and explain it | a photographer's assistant | one softbox on an arc, exposure held | stage | medium | product, metal, face | the best light
sheen-sweep | One pass of light over a surface | A single soft streak crosses once, on arrival | a car showroom | reflection of a strip light, 900 ms, never repeated | stage | low | metal, card, badge, award | no sweep
caustics | Light through water or glass | Bright nets slide on the wall and the floor | a pool ceiling | two scaled wave layers multiplied, or traced | trace | medium | drink, spa, glass, sea | a still pattern
window-light | A window's shadow crosses the room | Panes of light creep, a leaf stirs in them | an afternoon | projected mask with penumbra growing with distance | trace | low | home, hotel, reading, food | the light at one hour
foil | Foil that turns with the hand | Colour shifts with angle, strongest at an edge | a banknote | colour by angle, only inside the printed shape | craft | low | card, ticket, certificate | flat metal ink
wet-dry | Wet, then it dries | Dark and glossy after a touch, lighter from the edges in | stone after rain | wetness value: base darker, roughness lower, slow return | simulate | low | outdoor, textile, skin care | dry
lamps-on | Lamps come on one by one | Windows light across a town in a human order | dusk | seeded times by street, warm-up curve per lamp | stage | low | city, energy, hotel, thanks | all lit
candle | A flame's light on things | The light breathes and shadows lean | a candle | low-frequency noise on level and position, never periodic | trace | medium | restaurant, memorial, season | steady light
patina | Age shows with use | Edges polish where hands go, corners dull | a brass handle | wear by curvature and touch count | stage | medium | heritage, tools, loyalty | shown worn` },
  { id: 'type', name: 'Letters in motion', say: 'Words are read first and watched second.', rows: `
flap-board | Turning flaps | Letters step through the alphabet and stop | a departures board | five steps at most, seeded delay, one click each | transitions.splitFlap | low | travel, time, status | the word
settle-code | Settles into words | Letters of like width change, then lock from the front edge | a lock finding its number | same-width swaps so that nothing jumps | transitions.decodeText | low | label, tag, archive | the word
weight-lean | Letters thicken where you are | Weight swells near the pointer or along a wave | a hand pressing dough | variable weight in fixed boxes | craft.weightField | low | headline, menu, type | even weight
set-in-metal | Set like metal type | Sorts slide in from the case, a rule locks them, it prints | a composing stick | letter by letter on a rail, then one press with a tiny shake | choreo | medium | book, stationery, craft | the print
runaround | Text makes room | Lines re-wrap as an object moves through them | a magazine runaround | measured shape, re-wrap at rest or under 60 lines | - | medium | editorial, about, recipe | still wrap
handwritten | Written by hand | A line is written at a writer's speed with lifts between words | a pen on paper | centre-line paths, speed by curvature | transitions.drawLine | medium | note, invitation, signature | written
marquee-once | Passes once, then rests | A long line slides through and stops at its end | a news ticker that ends | one pass on hover or focus, then still | choreo | low | long title, music, file name | wrapped text
word-swap | One word changes its mind | The word is struck and another takes its place, the line closes up | an editor's pencil | measured widths, strike, exchange | transitions.swapText | low | headline, tagline, form | the final word
poured | Letters fill | A word fills like a glass, level and slightly late when tilted | pouring | level as a damped surface clipped to letters | simulate | medium | drink, progress, goal | filled to the value
kinetic-beat | Words on the beat | Each word lands on the voice and leaves space for the next | a good reading | times from the transcript, 80 ms early, two sizes at most | choreo | medium | film, social, podcast | the sentence` },
  { id: 'touch', name: 'Things you handle', say: 'It answers in the first frame, and has weight.', rows: `
hold-safe | Hold to be sure | Pressure builds under the finger and can be let go | a safety catch | fills 900 ms, drains faster, commits once | tactile.holdToConfirm | low | delete, pay, send, danger | a second question
pull-cord | A cord you pull | Slack, tension, a click, it swings back | a light cord | rope with a stop, switch at 70% | simulate | medium | light, blind, menu, toggle | a switch
detent-dial | A dial with clicks | It resists, then drops into each number | a safe, a camera ring | potential wells between stops, feedback at each | tactile.dial | low | time, volume, settings, camera | a number field
plush-press | Gives, then comes back | The surface dents under the finger, sides swell | a cushion | dent by pressure, slow return, volume kept | craft.plush | low | button, wellness, children | pressed colour
paper-corner | A corner you can lift | It lifts under the pointer and lies down if you leave | a page corner | curl by distance, turn past half | lens | medium | reader, note, offer | a button
sling | Pull back and let go | It stretches, aims, flies | a catapult | rubber band force, projected landing shown | fidget.elastic | low | game, send, reaction | a button
snap-together | Magnets that find each other | Near enough, it jumps the last few pixels and clicks | magnets | attraction inside 24 px, spring, one click | fidget.attract | low | builder, puzzle, layout | drop to place
reorder-heavy | Lifts out of the list | The row rises, neighbours make room before you let go | a card in a rack | lift, shadow, gap opens at half height | fidget.reorderable | low | list, playlist, plan | move buttons
swipe-latch | Slides to a latch | The row slides, resists, catches with a click | a drawer | rubber band after the latch, thrown past commits | fidget.swipeAction | low | mail, tasks, phone | buttons
ink-stamp | Stamped | A stamp comes down, the page gives, ink is uneven | a rubber stamp | 70 ms down, 3 px page shake, seeded ink gaps | choreo | low | approve, visa, done, paid | the stamp
scratch | Scratched off | Silver dust comes away under the finger | a scratch card | mask painted by the stroke, clears at 60% | lens | low | offer, reveal, game | a button
wind-up | Wind it, let it run | Turns add energy; it runs down at its own pace | a clockwork toy | stored turns, constant friction, ticks slow at the end | fidget.spinnable | medium | timer, game, music | a time field
soft-edge | An edge that yields | The outline bends away from the pointer and springs back | a rubber ring | 32 to 48 points on springs, area kept | simulate | medium | button, brand, play | a plain outline
rail-highlight | One highlight for the group | The selected shade slides, stretches with speed, lands | a bead on a wire | one shared element, width leads, spring | craft.glideHighlight | low | tabs, menu, segmented | moves at once` },
  { id: 'character', name: 'Characters', say: 'It notices, decides, then acts. In that order.', rows: `
notices-you | It notices | Eyes first, then head, then body | a cat | gaze jumps, head follows after 80 ms, body after 200 | rig | medium | mascot, children, help | a look to camera
breathes | Alive when nothing happens | Uneven breath, a blink every few seconds, small shifts | anyone waiting | seeded intervals from human ranges, layered on the pose | rig | low | mascot, assistant, game | still
listens | Listens to a form | Leans in while you type, looks away at a password | a good shop assistant | state machine on focus and input, never blocks | rig | medium | sign-up, help, children | still
walks | Walks without sliding | Feet stay where they land | a person | gait cycle, planted feet by inverse kinematics | rig | high | game, guide, story | standing
follows-through | Tail, hair and hem come late | Loose parts swing after the body stops | a dog's ears | spring chain, heavier at the tip | rig | medium | mascot, fashion, logo | at rest
lip-sync | Speaks | Mouth shapes follow the sound, eyes do not stare | an actor | 8 to 15 mouth shapes, 60 ms early, jaw damped | rig | high | assistant, lesson, film | captions
puppet | Someone is working it | Strings, rods and joints are part of the charm | a puppet | limits, snaps, held poses on twos | rig | medium | story, theatre, brand | a posed puppet
crowd | Many, none in step | Each has its own time, size and mood | a stand at a match | offsets by seed, three clips, distance detail | simulate | high | sport, event, charity | a crowd picture
borrowed-walk | A recorded walk on a new body | A real performance on a figure of other proportions | motion capture | retarget by rest pose, plant the feet again | rig | high | sport, game, film | key poses` },
  { id: 'nature', name: 'Forces and matter', say: 'Pick the force first. Then let it do the work.', rows: `
washing-line | Cloth on a line | Sheets fill, twist and drop as gusts pass | a drying day | cloth with drag and lift, gusts with a real spectrum | simulate | medium | weather, textile, home | folded still
wake | A wake behind the hand | Water opens and closes after a finger | a hand in a pond | height field, drops at the pointer | simulate | medium | sea, spa, drink | flat water
pour | Poured and levelling | Liquid falls, sloshes, finds its level | a jug | level surface plus damped slosh; particles only for the stream | simulate | medium | drink, goal, paint | the level
pile | A pile that settles | Objects drop in, roll, rest | emptying a bag | rigid bodies in 2D, sleep when still | simulate | medium | votes, donations, members | the heap
flock | A flock turning | A shape made of many that never breaks | starlings | neighbours only, seven nearest, spatial hash | simulate | medium | nature, data, network | one moment of it
smoke-thread | A thread of steam | It rises, wavers, breaks | a cup of tea | curl noise on a ribbon, soft at the end | simulate | low | tea, food, morning | a still thread
grass | Wind through grass | A gust travels across the field as a line of light | a hillside | bend by a moving noise front, tips lag | stage | medium | farm, walking, golf | still field
sand-timer | Grains run through | The top dimples, the heap below slides | an hourglass | grain grid with toppling, true to the time | simulate | medium | wait, timer, session | the time in words
drip | A drop gathers and falls | It swells, necks, falls, rings spread | a tap | surface shape by volume, release at a limit | simulate | low | water, progress, medicine | the ring
torn-net | A net under load | Load runs through threads, one gives | a fishing net | constraints with a breaking strain | simulate | medium | risk, network, story | loads as widths
snowfall | Snow that settles on things | It drifts, and lies on the tops of words | a still evening | few flakes, three depths, height map on edges | simulate | low | season, travel, quiet | snow lying` },
  { id: 'image', name: 'Pictures', say: 'The effect comes from what is in the picture.', rows: `
dots-resolve | Dots become a face | Print dots grow until the picture is there | newsprint | dot size by tone, screen angle fixed | craft.halftone | low | portrait, press, music | the picture
depth-tilt | A photograph with depth | The view shifts a little and near things cover far ones | a stereo card | depth map with filled edges, under 2 degrees | lens | medium | travel, people, food | the photograph
loupe | A lens over the picture | A round glass enlarges and bends its rim | a loupe | true magnification, slight barrel at the edge | lens | low | map, art, shop, textile | a larger picture
contact-sheet | From sheet to frame | One frame of a contact sheet is circled and grows | choosing a photograph | shared element, grease pencil line drawn first | choreo | low | portfolio, archive | sheet and picture
cinemagraph | Only one thing moves | Steam or a curtain moves in a still photograph | a living photograph | short loop with a hidden seam, masked | lens | low | food, hotel, fashion | the photograph
time-slices | One picture, many hours | Strips of the same view at different times slide into place | a day at one window | aligned pictures, strip masks | lens | low | place, building, weather | the sliced picture
scan-line | Read by a scanner | A bright line passes and leaves the picture behind it | a flatbed scanner | wipe with a light line, slight stretch when the hand slips | lens | low | document, archive, record shop | the picture
relief | Light across a flat drawing | Paint, stitches or paper fibres stand up as the light moves | raking light on a painting | normal map from the picture's height, one lamp | lens | medium | art, textile, museum | raked light still
stack-throw | A stack of prints you throw | The top print flies, turns a little and lands on the pile | holiday photographs | throw with spin by grab point, seeded rest angle | fidget.swipeAction | low | album, choice, dating, taste | next button` },
  { id: 'data', name: 'Numbers and states', say: 'Motion shows what changed, by how much, and why.', rows: `
odometer | Digits roll to the value | Only digits that changed move, up for more, down for less | a mileage counter | per digit, direction by sign, under 500 ms | micro.rollNumber | low | price, balance, score | the new number
bars-trade | Bars change places | Rank changes while each bar keeps its identity | runners on a track | move by key, length and place on one clock | choreo | low | ranking, sport, sales | the new order
true-events | Each spark is a real event | Orders or trains appear where they happen | a control room | server stream, one mark each, count beside it | simulate | medium | operations, charity, delivery | a table
marks-regroup | The same dots, sorted again | People stay the same dots as the question changes | counters on a table | one mark one unit, move by path, 700 ms | simulate | medium | survey, public, health | small multiples
gauge-weight | A needle with mass | It swings past a little and settles; a jam shows as a jam | a pressure gauge | underdamped spring, noise only if real | tactile.dial | low | machine, energy, car | the reading
fill-to-goal | Fills to where it is | The level rises to the true share and stops | a measuring jug | eased to value, mark at the goal | simulate | low | charity, storage, savings | the level
odd-one-moves | Only the odd one moves | Forty things are still, one leans | a crooked picture | still by default, movement only for difference | choreo | low | monitoring, alarm, review | the odd one marked
undo-rewind | Runs backwards | The action is played in reverse, faster | rewinding tape | same timeline, negative rate 1.6 | transitions.collapseRemove | low | undo, editor, files | restored` },
  { id: 'wait', name: 'Waiting, empty, done', say: 'Say what is happening. Then make it pleasant.', rows: `
true-progress | Work you can see | The thing is being made: pages stack, dough rises | a kitchen hatch | drawn from real progress, never a fake percentage | choreo | medium | upload, order, export | a line of text
steps-done | Each step is struck off | The list writes itself off | a shopping list | one stroke per finished step, times shown | transitions.drawLine | low | install, order, form | ticks
quiet-pulse | It is still alive | One small thing breathes, slower than a heart | a sleeping dog | 5 to 6 s a breath, pauses after 30 s | micro | low | connection, recording, listening | a word
empty-stage | An empty place, ready | A chair, a hook, an unlit lamp that reacts when you come near | a theatre before the show | one object, one answer to touch | rig | low | empty list, first use, search | the drawing
offline-moored | Tied up until the tide | The boat rocks at its mooring; it leaves when the line is back | a harbour | state shown as a scene, text says what is saved | simulate | low | offline, retry, travel | text
finish-click | Done, with a click | A last part seats, light changes once, nothing explodes | closing a good box | 120 ms press, one sound, one light change | feedback | low | paid, sent, saved, level | done in words
error-stuck | It will not go in | The key turns a little and stops | a jammed key | 6 px, twice, then the reason in words | feedback | low | login, payment, code | the reason` },
  { id: 'hand', name: 'Made by hand', say: 'Step the time. Let the hand show.', rows: `
on-twos | Twelve pictures a second | It steps, and each pose is worth holding | cel animation | quantise time for the figure, not the camera | choreo | low | brand, story, children, food | the key pose
cut-paper | Paper on a table | Fibres, soft shadows, a slight miss in the register | cut-paper film | layers with height, shadow by height, seeded jitter per frame | choreo | medium | recipe, charity, explainer | the last frame
clay | Thumbprints that move | Surfaces boil a little; shapes squash and keep volume | clay animation | smooth union, new print normals every two frames | trace | high | children, toy, bakery | a clay still
line-boil | A drawing that breathes | The outline is redrawn three times, over and over | hand-inked film | three seeded versions at 8 a second | choreo | low | illustration, poster, music | one version
roto | Traced from life | A real movement as a drawing, uneven and true | rotoscoping | trace footage you may use, on twos, cleaned to few lines | choreo | high | sport, dance, music, title | key drawings
collage | Things cut from other things | Mixed scales, scissors edges, wrong shadows on purpose | a scrapbook film | pinned layers, hinged limbs, on twos | rig | medium | culture, event, music | the collage
flip-book | Flicked by a thumb | Pages fall and the drawing runs | a flip-book | frame by scroll or drag, page edge visible | story | low | game, gift, portfolio | sixteen frames
replacement | One face after another | Heads are swapped, not bent | replacement animation | sprite set by sound or mood, held two frames | rig | medium | mascot, title, advert | one face
projector | Shown on a projector | Gate weave, a hair in the gate, warm falloff, then it ends | a small cinema | seeded weave under 1 px, one hair, no added scratches | lens | low | archive, wedding, music | the frame` },
];

/** A use case: id | name | words people use | lead piece | support pieces | the tempo | leave out | budget */
export const CASES = `
launch | A product launch | launch, product page, reveal, announcement | jewel | hold-point, exploded, key-moves, odometer | slow, long holds | spinning on the spot, a void with rim light | 3 MB, one scene
shop | A shop with plain photographs | shop, store, ecommerce, catalogue | leave-with | loupe, carry-over, depth-tilt, odometer | quick; nothing over 300 ms | effects on every card | 60 KB of script
configurator | A configurator | configurator, custom, colours, options | configure | turn-by-hand, key-moves, odometer | answers in one frame | loading between colours | 1.5 MB, 30 draws
hardware | Tools and machines | hardware, tool, machine, engineering, industrial | exploded | cutaway, crank, gauge-weight | exact, mechanical, no bounce | glow, floating parts | 2 MB
repair | Repair and assembly help | repair, manual, assembly, instructions, how to | assemble | overhead, hold-point, undo-rewind | at the reader's pace | music, camera moves | 1 MB, works offline
watch | Watches and jewellery | watch, jewellery, luxury, ring | macro-skim | rack-focus, sheen-sweep, cutaway | slow, heavy, silent | sparkles | 3 MB
fashion | Fashion | fashion, clothes, lookbook, collection | whip | liquid, follows-through, contact-sheet | cut on the beat | parallax on every photograph | video first, 2 MB
textile | Cloth and interiors | textile, fabric, curtain, bedding, interior | washing-line | macro-skim, relief, configure | soft, late at the edges | stiff cloth | 200 KB
food | Restaurants and recipes | restaurant, food, recipe, cafe, bakery | cut-paper | overhead, smoke-thread, window-light, handwritten | warm, unhurried | steam on everything | 150 KB
drink | Drinks | drink, coffee, tea, wine, beer, water | pour | caustics, poured, develop | slow pour, quick settle | splash crowns | 1 MB
perfume | Perfume and beauty | perfume, beauty, cosmetics, skin care | sculpted | caustics, liquid, rack-focus | one long breath | flying petals | rendered film, 2 MB
hotel | Hotels and places | hotel, travel, resort, property, house | time-of-day | window-light, through-the-hole, time-slices | a day in one scroll | drone clichés | 1 MB
travel | Journeys | flight, train, ferry, route, trip | journey-line | flap-board, match-cut, parallax-true | steady, on time | spinning globes | 200 KB
map | Maps and terrain | map, terrain, trail, mountain, geography | journey-line | loupe, parallax-true, descent | follows the finger | tilting for show | 600 KB
museum | Museums and archives | museum, archive, exhibition, history, art | relief | loupe, develop, diorama, pinned-caption | long looks | page-turn sounds | 1 MB
editorial | Long reads | article, magazine, essay, journalism, news | growing-drawing | hold-point, pinned-caption, layer-peel | still while reading | motion beside the text being read | 150 KB
science | Explaining science | science, physics, biology, explain, education | growing-drawing | cutaway, marks-regroup, undo-rewind | one change at a time | decoration that looks like data | 200 KB
medicine | Medicine and the body | medicine, health, hospital, anatomy, surgery | cutaway | layer-peel, drip, steps-done | calm, no surprises | red flashes, realism by default | 1 MB, stills first
wellness | Rest and wellbeing | wellness, sleep, meditation, therapy | quiet-pulse | window-light, plush-press, wake | five to six seconds a breath | streaks, confetti | 80 KB
grief | Farewells and hard news | funeral, memorial, grief, hospice, loss | candle | handwritten, settle-in | almost none | anything playful | 40 KB
public | Public services | government, council, public, form, tax, benefits | steps-done | finish-click, error-stuck | instant | anything that delays | 10 KB
finance | Money people trust | bank, finance, invoice, payment, insurance | odometer | sticky-ledger, finish-click, hold-safe | short, exact, no bounce | coins, rockets | 20 KB
dashboard | A dashboard used all day | dashboard, monitoring, operations, admin, analytics | odd-one-moves | odometer, bars-trade, true-events | still until it matters | things that pulse all day | 30 KB
tool | Working software | app, software, saas, tool, editor, productivity | rail-highlight | reorder-heavy, undo-rewind, carry-over | under 200 ms | entrances on every visit | 20 KB
mail | Messages and lists | mail, messages, inbox, tasks, chat | swipe-latch | leave-with, undo-rewind, reorder-heavy | at the finger's speed | bounce | 20 KB
signup | Sign-up and forms | sign up, login, form, onboarding | listens | error-stuck, finish-click, steps-done | never blocks typing | shaking twice as long as needed | 60 KB
checkout | Checkout | checkout, cart, basket, payment | sticky-ledger | finish-click, hold-safe, tear | quick, sure | distraction near the pay button | 15 KB
waiting | Waiting | loading, progress, upload, queue, wait | true-progress | steps-done, sand-timer, quiet-pulse | honest | fake percentages | 20 KB
empty | Empty and lost pages | empty state, 404, not found, first use, offline | empty-stage | offline-moored, notices-you | one answer to touch | jokes that hide the way out | 30 KB
event | Events and tickets | event, concert, festival, ticket, conference, theatre | tear | curtain, on-twos, crowd, iris | with the music | countdowns by habit | 300 KB
music | Music | music, album, band, record, radio | line-boil | kinetic-beat, scan-line, roto, projector | on the beat, never beside it | spectrum bars | 300 KB
film | Films and series | film, movie, series, cinema, trailer | match-cut | push-in, sound-bridge, projector, pull-focus-cut | cut on movement | whooshes | video first
sport | Sport | sport, football, running, race, fitness, team | roto | bars-trade, whip, crowd, borrowed-walk | fast in, long follow-through | speed lines everywhere | 500 KB
game | Games | game, play, arcade, puzzle | sling | walks, pile, snap-together, iris | exaggerated, then calm | shaking the text | 2 MB
children | For children | children, kids, toy, nursery, school | clay | notices-you, plush-press, snap-together, puppet | clear cause and effect | rewards for staying longer | 500 KB
lesson | Lessons and courses | lesson, course, learning, training, quiz | growing-drawing | puppet, hold-point, marks-regroup | the learner sets the pace | celebrating every tap | 200 KB
charity | Charities and causes | charity, donation, cause, volunteer, climate | pile | fill-to-goal, cut-paper, true-events | sincere | guilt by music | 200 KB
report | Reports and impact | report, annual, impact, sustainability, numbers | sticky-ledger | marks-regroup, growing-drawing, odometer | one number at a time | counting up from zero for everything | 150 KB
portfolio | A portfolio or studio | portfolio, studio, agency, designer, photographer | contact-sheet | carry-over, page-turn, whip | confident, few moves | a cursor that follows | 300 KB
brand | A brand's own movement | brand, logo, identity, ident | stencil | on-twos, match-cut, kinetic-beat | one gesture, used everywhere | logo spins | vector, 40 KB
architecture | Buildings | architecture, building, construction, real estate | blueprint | layer-peel, time-of-day, crane | slow, level horizon | flying through walls | 2 MB
car | Cars and vehicles | car, vehicle, bike, motorcycle, electric | key-moves | walk-round, cutaway, configure | low, heavy, smooth | smoke | 4 MB, stills on phones
farm | Farms, gardens, outdoors | farm, garden, plant, nature, outdoor, flower | growth | grass, seasons, wet-dry | the weather's own time | falling leaves over text | 300 KB
weather | Weather | weather, forecast, climate, season | washing-line | snowfall, frost, wake | what the sky is doing now | icons that spin | 200 KB
social | Short films for phones | social, reel, story, short, vertical | kinetic-beat | whip, on-twos, wipe-by-passer | first frame earns the second | captions that bounce | video, 9:16
slides | Talks and slides | presentation, slides, keynote, pitch, talk | growing-drawing | light-change, push-in, bars-trade | the speaker is the clock | builds on every bullet | video or CSS
invitation | Invitations and cards | invitation, wedding, birthday, card, greeting | unfold | handwritten, ink-stamp, foil | a small ceremony | falling petals | 100 KB
assistant | Assistants and voice | assistant, ai, voice, chatbot, agent | listens | quiet-pulse, breathes, settle-code | answers before it performs | glowing orbs | 60 KB
delivery | Delivery and logistics | delivery, logistics, shipping, parcel, courier | packed | journey-line, true-events, flap-board | on time | vans that drive for ever | 100 KB
energy | Energy and utilities | energy, electricity, solar, water, utility | lamps-on | gauge-weight, crank, descent | steady | lightning | 200 KB`;
