# Ideas for marks

*9 kinds of mark, 56 ways to draw an idea in one colour, 39 fields with what everybody in them already uses, and the 47 shapes that belong to nobody.*

Built from `tools/logos.src.mjs`: change it there. `node scripts/logo.mjs deal <field> --name "…"` draws from these lists and gives five starting points that differ; `logo.mjs test` holds a drawing against the last list. How to go from an idea to a drawing is in [drawing.md](drawing.md), and the order of work in [process.md](process.md). The function names are from [`assets/logo.js`](../../assets/logo.js).

## Contents

1. Kinds of mark
2. Ways to draw an idea
3. Fields: what is used up, and where to look
4. Shapes that belong to nobody
5. Checks

## 1. Kinds of mark

| Kind | What it is | Choose it when | Not when | Begin by |
| --- | --- | --- | --- | --- |
| **Wordmark** | The name in letters that belong to it | The name is short, up to about nine letters, or unknown: it teaches the name | The main use is a square under 48 px | Choose the voice of the letters, set it, then change one thing |
| **Single letter** | One letter made its own | An avatar or app icon is the main use and the letter is rare in the field | The field is full of the same letter in a tile | Draw the letter ten ways from ten objects |
| **Monogram** | Two or three initials made into one shape | The name is long or is a person's | Nobody will know what the letters stand for | Find the stroke the letters can share |
| **Picture** | A thing, reduced | The name is a thing, or one thing can be owned in this field | The picture is what the whole field sells | Draw the thing from life or from a photograph, then take away |
| **Abstract** | A shape that names no thing | The organisation does many things and will be seen often | There is no budget of time or exposure to give it meaning | Decide what it does (folds, holds, turns), then draw that |
| **Emblem** | Name and picture inside one outline | It is worn, stamped, sewn or fixed to a building | It has to live in a browser tab without a simpler sister | Choose the outline from an object of the trade, not a shield |
| **Character** | A figure with a face or a posture | It will act: in stickers, on packs, in empty states | The tone is grave | Find the posture as a silhouette before any face |
| **Symbol and name** | Both, made to live together and apart | There are many places of many shapes | The symbol is there only because logos have one | Draw the symbol from the same stroke and corner as the letters |
| **System** | A fixed rule with changing content | There are many parts, events or voices, mostly on screens | No one will be there to run it | Write the rule in one sentence, then draw five results |

## 2. Ways to draw an idea

Each is a way of making one point in one colour. Choose by what the subject does, not by which looks clever. The limits are ours (convention).

### Figure and ground

The empty part says something.

| Move | What is seen | How | What goes wrong |
| --- | --- | --- | --- |
| **The hole is the thing** `counter` | A letter whose inside is an object | Cut(letter, thing): the thing must fill the hole naturally, with even walls | The walls go thin; the letter stops being read |
| **The space between** `between` | Two shapes that leave a third between them | Draw the third shape first, then place the two against it with the same gap all round | The third shape needs an even background to appear |
| **One edge, two things** `shared-edge` | The outline of one is the outline of the other | One path used twice: meet(tile, a) beside cut(tile, a) | Both halves must be readable alone |
| **One piece gone** `bite` | A plain shape with something taken away | Cut(simple, piece): put the bite where the eye enters, usually upper right | A bite with no reason is a mistake |
| **Seen through the letter** `window` | A letter used as a window on part of a thing | Meet(letter, thing), cropped so hard that it is almost abstract | The letter needs weight, or there is nothing to look through |
| **Half dark, half light** `halves` | One side positive, the other reversed | Either(half plane, thing) | The join must fall on a feature of the thing |
| **Only the shadow** `shadow` | A thing told by its shaded side alone | Cut(thing, move(thing)) and keep the sliver | Slivers vanish below 24 px |
| **The one cut** `notch` | A solid with a single channel that divides it into meaning | Cut(solid, stroke(line, w)) with w at least a twelfth of the size | Too thin a channel fills in at 16 px |

### Letters

The name does the work.

| Move | What is seen | How | What goes wrong |
| --- | --- | --- | --- |
| **The letter does it** `acts` | A letter leans, sinks, opens or waits | Move one letter or one part by a clear amount, never a slight one | Only one letter may act |
| **One letter changed** `odd-one` | An ordinary word with one letter of its own | Set the word, then redraw one letter from the subject with the same stroke | The change must survive in the word at header size |
| **A shared stroke** `shared-stem` | Two letters that lean on one stem | Union the letters with the stems exactly over each other, then even out the weight | The pair may read as another letter |
| **A letter on its side** `turned` | A letter turned until it is something else | Move(letter, { rotate }): try 90, 180 and the mirror before anything is drawn | It must still hint at the letter |
| **The bar or the dot** `crossbar` | The crossbar, dot or tail replaced by a gesture | Cut the bar out and put back a part of the same area | The replacement must not be heavier than the bar was |
| **The same upside down** `reads-both` | A word or monogram that reads turned round | Union(half, move(half, { rotate: 180 })) | Reading comes before the trick |
| **A block of letters** `block` | The name stacked into one solid | Stretch widths, never heights, until every line is one length | More than three lines stop being a name |
| **One slice through** `sliced` | The whole word cut once and shifted | Half() on both sides of a line, one side moved along it | A shift under a stroke wide looks broken |
| **Stencil** `bridges` | Letters held together by bridges | Cut the same upright channel through every closed letter | Channels at different widths look like damage |
| **One arm goes on** `long-arm` | A single stroke of the word extended to do a job | Lengthen a stroke that already ends there; let it carry, underline or hold | One per word |
| **Only what is needed** `just-enough` | Letters with parts left out, still read | Remove the part each letter can lose and stop one step before doubt | Show it to someone who does not know the name |
| **Widths with a beat** `beat` | Letters whose widths follow a rhythm from the subject | Variable font widths or stretched stems, set to a short pattern | The pattern must come from somewhere |

### Line

One stroke, drawn with a reason.

| Move | What is seen | How | What goes wrong |
| --- | --- | --- | --- |
| **One line** `one-line` | Drawn without lifting the pen | Stroke(path, w, { cap, join }) with no loose ends | Curves that wobble: use few points and big arcs |
| **Over and under** `woven` | Bands that pass over and under each other | Weave(a, b, gap, zones) | Under 32 px the gaps close: keep two crossings at most |
| **Thick and thin** `engraved` | Tone made from lines that swell | Parallel strokes whose width follows the light | Needs a simpler sister for small sizes |
| **Rings from the shape** `rings` | Lines that follow the outline inwards, like wood or a map | Shell() repeated with grow(s, -n) | Three lines at most in a small mark |
| **How it is fastened** `knot` | The knot, stitch, hook or joint that holds | Strokes with gap() where one passes in front | Choose a real fastening and draw it correctly |
| **The path taken** `path-taken` | The trace of a movement: a dance, a tool, a flight | One stroke from a real movement, simplified to arcs | If nobody can say what moved, it is a squiggle |
| **One gesture** `brush` | A mark made by hand in one go | Draw it many times on paper, trace the best with few anchors | A faked brush looks faked |
| **A line left open** `open-line` | A contour that stops and lets the eye finish | Cut the stroke where the form is most certain | Opens at random look like errors |

### Build

Few pieces, put together one way.

| Move | What is seen | How | What goes wrong |
| --- | --- | --- | --- |
| **Two of the same piece** `two-of-one` | One piece used twice | Union(a, move(a, …)) with an exact turn or mirror | Both pieces must be needed |
| **A folded strip** `folded` | One band that turns over itself | Strokes of one width; the overlap shown with gap() | A fold needs a front and a back that make sense |
| **An odd number round** `odd-turn` | Three, five or seven pieces about a centre | Turn(piece, 5); the piece itself comes from the subject | Six and eight look like flowers and gears |
| **It tiles** `tiles` | A mark that repeats into a pattern without a join | Keep the outline on a square, hexagon or stagger and test nine together | The single one must still stand alone |
| **Pieces that lock** `joinery` | Shapes cut to fit each other | Cut(a, grow(b, gap)) with one gap throughout | One idea of joint only |
| **The same inside itself** `inside` | A small one held in the large one | Cut(s, move(s, { scale })) | Scale by a half or less, or it is only an outline |
| **Cut in half** `section` | The cross-section: fruit, log, cable, bread | Draw the real section; keep two rings and one detail | Sections of everything are circles: show the detail that is not |
| **From above** `from-above` | The thing in plan | Trace a plan view or a map | Unknown things from above stay unknown |
| **Too close** `close-crop` | A thing cropped so that only its character is left | Meet(tile, thing) with the thing at three times the size | Keep one edge that explains it |
| **Balanced on a point** `weight` | Shapes that rest, lean or hang and hold | Place the ink centre over the support: balance() gives it | If it would fall, it looks wrong |

### Things

Something real, seen closely.

| Move | What is seen | How | What goes wrong |
| --- | --- | --- | --- |
| **The tool, exactly** `tool` | The tool of the trade, in the detail only insiders know | Draw a real one: its proportions are the idea | The general version is an icon |
| **What the work leaves** `left-behind` | The chip, print, stain, crease or track | Take a photograph of a real one and simplify it | Mess needs one clear outline |
| **The old label** `label` | The form of a ticket, tag, seal, plate or stamp | The outline comes from a real object of the field | Worn texture is decoration |
| **A hand doing it** `hand` | One gesture of the hand from the work | Silhouette first; fingers as one or two shapes | Hands fail small: use the gesture, not the fingers |
| **An animal by one feature** `one-feature` | Only the beak, the ear, the walk | Pick the feature that no other animal has and leave the rest out | Whole animals look like clip art |
| **Two distant words** `two-words` | One shape that is honestly both | List ten words for each side and look for a shared outline | Forced pairs need explaining |
| **From the place** `of-the-place` | A roof line, a bend in the river, a bridge, a tile | Trace the real one from a map or a photograph | Locals must recognise it |
| **A maker's mark** `makers-mark` | A sign made to be struck, scratched or burnt | Straight strokes, one weight, open ends, nothing thinner than the stroke | Runes and brands carry histories: check them |
| **The field's own signs** `notation` | A sign from its notation: music, knitting, chess, proofing, weather | Redraw one sign at the weight of the name | Only insiders read it: that may be the point |
| **A measure** `gauge` | A scale, a level, a depth, a dose | Few divisions, one of them different | It looks like a chart if it has more than five |

### Rules

It changes and stays itself.

| Move | What is seen | How | What goes wrong |
| --- | --- | --- | --- |
| **One frame, any content** `frame` | A fixed outline filled with whatever is happening | Export the frame as a clip and a cut-out; test with light, dark and busy pictures | The empty frame has to be good too |
| **A kit of parts** `parts` | Five or six pieces that recombine for each department | One grid, one weight; publish the pieces and three rules | Without an owner it drifts |
| **It takes the room it has** `stretch` | A mark that grows longer or taller with its space | Say which part stretches and the limits; letters keep their shape | Needs a default size for people in a hurry |
| **Drawn from a number** `from-data` | The shape follows a real figure: tide, score, visitors | One variable, a floor and a ceiling, and a still version | Dead data is worse than none |
| **It counts** `counts` | The mark shows an edition, a year, a chapter | Reserve the place for the number in the drawing itself | Plan for ten and for a hundred |
| **It keeps time** `hours` | It changes with the hour, the tide or the season | Four states drawn by hand, not a sweep of colour | Each state must work as the logo |
| **It talks** `speaks` | The mark is a mouth, a caret or a bracket for words | Design it with the longest and the shortest sentence | The speech bubble is taken |
| **Many hands** `crowd` | Everyone's own drawing inside one rule | Fix size, weight and colour; free the line | Choose who edits |

## 3. Fields: what is used up, and where to look

"Used up" is not forbidden. It is where a competitor's mark already is, so it needs a second idea to be yours. The places to look are real things: find a photograph or the object itself before drawing (suggestion).

| Field | Used up | Look at | Tone | Judge it on |
| --- | --- | --- | --- | --- |
| **Coffee** `coffee` | A bean, a cup with steam, a mermaid-like badge; a drop, a leaf | The crema line in a glass; a group handle from below; sack stencils; a cupping spoon; the ring a cup leaves; roast colour cards; a pour drawn as one line | Warm and exact | A cup sleeve in one colour |
| **Restaurant and bar** `restaurant` | A fork and knife, a chef hat, a cloche; a flame, a leaf | The fold of a napkin; a hanging bill; the chair back; how one dish is cut; chalk marks on the pass; the door handle; the owner's handwriting | Appetite before polish | The sign over the door |
| **Bakery** `bakery` | A wheat ear, a rolling pin, a baker hat; a crown | Scoring cuts in a loaf; a proving basket's rings; bag twists; crumb in section; bread stamps; the baker's peel; string round a box | Early morning, floury | A paper bag stamp |
| **Packaged food** `food-product` | A leaf on a letter, a smiling bowl; a leaf, a drop, a heart | The shape of the first bite; tins and lids from above; crate labels; fruit stickers; the pour; a grandmother's label writing; the shelf edge | Loud at two metres | The front of a pack, 30 mm wide |
| **Farming and growing** `farm` | A tractor, a barn, rows under a sun; two leaves on a stem, a leaf, a drop | Seed packets; furrows on a contour; a graft; plant labels; ear tags; the section of a stem; weather symbols; crate stencils | Patient and practical | A van door and a wooden crate |
| **Clinics and health** `health` | A cross, a pulse line, a stethoscope, hands round something; a heart, a drop, a shield, petals round a centre | A chart's baseline; a pill's score line; the folded gown; the bed in plan; a bandage's overlap; wayfinding lines on floors; the first question asked | Calm, plain, unhurried | A door sign and an appointment text |
| **Dental** `dental` | A tooth, a smile arc; a four-point sparkle | The arch in plan; a bite impression; the mirror's angle; numbering charts; floss as one line; the sound of the letter | Cheerful without grinning | An appointment card |
| **Wellness and beauty** `wellness` | A lotus, a woman's profile in one line, thin capitals; petals round a centre, a leaf, a drop, three wavy lines, an infinity loop | The smear of a cream; a towel's fold; comb teeth; a dropper's bead; steam on glass; the click of a compact; pigments on a palette knife | Close and quiet | A label 20 mm wide |
| **Fitness and gyms** `fitness` | A dumbbell, a flexed arm, a leaning letter; a lightning bolt, a shield, two peaks, a flame | Chalk prints; plate edges side on; the lane line; a knot at the belay; rep tallies; a stopwatch's gap; tape on fingers | Blunt, breathing hard | A shirt chest in one colour |
| **Sports club** `sport-club` | A ball in a shield, an angry animal; a shield, a five-point star, a crown, a sweeping crescent | The ground's roof line; the first kit's stripe; a chant's rhythm; pitch markings; the river or street it is named after; tactical arrows; a turnstile ticket | Belonging first | A crest 8 cm wide, stitched |
| **Fashion** `fashion` | Spaced thin capitals, two initials back to back; a crown | Pattern pieces; a selvedge; stitch types; care symbols; a hanger's hook; how a sleeve is set; bar tacks; the back of a label | Sure of itself | A woven neck label |
| **Jewellery and watches** `jewellery` | A cut stone, two linked rings; a square on its point, a crown, a plain ring | Hallmarks; a clasp; a prong from above; the pull of wire; loupe crosshairs; the ratchet of a crown; ring sizes | Small and certain | Struck into metal at 3 mm |
| **Furniture and interiors** `interiors` | A chair in outline, a lamp; a house, a plain square | Joints in section; the underside of a table; a plan's door swing; a potter's foot ring; an exploded view; a dowel; a paint card | Made by people who measure | Burnt or pressed into the underside |
| **Architecture and building** `architecture` | A skyline, a set square, stacked bars; a house, an arrow up, a cube in three faces, a hexagon | Section marks; north points; a formwork tie; the plan of one real corner; survey pegs; dimension ticks; the shadow at noon | Load goes somewhere | A hoarding and a title block |
| **Property** `property` | A roof over a letter, a key; a house, a map pin | The street in plan; a door number; keys on a hook board; a threshold; window lights at night; post through the letterbox; a fence line | Plain dealing | A board on a post, read from a car |
| **Hotels and stays** `hotel` | A crest with initials, a palm; a crown, a five-point star, two peaks | Key tags; the turned-down corner of a sheet; a bell; room plan; luggage labels; the pool's shape; a do-not-disturb hanger | You are expected | A key tag |
| **Travel** `travel` | A plane round a globe, a compass; a map pin, a globe with lines, a sweeping crescent, an infinity loop | Boarding stubs; a folded map; tide tables; route diagrams; the horizon from a window; stamps; luggage straps | Already half way there | An app icon among airlines |
| **Transport and delivery** `transport` | Wings, a parcel with speed lines; stacked chevrons, an arrow up, a sweeping crescent, a cube in three faces | Timetables; route bullets; container corner castings; the tape on a box; a coupling; road markings; a rope at the quay | On time | The side of a van at 50 km/h |
| **Cars and garages** `automotive` | A car outline in one line, a piston, wings; a shield, a lightning bolt, a gear, a sweeping crescent | Gate patterns; tyre treads; a torque mark in paint; the gap between panels; a plug's pin layout; dashboard symbols; a lug pattern | Mechanical and honest | Cast on a wheel centre |
| **Energy and climate** `energy` | A sun with a leaf, a plug; a lightning bolt, a leaf, a drop, blades round a centre, a flame | A load curve; insulator stacks; the angle of a panel; tide marks; a meter's dial; pylon silhouettes; a coil | Steady current | A meter cupboard and a wind farm fence |
| **Banking and money** `finance` | An ascending arrow, a coin, a pillar, a lion; an arrow up, rising bars, a shield, a ring with a gap, two overlapping circles, a hexagon | Guilloche lines; the edge of a coin; a tally stick; ledger rules; the tear of a receipt; a signature's last stroke; a safe's dial | Nothing to hide | A card in the hand and a 24 px list row |
| **Law and advice** `law` | Scales, a pillar, a gavel; a shield | Margin lines; the section sign; ribbon through paper; a seal; a paragraph's indent; initials at the foot of a page; brackets | Says less than it knows | A letterhead, 25 mm |
| **Schools and courses** `education` | An open book, a mortarboard, an owl; a shield, a light bulb, a five-point star | Chalk strokes; a desk in plan; a punched reading card; bell times; handwriting guides; the raised hand; a hopscotch court | Curious | A jumper and a login page |
| **Children and toys** `children` | A teddy, crayon letters, a rainbow; a heart, a five-point star, a speech bubble, a cloud | Wooden blocks' sizes; a shoe's first knot; cut paper; shadow puppets; a sticker's peeled corner; how a four-year-old draws a person | Serious about play | A sticker |
| **Museums and culture** `museum` | A columned front, a frame; an eye, a plain square | Accession numbers; the building's plan; hanging wires; a ticket's perforation; wall labels; a curtain's hem; the oldest object's outline | Makes room for others | A banner and the corner of a poster |
| **Music** `music` | A sound wave, headphones, a treble clef; three wavy lines, a play triangle, rising bars | A groove under a lens; fret diagrams; cue marks; a drum's lugs; tape edits; mixing desk legends; breath marks | Has a pulse | A record centre and a tiny square |
| **Film and media** `film` | A camera, a clapper, a film strip, an aperture; a play triangle, an eye | Focus marks on tape; sprocket gaps; slates; safe areas; the change-over dot; contact sheets; a light stand's plan | Watching closely | An end card for two seconds |
| **Publishing and news** `publishing` | An open book, a nib, a quill; a speech bubble | Proof marks; signatures of folded sheets; a colophon; column rules; the ear of a page; type metal's nick; a ribbon | Has read it twice | A spine 12 mm wide |
| **Software and SaaS** `software` | A letter in a gradient tile, three stacked layers; a rounded square, a hexagon, dots joined by lines, a cube in three faces, two offset squares, an infinity loop, a cloud | The job done before computers; paper forms; pigeonholes; rubber stamps; index tabs; a physical switch; what is on the desk of the person who uses it | Useful by ten in the morning | 16 px in a crowded tab bar |
| **AI products** `ai` | A sparkle, a glowing orb, a knot of lines, a brain; a four-point sparkle, dots joined by lines, petals round a centre, blades round a centre, an infinity loop, a plain ring | Marginal notes; a second pair of hands; a tuning fork; a loom's cards; the thing it saves you; a pencil's eraser; how a good assistant stands | Says what it can do | Beside a text box at 20 px |
| **Developer tools** `developer` | Angle brackets, a terminal prompt; angle brackets, a lightning bolt, a hexagon, a cube in three faces, dots joined by lines, orbits round a dot | Patch panels; punched cards; a cursor's blink; flow chart symbols; a rack's holes; error codes; a bench vice | Dry, exact | A README and a terminal |
| **Security** `security` | A padlock, a keyhole, a fingerprint; a shield, an eye | Lever tumblers in section; a wax seal broken and whole; key bitting codes; a door chain; tamper tape; a watchman's clock | Awake, not alarmed | A 16 px extension icon |
| **Data and research** `data` | A rising chart, a flask, a helix; rising bars, dots joined by lines, orbits round a dot, a hexagon | Specimen labels; a balance's pointer; plotter pens; field notebooks; error bars; core samples; contour lines; a pipette's meniscus | Shows its working | A slide corner |
| **Charities and public good** `charity` | Hands in a circle, coloured figures; a heart, three overlapping circles, petals round a centre, a globe with lines | A queue; a name badge; a collecting tin's slot; a noticeboard's pins; what one gift buys; the bench outside; a bus stop | One neighbour to another | A tabard and a leaflet, photocopied |
| **Pets and animals** `pets` | A paw print, a dog and cat in one outline; a heart, a house | The tilt of a head; a collar tag; ear shapes; a lead's clip; a bed's dent; the sit; a bowl from above | Knows them by name | A tag 25 mm across |
| **Trades and repair** `trades` | Crossed tools, a cartoon worker; a house, a drop, a lightning bolt, a gear | Compression fittings; wire colours; a masking tape edge; a brush's loaded corner; a level's bubble; stitches in a mend; an old receipt book | Turns up | A van, phone number beside it |
| **Games** `games` | A controller, an angular animal; a lightning bolt, a shield, a play triangle | Dice nets; a token's silhouette; score pads; hit boxes; card backs; a joystick from above; the pause | Wants another go | A store tile and a loading screen |
| **Beer, wine and spirits** `drinks` | Hops, crossed barley, a stag; a drop, a leaf, a crown | Crown caps' teeth; cask heads; lacing on a glass; a still's neck; label die-lines; a cork's end; tasting notes | Worth asking about | A tap handle and a cap 26 mm wide |
| **Weddings and events** `events` | Two initials with an ampersand, confetti; a heart, two linked rings, a five-point star | A seating plan; the knot in a ribbon; place cards; the first dance as a path; programme folds; a marquee's poles | On the day | A wax seal and a lanyard |

## 4. Shapes that belong to nobody

`logo.mjs test` compares a mark with each of these. Above 90% alike it fails, above 80% it asks what the difference is.

- **A four-point sparkle** (`sparkle`): anything with AI in it
- **A hexagon** (`hexagon`): software, blockchain, engineering
- **A hexagon outline** (`hexagon-ring`): software, blockchain, engineering
- **A cube in three faces** (`cube`): data, storage, 3D
- **A plain disc** (`disc`): everything
- **A plain ring** (`ring`): everything
- **A ring with a gap** (`open-ring`): cycles, community, fintech
- **A plain square** (`square`): everything
- **A rounded square** (`tile`): any app
- **A plain triangle** (`triangle`): building, delivery, play
- **A play triangle** (`play`): video, music
- **A square on its point** (`diamond`): luxury, warning, property
- **Two overlapping circles** (`two-circles`): partnership, payments
- **Two linked rings** (`two-rings`): partnership, unity
- **Three overlapping circles** (`three-rings`): community, strategy
- **Dots joined by lines** (`nodes`): networks, AI, integration
- **One dot branching to two** (`share`): networks, sharing
- **A leaf** (`leaf`): anything green, health, food
- **Two leaves on a stem** (`sprout`): growth, sustainability, wellness
- **A drop** (`drop`): water, oil, blood, skincare
- **A flame** (`flame`): energy, dating, food
- **A light bulb** (`bulb`): ideas, education, agencies
- **A shield** (`shield`): security, insurance, law
- **A heart** (`heart`): care, health, charity
- **A map pin** (`pin`): places, delivery, travel
- **A lightning bolt** (`bolt`): speed, energy, developer tools
- **A sweeping crescent** (`swoosh`): sport, motion, consulting
- **A globe with lines** (`globe`): travel, export, the internet
- **A house** (`house`): property, home services
- **Two peaks** (`mountain`): outdoors, ambition, finance
- **An arrow up** (`up-arrow`): growth, finance
- **Rising bars** (`bars`): analytics, finance, marketing
- **A tick** (`tick`): approval, tasks
- **A speech bubble** (`bubble`): chat, support, social
- **An infinity loop** (`infinity`): DevOps, wellness, continuity
- **A gear** (`gear`): settings, industry, automation
- **A five-point star** (`star`): quality, sport, rating
- **A crown** (`crown`): premium, royalty
- **A cloud** (`cloud`): hosting, weather
- **An eye** (`eye`): vision, security, research
- **Three wavy lines** (`waves`): water, sound, wellness
- **Stacked chevrons** (`chevrons`): progress, logistics
- **Petals round a centre** (`petals`): wellness, community, colour
- **Blades round a centre** (`pinwheel`): collaboration, energy
- **Angle brackets** (`code`): developer tools
- **Orbits round a dot** (`atom`): science, frameworks
- **Two offset squares** (`overlap-squares`): layers, copying, design tools

## 5. Checks

- [ ] The idea can be said in one sentence that has no adjective in it
- [ ] It came from something real in this subject, and you can point at it
- [ ] It is not on the field's used-up line, or it carries a second idea
- [ ] At least three starting points of different kinds were drawn before one was chosen
