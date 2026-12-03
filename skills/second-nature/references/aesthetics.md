# Aesthetics

*Why some screens look good within a fraction of a second, how solid each explanation is, and how to turn the findings into eight dials that can be set and audited.*

[psychology.md](psychology.md) grades the popular laws of attention, memory and choice. This file covers one judgement, "that looks good", and what moves it. [color.md](color.md), [layout.md](layout.md) and [geometry.md](geometry.md) build the things the dials control, [originality.md](originality.md) sets the point of view, and [premium.md](premium.md) holds the CSS that carries a setting out. Not covered here: art criticism, brand strategy, and motion values (see [motion.md](motion.md)).

**Goes further:** [principles/judging](principles/judging.md) (pragmatic and hedonic quality).

## Contents

1. What this evidence can decide
2. The first half-second
3. Fluency: why easy looks good
4. Interest: complexity, novelty and the limit of fluency
5. Curvature, symmetry and balance
6. Natural pattern, discomfort and colour
7. What brain imaging adds
8. Beauty and usability
9. Who is looking
10. Calm
11. Space and perceived quality
12. Eight dials
13. Auditing a screen
14. Checks

## 1. What this evidence can decide

Grades follow the library: **A** measured and replicated · **B** measured but narrow, small-sample or contested · **C** a maxim from practice · **D** folklore or disproved.

- **Most of this research rates screenshots shown for half a second.** It predicts which of two drafts more people will like at first sight. It says little about a product after a month of use.
- **The findings are averages, and averages predict one person poorly.** In the largest dataset (Reinecke & Gajos 2014: 2.4 million ratings of 430 sites by about 40,000 people from 179 countries), measured complexity, colourfulness and demographics together explained 7% of the variance in appeal. Knowing which person and which site raised that to 47%.
- **So use the findings to stay out of the bad end of each range,** then let the subject and the audience choose inside the good range. No study picks the design.
- **A named effect is not a licence.** Each section below says where the effect stops.

## 2. The first half-second

| Finding | Evidence | Grade | Decide with it |
| --- | --- | --- | --- |
| Appeal is judged within 50 ms, and ratings after 50 ms and after 500 ms agree closely | Lindgaard et al. 2006, three studies; an effect of complexity is detectable at 17 ms (Tuch et al. 2012) | A | Review the first viewport as a still, at a glance. If it needs a tour to look good, it does not look good |
| Low visual complexity with high prototypicality (it looks like what it is) rates highest. Complexity registers first; prototypicality catches up with longer exposure | Tuch et al. 2012, 119 screenshots | B | Keep the page's anatomy conventional and the first screen sparse |
| Complexity matters more than colourfulness at first sight. Low and medium complexity are liked about equally; high complexity costs the most | Reinecke et al. 2013: 450 sites, 548 people; the model with demographics explains about 48% of appeal after 500 ms | B | When in doubt, remove an element before changing a colour |
| Across the larger sample the curve is an inverted U that peaks below the middle: 4.2 on the model's 10-point complexity scale, between 2.5 and 4.8 depending on the group | Reinecke & Gajos 2014 | B | Simple is not empty: the plainest pages also score below the peak |
| Looks are read as evidence of competence: "design look" was the most frequent theme in comments on credibility (46.1%) | Fogg et al. 2002: 2,684 people commenting on live sites | B | A careless surface costs trust before a word is read |

## 3. Fluency: why easy looks good

Processing fluency theory (Reber, Schwarz & Winkielman 2004): the more easily a thing is perceived, the more positive the response to it. The ease is itself mildly pleasant, and the pleasure is credited to the object. Grade **B**: well supported for simple stimuli and brief exposure, and incomplete as an account of beauty (section 4).

The review names what raises fluency. Each has a direct interface form:

| Raises fluency | In an interface |
| --- | --- |
| Symmetry | A mirrored or single-axis layout for self-contained objects: a dialog, a card, a sign-in form |
| Figure-ground contrast | Text and controls separated from their ground by lightness ([color.md](color.md), section 3) |
| Clarity of form ("figural goodness") | Simple closed shapes, few alignment edges, one family of radii |
| Prototypicality | A page that resembles the best-known example of its kind wherever function is concerned |
| Repetition | One component per job and one spacing rhythm: a thing seen before is processed faster the next time |
| Priming | A heading, icon or preview that announces what follows, so the next view is half-processed on arrival |

- **Raise fluency for anything that must be found, read or operated.** There, ease is the whole point, and the liking comes free.
- **Do not raise it everywhere.** A screen that is fluent in every part has nothing to look at twice. Section 4 says where to spend the difficulty.

## 4. Interest: complexity, novelty and the limit of fluency

- **Berlyne's curve (1971).** Pleasure rises and then falls as "arousal potential" grows, and complexity, novelty, surprise and ambiguity all add to it. Grade **B**: many studies find the inverted U, others find a straight rise or the reverse, and the shape depends on which kind of complexity is varied (Van Geert & Wagemans 2018; Marin et al. 2016). At least one group-level curve came from averaging people who liked less complexity with people who liked more (Güçlütürk, Jacobs & van Lier 2016). Websites do show the curve (section 2).
- **Order lets complexity in.** Arnheim (1966): "Complexity without order produces confusion. Order without complexity causes boredom." Hekkert (2006) calls the balance *unity in variety*. In tests on product designs the best-liked had both, with unity the stronger term (Post, Blijlevens & Hekkert 2016). Grade **B**. So add variety only on top of a visible system: one grid, one type scale and one family of radii first.
- **Most advanced yet acceptable.** Raymond Loewy's maxim, tested on consumer products by Hekkert, Snelders & van Wieringen (2003): typicality and novelty each raise preference and each suppresses the other, so the preferred designs are as new as possible while still recognisable as their kind. Grade **B**, and not tested on interfaces. Change one or two attributes a long way and leave the rest typical; [originality.md](originality.md), section 5, says which ones are free.
- **Maximum effect for minimum means** (Hekkert 2006): a solution that does more with less is liked for its economy. Grade **C**: argued more than tested. It is the aesthetic case for the subtraction step in [simplicity.md](simplicity.md).
- **Pleasure and interest are different responses** (Graf & Landwehr 2015). What is fluent at a glance gives pleasure. What is briefly puzzling and then resolves gives interest. What never resolves confuses, and what has nothing to resolve bores. Grade **B**, contested. Build one element that rewards a second look inside a frame that needs none.

## 5. Curvature, symmetry and balance

| Property | What is measured | Grade | Where it stops | Use |
| --- | --- | --- | --- | --- |
| **Curvature** | People like curved contours more than angular ones (Bar & Neta 2006). Across 61 studies and 11,023 people the effect is g = 0.39 (Chuquichambi et al. 2022) | A for the effect | Stronger under a time limit (0.75 against 0.32). Largest for abstract shapes, not significant for logos and typefaces, absent for interiors and façades, absent among architecture, design and art experts. It is liking for curves, not avoidance of angles (Bertamini et al. 2016) | Rounded forms buy first-glance warmth with a general audience. Angular is a tone, not a threat. Radius will not persuade designers |
| **Symmetry** | The strongest correlate of beauty ratings for abstract patterns, with complexity second and large individual differences (Jacobsen & Höfel 2002). On 20 website start pages, symmetric ones were rated more beautiful by men and not by women (Tuch, Bargas-Avila & Opwis 2010, 60 people) | A for patterns, B for pages | One small web study; some people prefer asymmetry | The safe setting for single objects. On a page, asymmetry with one intact axis is a legitimate choice ([layout.md](layout.md), section 5) |
| **Balance** | Arnheim (1954): visual weight times distance from the centre. Scores such as centre-of-mass deviation predict liking for simple abstract pictures (Wilson & Chatterjee 2005; Hübner & Fillinger 2016) | C as theory, B for abstract pictures | The scores fail on other material. The fourteen screen formulas of Ngo, Teo & Byrne (2003) are proposals, and Reinecke & Gajos (2014) dropped computed symmetry and balance because the numbers did not match what people saw | Balance by eye: blur the screenshot, mirror it, and see whether it tips. Do not report a balance score |

## 6. Natural pattern, discomfort and colour

**Fractal pattern.** Across natural, mathematical and painted fractals, preference peaks at a mid-range fractal dimension of about 1.3 to 1.5 (Spehar et al. 2003); clouds sit near 1.3. Grade **B**: subgroups of people peak elsewhere or show a straight line (Spehar, Walker & Taylor 2016; Street et al. 2016). Claims that such patterns lower stress rest on preliminary skin-conductance work (Taylor 2006): grade **C**. For textures, backgrounds and generative art, choose pattern with structure at several scales and moderate intricacy over flat tiling or dense noise. Do not promise calm from a wallpaper.

**Discomfort.** Comfortable images lose contrast energy steadily as detail gets finer, as natural scenes do. Images with excess energy within about two octaves of 3 cycles per degree are rated uncomfortable (Fernandez & Wilkins 2008, six studies). Grade **B**. One CSS reference pixel subtends about 0.0213° (CSS Values 4). Read as one octave either side of 3 (1.5 to 6 cycles per degree), the band is a stripe period of roughly 8 to 31 px at arm's length; read as two octaves either side, about 4 to 63 px (estimate, this library's conversion). High-contrast repeats in that band are the risk: zebra rows, pinstripe and grid backgrounds, densely ruled tables. Keep any such repeat low in contrast: a faint tint, never black on white.

**Colour.** [color.md](color.md), section 11, covers meaning. For liking and activation:

- **Preference follows association** (Palmer & Schloss 2010: 48 US adults, 32 colours). How much people liked the things a colour brought to mind explained 80% of the variance in average preference. Blues peaked, dark yellows and chartreuse were the trough, and saturated beat muted. Grade **B**: the same paper found a weaker fit for Japanese participants, so the ranking is learned and local.
- **Saturation raises arousal** (Valdez & Mehrabian 1994; Wilms & Oberfeld 2018): grade **A**. Brightness raises pleasure (Valdez & Mehrabian): **B**. Arousal climbs from blue and green toward red (Wilms & Oberfeld): **B**.
- **So:** take the hue from the subject, and set chroma by how activating the screen should be. Liking for a product's own colour is earned by good experiences with the product.

## 7. What brain imaging adds

| Claim | Status |
| --- | --- |
| Aesthetic experience arises from three interacting systems: sensory-motor, emotion-valuation and meaning-knowledge (Chatterjee & Vartanian 2014) | A framework: **C** for design use. Its value is the reminder that the same pixels are judged through what they mean to this person |
| Activity in the medial orbitofrontal cortex tracks rated beauty for both pictures and music (Ishizu & Zeki 2011). The default-mode network responds only to the works a person finds most moving (Vessel, Starr & Rubin 2012) | **B**. Beauty is valued like other rewards, and the strongest responses are personal. Neither result says which layout to ship |
| The "eight laws" of Ramachandran & Hirstein (1999): peak shift, grouping, isolation, contrast and the rest | The authors call them heuristics. Untested as a set: **C**. Use them as prompts, never as proof |
| "Neuro-design": a layout that "activates the reward centre" | **D**. A region responding does not choose between two designs; ratings and behaviour do. Critics add that the field tends to treat one culture's taste as universal (Conway & Rehding 2013) |

No rule in this file rests on imaging. The behavioural evidence is stronger and cheaper to check.

## 8. Beauty and usability

[psychology.md](psychology.md), section 2, states the aesthetic-usability effect. The detail matters when planning tests:

| Finding | Evidence | Grade |
| --- | --- | --- |
| Attractive interfaces are judged more usable, before and after use; in this study actual usability did not move the judgement | Tractinsky, Katz & Ikar 2000, ATM layouts | A |
| It also runs backwards: poor usability lowered beauty ratings after use, through frustration, while beauty did not change perceived usability | Tuch et al. 2012: 80 people, four versions of one shop | B |
| Beauty ratings stay stable with use; "goodness" shifts toward how well the thing worked | Hassenzahl 2004, MP3-player skins | B |
| Measured performance improves a little on average: g = 0.12 over 25 studies, then g = 0.29 over 31 studies and 18,794 people in a preregistered update, with high unexplained heterogeneity | Thielsch et al. 2019; Schlamann, Nestler & Thielsch 2026 | B |
| Single studies go both ways: faster with the attractive phone, slower in the follow-up | Sonderegger & Sauer 2010; Sauer & Sonderegger 2011 | B |

Hassenzahl's split is the useful vocabulary. **Pragmatic quality** is whether the task can be done. **Hedonic quality** is stimulation and identification: whether the thing is interesting and says something about its owner. Beauty attaches to the hedonic side, and satisfaction after use to the pragmatic side.

- **Test the two separately.** Task success on a plain build; appeal on the finished surface, at a glance. One satisfaction score from an attractive prototype overstates usability.
- **Fix function first.** Frustration takes the beauty rating down with it.
- **Never promise speed from polish.** The average gain is small and unreliable. Promise what is measured: first impression, credibility and tolerance of minor faults.

## 9. Who is looking

| Who | What shifts | Source |
| --- | --- | --- |
| Everyone, on average | Appeal peaks at low-to-medium complexity and medium-to-high colourfulness | Reinecke & Gajos 2014 |
| Age | Under 20 and over 51 like the most colour (peak 6.5 of 10); ages 31 to 40 the least (5.6). Over 40, the preferred complexity rises (4.5 to 4.7 against 4.1 to 4.2), which reverses the 2013 result from a smaller, more educated sample | Reinecke & Gajos 2014; Reinecke et al. 2013 |
| Gender | Women's appeal peaks at higher colourfulness (6.3 against 5.8) and they mark plain pages down more. Men alone rewarded symmetry in the one web study | Reinecke & Gajos 2014; Tuch et al. 2010 |
| Education | More education goes with a preference for less colour and less complexity | Reinecke & Gajos 2014 |
| Country | Preferred complexity runs from 2.5 (Russia) to 4.6 to 4.8 (Serbia, Bosnia and Herzegovina, Mexico, Chile) | Reinecke & Gajos 2014 |
| Training | Design, architecture and art experts show no curvature preference | Chuquichambi et al. 2022 |
| Culture | Colour preference and the meaning of white space both vary | Palmer & Schloss 2010; Pracejus, O'Guinn & Olsen 2013 |

- **These are shifts in a mean, on volunteers.** Individual spread is far larger than any group difference (section 1). Do not design "for women" or "for Russia" from this table.
- **Use it to pick the test audience.** When the brief names an audience, put the glance test (section 13) in front of five of them.
- **For a broad audience** the defensible region is low-to-medium complexity with moderate colour.

## 10. Calm

Calm is pleasant and low in arousal, on the pleasure and arousal axes used by Valdez & Mehrabian (1994). Soothing therefore means lowering arousal without lowering pleasure. Flat grey lowers both, and reads as dull.

| Lever | Direction | Evidence | Grade |
| --- | --- | --- | --- |
| Visual complexity | Lower | More complex pages raised reported arousal and frown-muscle tension, lowered pleasantness, and slowed search and recognition (Tuch et al. 2009: 48 people, 36 screenshots) | B |
| Colour | Lower chroma; hues from blue to green before red | Section 6 | A for chroma, B for hue |
| Motion | Less of it, and nothing unprompted | Moving images raise arousal over stills of the same content (Detenber, Simons & Bennett 1998; Simons et al. 1999). Film and television images, not interfaces | B |
| Motion speed and distance | Slower and shorter | No direct study found. It follows from the row above | C |
| Repeating stripes and glare | Remove or soften | Section 6, discomfort | B |
| Rhythm | One interval, repeated | Fluency through repetition (section 3) | C |
| Space | More | No direct study of arousal found. It works through lower complexity | C |
| Nature imagery and pattern | Mid-range intricacy, real scenes | Attention restoration theory (Kaplan 1995): natural settings hold attention without effort ("soft fascination") and let directed attention recover; it needs being away, extent, fascination and compatibility. Reviews find some support, uneven across measures (Ohly et al. 2016, 31 studies), stronger for real nature than for pictures (Stevenson et al. 2018), with the constructs criticised as vague (Joye & Dewitte 2018) | B for nature, C for a screen |
| Demand on attention | Move status to the periphery | Calm technology (Weiser & Brown 1995): inform at the edge of attention and let the person bring it to the centre. Case (2015) extends it to eight principles | C: a design philosophy with examples, not a measured effect |

Calm technology as build instructions (after Case 2015):

- **Use the least attention that does the job.** A status light, a tone or a short haptic before a banner; a banner before a modal.
- **Inform without interrupting.** A change of state appears where the person will next look. It does not move across the periphery to fetch them ([psychology.md](psychology.md), section 3).
- **Keep working when something fails.** A calm interface degrades to a usable state and says so plainly ([feedback.md](feedback.md), section 10).
- **Use the minimum of technology that solves the problem.** Every extra feature is a claim on attention.

Calm is not blank. A low-arousal screen with nothing to resolve bores (section 4), so keep one point of interest. For depth and sustained absorption, see [immersion.md](immersion.md).

## 11. Space and perceived quality

| Claim | Evidence | Grade |
| --- | --- | --- |
| Generous white space reads as upscale | Pracejus, Olsen & O'Guinn 2006 trace the meaning to mid-century minimalism and corporate modernism, and find that agency creative directors and ordinary consumers share the reading. A 2013 follow-up found the meaning differs across cultures and is more than a signal of money spent | B: a learned code, not a reflex |
| More space is not always better | On an e-commerce page built at 25%, 50% and 75% white space, perceived usability fell above 50% (Coursaris & Kripintris 2012) | B, one study |
| Margins help reading | Text with margins was read more slowly, understood better and preferred; line spacing changed preference but not performance (Chaparro et al. 2004) | B, small |
| "White space raises comprehension by 20%" (attributed to Lin 2004) | That paper tested media type and link structure in a tourist guide with 24 older adults. Nothing in its abstract concerns spacing | D: a misattribution |

- **Space signals premium only to an audience that has learned the code.** Check it for the market before spending the first screen on emptiness.
- **Past the point where content becomes hard to find, space costs usability.** The proximity rule in [layout.md](layout.md), section 2, does more than the total amount.
- **Give the space to the one thing that matters.** Isolation is the cheapest emphasis there is.

## 12. Eight dials

Each dial runs from 1 to 5. Score from a screenshot of the first viewport, then from a recording for the last one.

| Dial | 1 | 5 | Measure it by |
| --- | --- | --- | --- |
| **Complexity** | A few large regions | Many small, unlike regions | Count regions, alignment edges, type sizes and colours. Or compare the JPEG size of a same-size screenshot with a reference page: file size tracked rated complexity at r = .80 (Tuch et al. 2009) |
| **Novelty** | The prototype of its kind | Unrecognisable as its kind | Can a stranger name the kind of product in half a second? Count the attributes that depart from convention |
| **Contrast** | Narrow lightness range, soft edges, small size steps | Full range, hard edges, large jumps | OKLCH lightness gap between the largest surfaces; ratio of largest type to body type |
| **Symmetry** | Free asymmetry | Mirrored on one axis | Mirror the screenshot and see how much changes |
| **Curvature** | Square corners, straight rules | Capsules, circles, soft forms | Typical radius as a share of element height |
| **Colourfulness** | Neutrals only | Several saturated hues over large areas | Number of hues, highest chroma, share of the area that is not neutral |
| **Density** | Mostly empty | Edge to edge | Share of the viewport that is empty; elements per viewport |
| **Motion energy** | Still | Many things moving far and fast | Things moving at once, distance, speed, overshoot, and anything that moves unprompted |

Settings by intended feeling. Every number is this library's synthesis (estimate). A dagger marks a direction with grade B or better evidence for that feeling in sections 6, 10 and 11; the rest is practitioner consensus (C), informed by the general findings on appeal.

| Dial | Calm | Premium | Energetic | Trustworthy | Playful |
| --- | --- | --- | --- | --- | --- |
| Complexity | 1–2 † | 1–2 | 3–4 | 2 | 3 |
| Novelty | 1–2 | 2, with one attribute at 4 | 3–4 | 1–2 | 4 in feel, 1 in navigation |
| Contrast | 2 in surfaces; text still at 4.5:1 | 4 in the type scale, 2 in chrome | 4–5 | 3–4: nothing faint | 4 |
| Symmetry | 4–5 | 4, or 2 with one firm axis | 1–2 | 4 | 2–3 |
| Curvature | 4 | 3: precise, continuous, concentric | 2 | 3 | 5 |
| Colourfulness | 1–2: low chroma, blue to green † | 1: neutrals and one accent | 4–5: high chroma, warm † | 2 | 4–5 |
| Density | 1–2 | 1–2 † | 3–4 | 3: enough substance to check | 3 |
| Motion energy | 1: slow, small, one thing at a time † | 2: short, damped, no bounce | 4: fast, with overshoot after a gesture † | 1–2 | 3–4: bounce where the person supplied the energy |

- **Dials are set per layer.** "Eye-catching" is one element at contrast or novelty 5 on a field held at 1 to 2. That is how a screen can be calm and striking at once, and it is the isolation effect from [psychology.md](psychology.md).
- **Richness is not complexity.** It is depth inside few elements: material, light and type detail. The recipes are in [premium.md](premium.md).
- **The floor does not move.** Text contrast, hit sizes and focus rings in SKILL.md hold at every setting.
- **One feeling leads.** With two targets, the leading one wins wherever the columns disagree.

## 13. Auditing a screen

1. **Name the feeling** from the Frame step and copy its column.
2. **Run the glance test.** Show the first viewport for half a second to five people from the audience (estimate), or to yourself after a break. Ask for an appeal rating from 1 to 9 and three words. This is the Lindgaard method, and the words tell you which feeling arrived.
3. **Score the eight dials** from the screenshot, then again from a greyscale copy and a blurred copy. Greyscale separates contrast from colourfulness; blur shows complexity and balance.
4. **Change the dial furthest from its target,** and only that one, then rescore. Dials interact: removing elements lowers complexity and density together.
5. **Check the floor** again, then run the [premium.md](premium.md) pass.
6. **Report** the table below, and say what was not measured: motion on a real device, any audience other than yourself.

| Dial | Target | Scored | Evidence for the score | Change |
| --- | --- | --- | --- | --- |
| Colourfulness | 1–2 | 4 | Five hues; accent on 30% of the area | Neutral surfaces; accent on actions only |

**Sources.** Arnheim, *Art and Visual Perception* (1954) and "Order and complexity in landscape design" (1966) · Bar & Neta, *Psychological Science* (2006) · Berlyne, *Aesthetics and Psychobiology* (1971) · Bertamini et al., *British Journal of Psychology* (2016) · Case, *Calm Technology* (2015) · Chaparro et al., *Usability News* 6(2) (2004) · Chatterjee & Vartanian, *Trends in Cognitive Sciences* (2014) · Chuquichambi et al., *Annals of the New York Academy of Sciences* (2022) · Conway & Rehding, *PLOS Biology* (2013) · Coursaris & Kripintris, *International Journal of E-Business Research* (2012) · Detenber, Simons & Bennett, *Journal of Broadcasting & Electronic Media* (1998) · Fernandez & Wilkins, *Perception* (2008) · Fogg et al., Stanford and Consumer WebWatch (2002) · Graf & Landwehr, *Personality and Social Psychology Review* (2015) · Güçlütürk, Jacobs & van Lier, *Frontiers in Human Neuroscience* (2016) · Hassenzahl, *Human-Computer Interaction* (2004) · Hekkert, *Psychology Science* (2006) · Hekkert, Snelders & van Wieringen, *British Journal of Psychology* (2003) · Hübner & Fillinger, *Frontiers in Psychology* (2016) · Ishizu & Zeki, *PLOS ONE* (2011) · Jacobsen & Höfel, *Perceptual and Motor Skills* (2002) · Joye & Dewitte (2018) · Kaplan, *Journal of Environmental Psychology* (1995) · Lindgaard et al., *Behaviour & Information Technology* (2006) · Marin et al., *Frontiers in Human Neuroscience* (2016) · Ngo, Teo & Byrne, *Information Sciences* (2003) · Ohly et al. (2016) · Palmer & Schloss, *PNAS* (2010) · Post, Blijlevens & Hekkert, *Acta Psychologica* (2016) · Pracejus, Olsen & O'Guinn, *Journal of Consumer Research* (2006) and *International Journal of Research in Marketing* (2013) · Ramachandran & Hirstein, *Journal of Consciousness Studies* (1999) · Reber, Schwarz & Winkielman, *Personality and Social Psychology Review* (2004) · Reinecke et al., CHI (2013) · Reinecke & Gajos, CHI (2014) · Schlamann, Nestler & Thielsch, *International Journal of Human-Computer Interaction* (2026) · Simons et al., *Psychophysiology* (1999) · Sonderegger & Sauer, *Applied Ergonomics* (2010) · Spehar et al., *Computers & Graphics* (2003) · Stevenson et al. (2018) · Street et al., *Frontiers in Human Neuroscience* (2016) · Taylor, *Leonardo* (2006) · Thielsch et al., Mensch und Computer (2019) · Tractinsky, Katz & Ikar, *Interacting with Computers* (2000) · Tuch et al., *International Journal of Human-Computer Studies* (2009, 2012) and *Computers in Human Behavior* (2010, 2012) · Valdez & Mehrabian, *Journal of Experimental Psychology: General* (1994) · Van Geert & Wagemans, *Psychology of Aesthetics, Creativity, and the Arts* (accepted 2018) · Vessel, Starr & Rubin, *Frontiers in Human Neuroscience* (2012) · Weiser & Brown, "Designing Calm Technology", Xerox PARC (1995) · Wilms & Oberfeld, *Psychological Research* (2018) · Wilson & Chatterjee (2005).

## 14. Checks

- [ ] The intended feeling is named, and its column of dial settings is written down before styling starts
- [ ] The first viewport was judged from a half-second glance, by someone who had not seen it before
- [ ] Complexity scores at or below 3 unless the target column says otherwise
- [ ] The kind of product is recognisable at a glance; novelty sits in one or two attributes
- [ ] There is exactly one element that rewards a second look
- [ ] No high-contrast stripe or grid repeats at a period between 8 and 31 px
- [ ] Chroma was set by how activating the screen should be, not by habit
- [ ] Nothing moves unprompted on a screen meant to be calm
- [ ] Empty space surrounds the primary element, and content is still findable without hunting
- [ ] Task success and visual appeal were tested separately
- [ ] Every claim made to the client carries its grade; nothing cites brain imaging or a balance score
- [ ] The report lists each dial's target, score and the one change made
