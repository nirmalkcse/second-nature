# Hue by hue

*What each colour is linked with, where convention gives it force, what it can and cannot do on screen and in print, and a less worn way to use it.*

Open the one hue you are considering. How colour affects judgement is in [influence.md](influence.md); building the scale and checking contrast is in [../color.md](../color.md); joining hues is in [combining.md](combining.md).

## Contents

1. How to read this
2. Limits at a glance
3. Red
4. Orange
5. Yellow
6. Green
7. Teal
8. Blue
9. Purple
10. Pink
11. Brown
12. Black
13. White
14. Grey
15. Metallic
16. Checks

## 1. How to read this

- **Linked with.** What people say the colour goes with, from a review of 132 articles and 42,266 people (Jonauskaite & Mohr 2025), grade A as an association unless a line says otherwise. It is what people name, and says little about what they will feel or do. Every colour has several links, and context picks one. Happiness alone was linked with eight colours.
- **Conventions.** Learned rules with force: law, standards, trade habit. These beat association every time. Ones that change by country are marked. For a real safety sign, buy the standard (ISO 3864-1, ANSI Z535); this file read public law and summaries.
- **On screen.** Lightness and chroma limits computed with `assets/color.js`. Values are OKLCH.
- **Worn, and Try.** Studio judgement, grade C. A worn colour is still right when the subject truly calls for it.
- **Marks.** (convention) trade habit. (reported) second-hand source. (unverified) no source found.

Two rules hold for every hue. Pair it with a word, a shape or an icon. Then look at it beside its real neighbours, because lightness, chroma and company change a colour's character more than a few degrees of hue.

## 2. Limits at a glance

Each hue is most vivid at one lightness. Away from it, chroma has to fall. This is why yellow cannot be both dark and yellow, and why a vivid blue is never pale.

| Hue (angle) | Most vivid in sRGB | White label there | Lightest vivid step that holds white text at 4.5:1 | Extra chroma in P3 |
| --- | --- | --- | --- | --- |
| Red (27) | L 0.63, C 0.25 | 4.0 : 1 | L 0.59, C 0.24 | about 17% |
| Orange (55) | L 0.74, C 0.18 | 2.4 : 1 | L 0.57, C 0.14, already rust | about 17% |
| Amber (75) | L 0.81, C 0.17 | 1.9 : 1 | L 0.57, C 0.12, already brown | about 16% |
| Yellow (105) | L 0.94, C 0.20 | 1.2 : 1 | L 0.56, C 0.12, already olive | about 16% |
| Lime (125) | L 0.93, C 0.23 | 1.2 : 1 | L 0.55, C 0.14 | about 16% |
| Green (145) | L 0.87, C 0.27 | 1.4 : 1 | L 0.55, C 0.17 | about 33% |
| Teal (185) | L 0.90, C 0.16 | 1.3 : 1 | L 0.55, C 0.10 | about 34% |
| Blue (260) | L 0.58, C 0.23 | 4.6 : 1 | L 0.57, C 0.23 | about 18% |
| Indigo (280) | L 0.49, C 0.29 | 7.4 : 1 | L 0.58, C 0.23 | about 4% |
| Purple (305) | L 0.57, C 0.30 | 5.3 : 1 | L 0.60, C 0.28 | about 6% |
| Magenta (330) | L 0.70, C 0.32 | 3.2 : 1 | L 0.60, C 0.28 | about 12% |
| Pink (355) | L 0.65, C 0.27 | 3.7 : 1 | L 0.60, C 0.25 | about 16% |

- **Orange through teal want dark labels** on their vivid step. Blue, indigo and purple can take white there. Red and pink need a slightly darker step.
- **P3 helps green and teal most** and indigo least.
- **Print is smaller than the screen.** Vivid blue, bright green and hot orange fall outside ordinary four-colour inks (reported). Pick from a printed swatch and derive the screen value ([../media/print-production.md](../media/print-production.md)).

## 3. Red

- **Linked with:** love, passion and excitement, and also anger and rage. High arousal, high power. The links to pleasant and unpleasant feelings are about equal in number, so context decides.
- **Conventions, safety:** prohibition signs, stop, danger and fire equipment. In US signal words, DANGER is white on red (reported). On European signs, red covers at least 35% of a prohibition sign and 50% of a fire sign.
- **Conventions, money:** a falling price in the USA, Europe and Hong Kong. A rising price in mainland China, Taiwan, Korea and Japan (Hong Kong from a 2005 source; Japan reported). Store "up" and "down" as roles and let the market set the colour.
- **Conventions, culture:** good luck and weddings in China, a popular choice for Indian weddings. Red and gold wrapping is lucky, yet writing in red ink is avoided (reported). Red with green reads as Christmas in many places.
- **Good at:** being noticed among cool or grey neighbours; holding white text while still looking red; short, urgent signals.
- **Weak at:** the dark. Red loses brightness first as light falls. People with protan vision see it as dark, so red on black disappears.
- **Watch:** if the brand is red, destructive buttons need another sign: an icon, plain words, a confirm step. Never set red against a blue of the same lightness.
- **Worn:** a bright red button on white with grey text; red and black for power.
- **Try:** one red as the whole ground, `oklch(0.5 0.18 27)`, with cream type; a brick `oklch(0.42 0.12 30)` beside pale blue; a thin red as a second printing plate, as in `proof-sheet` ([Editorial](palettes-quiet.md)). Loud versions are `tin-sign` and `lipstick-lilac` in [palettes-loud.md](palettes-loud.md).

## 4. Orange

- **Linked with:** fun, joy, high-arousal pleasant feelings. One of the more one-sided colours.
- **Conventions:** US WARNING labels are black on orange, and temporary road works are orange (both reported). Life rings and safety clothing use it widely (convention).
- **Good at:** standing out from blue and green surroundings, sky, sea and foliage included; food and warmth; a small signal on neutral tools.
- **Weak at:** white text. At full strength it gives 2.4 : 1. Use near-black labels, or accept rust.
- **Watch:** beside red, status meanings blur; people confuse orange and yellow when they are seen apart (NHS wayfinding guide). In print, hot orange needs a spot ink or an extended set (reported).
- **Worn:** orange as the cheerful accent on navy or white; the terracotta accent on cream with a fashionable serif.
- **Try:** a flood of orange with near-black type, `oklch(0.73 0.17 52)` as in `paperback-orange`; a dusty apricot ground with deep wine text; a tiny orange tag on cool steel greys, as in `caliper`. See Editorial and Precise in [palettes-quiet.md](palettes-quiet.md), and Appetite in [palettes-loud.md](palettes-loud.md).

## 5. Yellow

- **Linked with:** joy, happiness, surprise. Strongly pleasant and lively.
- **Conventions, safety:** warning triangles and trip hazards; US CAUTION is black on yellow (reported). Yellow with black is a hazard signal; keep it for hazards.
- **Conventions, culture:** gold and yellow are tied to royalty in Thailand. Yellow and white flowers are avoided as gifts in China. Medical air cylinders are yellow in the USA.
- **Good at:** the lightest strong colour there is. A huge area stays bright, and dark text on it is very readable.
- **Weak at:** white grounds, where it vanishes (about 1.2 : 1). Dark yellow turns olive or brown, so there is no dark yellow text.
- **Watch:** a yellow warning icon needs a dark outline and a word. Dark yellow and yellow-green were the least liked colours in a US sample, grade B (Palmer & Schloss 2010).
- **Worn:** taxi yellow and black for energy; a yellow highlight swipe behind a headline.
- **Try:** butter, `oklch(0.95 0.06 95)`, as the page colour in place of white; ochre `oklch(0.78 0.12 82)` with ink blue; yellow as the ground and a deep green or violet as the ink. See `all-butter` and `ochre-cliff` in [palettes-quiet.md](palettes-quiet.md) and `test-card` in [palettes-loud.md](palettes-loud.md).

## 6. Green

- **Linked with:** calm and comfort, health, and in some studies envy. The health link held for both English and Chinese speakers, grade B (Tham et al. 2020).
- **Conventions, safety:** exits, first aid, safe condition, go. White on green, at least 50% green, on European signs.
- **Conventions, medical:** oxygen cylinders are green in the USA. In Australia, Britain and under the European standard the oxygen shoulder is white (partly reported). Draw the local cylinder and trust the written label.
- **Conventions, money and place:** a rising price in the USA and Hong Kong, a falling one in mainland China, Taiwan and Japan (Japan reported). In Korea falling is blue. On maps, green should mean plants. With black and blue it is tied to funerals in Thailand.
- **Good at:** quiet confirmation; large calm areas in deep or greyed form; a wide range of natural neighbours.
- **Weak at:** white text on bright green (about 1.4 : 1 at its most vivid). Red and green pairs collapse for the commonest colour-vision deficiency, so give them different lightness.
- **Watch:** green on nutrition facts reads as approval even when the figure is poor, grade B (Schuldt 2013). A green logo makes a firm look eco-friendly, so back it with facts.
- **Worn:** leaf green on white for anything natural; sage with cream; neon green on black for code.
- **Try:** near-black green, `oklch(0.26 0.05 160)`, in place of navy, as in `ledger-green` and `signal-box`; a yellow-green ground `oklch(0.88 0.11 118)` with a mauve accent, as in `pea-shoot`; greens that differ in lightness plus the colour of the soil. See Botanical and Steady in [palettes-quiet.md](palettes-quiet.md).

## 7. Teal

- **Linked with:** green-blue goes with pleasure, relief and calm. Few unpleasant links. Fewer studies than for red or blue.
- **Conventions:** hardly any, which is its main advantage. Japanese speech may call a green light blue, so check colour names in copy with a native speaker (reported).
- **Good at:** staying clear of the red, amber and green status set; looking cool without looking corporate; deep grounds.
- **Weak at:** strength at mid lightness. At L 0.55 sRGB allows a chroma of only 0.10, so mid teals look dull. Go deep, go pale, or use P3, where it gains about a third.
- **Watch:** people file it as blue or as green and remember it that way, grade A in the laboratory (Bae et al. 2015). Do not use teal and green, or teal and blue, for two different states.
- **Worn:** mid-teal with white and a coral button; teal shadows with orange skin in film and photography.
- **Try:** petrol, `oklch(0.28 0.045 215)`, as a dark ground with a warm lamp colour, as in `harbour-master`; a pale tile ground with a brick accent, as in `morning-tile`; one hue all the way through, as in `all-teal`. See Water and sky and One hue in [palettes-quiet.md](palettes-quiet.md).

## 8. Blue

- **Linked with:** calm, comfort, relaxation, and also sadness. Water and sky in every group tested, grade B (Tham et al. 2020).
- **Liking:** often the favourite in industrial countries. It is not universal: Himba adults in Namibia shared few preferences with British ones, grade B, one study (Taylor, Clifford & Franklin 2013).
- **Conventions:** mandatory action signs are white on blue. US NOTICE labels are white on blue (reported). Links on the web. Water on maps. A falling price in Korea. Nitrous oxide cylinders in the USA. In Hong Kong and mainland China blue has mournful links for gift wrapping.
- **Good at:** text and controls. Like indigo and purple, its most vivid step already carries white text. It stays apart from red and orange for most colour-vision deficiencies.
- **Weak at:** paleness with strength: at L 0.9 its chroma cannot pass 0.05. Fine detail on black is also poor when the blue is dark.
- **Watch:** vivid screen blue prints duller, and turns purple if magenta runs heavy (reported). Blue light on food cut how much men ate and made food look less appealing, grade B (Cho et al. 2015).
- **Worn:** mid blue with white and grey for software, banks and health; a blue to purple gradient; navy as the safe choice.
- **Try:** cobalt used as a flood with cream type, `oklch(0.4 0.19 265)`, as in `tomato-cobalt`; blueprint or indigo-dye blues with a warm paper tone, as in `indigo-vat`; a sky ground `oklch(0.78 0.1 240)` with a deep red accent, as in `kite-weather`. If the field is all blue, look at Steady in [palettes-quiet.md](palettes-quiet.md), where blue is one option in ten.

## 9. Purple

- **Linked with:** pride, relaxation, love, fear and power. A royal link held for English and Chinese speakers, grade B (Tham et al. 2020). In an older study purple carried opposite meanings among China, South Korea, Japan and the USA, grade B (Jacobs et al. 1991).
- **Conventions:** few with legal force. Half mourning in Britain around 1900 used mauve. Some food factories reserve purple tools for allergens (reported, one vendor).
- **Good at:** taking white text at full strength; dark rich grounds; standing apart from status colours.
- **Weak at:** separation from blue. For many people with a colour-vision deficiency the two merge, so do not use them as a pair of categories without a lightness gap. People also confuse purple and pink when they are seen apart.
- **Watch:** saturated purple looks brighter than it measures, so tone it down on dark grounds.
- **Worn:** the purple to blue or purple to pink gradient on white, now the stock look of new software; violet glows on near-black.
- **Try:** aubergine `oklch(0.24 0.06 325)` with a dull gold line, as in `aubergine-velvet`; greyed lavender as a wide ground with an olive note, as in `lavender-noon`; stamp-ink violet on cream, as in `notary`. See Calm in [palettes-quiet.md](palettes-quiet.md) and Luxe in [palettes-loud.md](palettes-loud.md).

## 10. Pink

- **Linked with:** love, fun, happiness. Almost all pleasant. English and Chinese speakers also linked it with traits they called female, grade B (Tham et al. 2020). That is a stereotype people hold, and a weak basis for a design.
- **Conventions:** none with force. Prison cells painted pink did not calm anyone, grade D (Genschow et al. 2015).
- **Good at:** reaching the highest chroma of any family on screen, near magenta; a warm, light ground that is neither white nor cream; flattering dark reds, browns and greens.
- **Weak at:** separation from grey for some colour-vision deficiencies. Pale pink loses its hue in small areas.
- **Watch:** a hot pink error state beside a pink brand; hot pink on screen may need a fluorescent or spot ink on paper (convention).
- **Worn:** pastel pink and white for products aimed at women; hot pink with black for rebellion.
- **Try:** a grown-up shell pink `oklch(0.88 0.06 20)` with oxblood text; a flat riso pink ground with dark blue, as in `riso-pink`; pink against forest green, as in `prickly-pear`. See Pastel, Editorial and Botanical in [palettes-quiet.md](palettes-quiet.md).

## 11. Brown

- **Linked with:** more unpleasant links than pleasant ones when shown as a bare patch: sadness and boredom among them. As a material (wood, leather, bread, coffee, soil) it is a different matter, though that is judgement, grade C.
- **Conventions:** recreation and culture signs on US roads (reported). Food waste bins across much of the EU. Contour lines on US maps (reported). Helium cylinders in the USA.
- **What it is:** dark orange. Brown sits near L 0.3 to 0.5 with a chroma of 0.05 to 0.1, at the angles where orange lives. It needs lighter surroundings to look brown; alone on black it turns back into orange.
- **Good at:** text and lines softer than black; making cream, pink and pale blue look clean; food, craft, furniture.
- **Weak at:** separation from green and dark red for colour-vision deficiency.
- **Watch:** undyed pack colours raised willingness to pay for healthy food only, grade B (Marozzo et al. 2020). Kraft brown on processed food is a false claim.
- **Worn:** kraft paper with a black stamp for anything handmade; cream, brown serif and terracotta.
- **Try:** chocolate as the dark theme, `oklch(0.24 0.03 50)`, in place of black; tan leather with ice blue, as in `driftwood`; brown ink on pink. See Hearth and Material in [palettes-quiet.md](palettes-quiet.md).

## 12. Black

- **Linked with:** sadness, fear, anger, and also power. Unpleasant and strong as a patch. The black-is-luxury idea has no solid test behind it that we found, grade C.
- **Conventions:** mourning in Europe and North America, and now usual in Korea, where white came before it (Park & DeLong 2014). Black gift wrapping is avoided in Hong Kong and mainland China. Nitrogen cylinders in the USA. The pictogram and edge on warning signs.
- **Good at:** the strongest contrast; making one saturated colour glow; long life in print and on screen.
- **Weak at:** depth. On pure black there is nothing darker, shadows vanish, bright text blooms, and scrolling smears on some OLED screens. A projector cannot show it at all; its black is the lit screen.
- **Print:** black ink alone looks weak in large areas. Printers build a rich black, and recipes differ (C60 K100 at one, C60 M40 Y40 K100 at another). Ask yours. Set small text in 100% K only.
- **Watch:** dark products look heavier and tougher by sight, grade B (Walker et al. 2010; Hagtvedt 2020).
- **Worn:** near-black with one neon accent and a glow; black and gold for premium.
- **Try:** a black with a hue in it, `oklch(0.19 0.03 250)` or `oklch(0.2 0.03 30)`; black as an ink on a coloured ground; black used flat and matt with no accent at all. See Night and Luxe in [palettes-loud.md](palettes-loud.md).

## 13. White

- **Linked with:** calm, relief, pleasant quiet feelings. Purity for English and Chinese speakers, grade B (Tham et al. 2020).
- **Conventions:** weddings in the West, a habit that settled only by the late 1800s. Mourning, by tradition, in Korea for women until recently, and in Hindu funerals (reported). White flowers and white wrapping are avoided as gifts in China. Practice shifts, so ask locally.
- **Conventions, medical:** the oxygen shoulder in Australia and under the European standard.
- **Good at:** letting pictures and products lead; clean colour judgement; bright rooms.
- **Weak at:** comfort on a large bright screen in the dark; character. It is the default, so it says nothing by itself.
- **Print:** white is usually the paper. On dark, clear or metal stock it is an ink you must order. Papers differ in tint, and ink colours shift with them. On dark cloth, a white base takes one of the screens.
- **Watch:** in US samples people automatically preferred white products to black ones, which can bias a comparison, grade B (Kareklas et al. 2014).
- **Worn:** pure white with grey text and generous gaps, standing in for a decision.
- **Try:** a white with a source: tile, bone, frost, milk, `oklch(0.985 0.006 220)` or `oklch(0.97 0.015 85)`; white as a shape on a coloured page; two whites a small step apart to show depth. See Fresh and Editorial in [palettes-quiet.md](palettes-quiet.md).

## 14. Grey

- **Linked with:** sadness, boredom and fear. Unpleasant and low in energy. That is grey as a subject. Grey as a ground behind something else is a different job and does it well (grade C).
- **Conventions:** disabled controls and secondary text on screens (convention). Carbon dioxide cylinders in the USA. In an older study grey carried opposite meanings across China, South Korea, Japan and the USA, grade B (Jacobs et al. 1991).
- **Good at:** carrying hierarchy by lightness alone; judging photographs and colour fairly; setting off one accent.
- **Weak at:** staying neutral. A pure grey beside a strong colour leans toward the opposite hue, so tint it (chroma 0.005 to 0.02).
- **Watch:** on white, a neutral grey must be about `#767676` or darker for body text. A door and a wall need a gap of more than 30 points of light reflectance under English guidance, which is a different measure from a contrast ratio.
- **Worn:** pale grey text on white; five near-identical grey cards on a grey page.
- **Try:** greys with a material behind them: slate, pewter, ash, wet stone; warm grey text on a cool grey ground; a mid-grey page `oklch(0.82 0.004 270)` with white and black both working on it, as in `all-graphite`. See Precise and Material in [palettes-quiet.md](palettes-quiet.md).

## 15. Metallic

- **Linked with:** celebration, prizes, age and cost (convention). The colour-emotion review does not cover metals, so there is no grade to give.
- **Conventions:** red with gold is lucky for Chinese gifts. Gold and yellow are tied to royalty in Thailand. Gold, silver and bronze rank first, second and third (convention).
- **What it is:** a way of reflecting light. The hue is ordinary: gold is a yellow-brown, copper an orange-brown, silver a grey. What makes it metal is that it changes as you move.
- **Print:** foil and metallic ink are separate finishes, and no four-colour mix makes them. Keep lines and small type sturdy, and use one finish once ([../media/print-production.md](../media/print-production.md)). Metallised films can harm recycling ([../media/packaging.md](../media/packaging.md)).
- **On screen:** a static yellow-brown gradient reads as an imitation. Use the flat colour, for example a dull brass `oklch(0.68 0.08 85)`, as a thin line or a small word. On a phone, a highlight that follows tilt can come closer; keep it slight and honour reduced motion.
- **Watch:** dull gold text on white often fails contrast. `oklch(0.68 0.08 85)` gives about 2.9 : 1, so set it on a dark ground or darken it for type.
- **Worn:** black and gold for premium; a shiny gradient on headline text.
- **Try:** metal beside colour in place of black: brass on navy, as in `ships-brass`; gilt on emerald, as in `emerald-salon`; copper on cream; aged metals such as verdigris and pewter. See Material in [palettes-quiet.md](palettes-quiet.md) and Luxe in [palettes-loud.md](palettes-loud.md).

## 16. Checks

- [ ] The hue was chosen from the subject, and the reason can be said in one sentence
- [ ] Its lightness and chroma sit where the hue still looks like itself (section 2)
- [ ] Conventions were checked for every market and field it will meet: safety, money, medical, mourning
- [ ] Up and down in prices are roles with a sign or arrow, set by market
- [ ] No safety pairing (yellow with black, white on green, red ring) is used as decoration
- [ ] Label contrast was measured on the real step; orange through teal have dark labels
- [ ] Red and green, blue and purple, green and brown differ in lightness wherever they carry meaning
- [ ] For print, the colour came from a printed swatch, and vivid blue, green and orange were proofed
- [ ] The worn version was considered and either rejected or chosen for a reason
- [ ] Nobody was assigned a colour because of their sex, age or country
