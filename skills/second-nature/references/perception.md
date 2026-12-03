# Perception: the senses as an instrument

*The measurable limits of the eye, the ear, the skin and the sense of time, each turned into a number a design can be checked against.*

[psychology.md](psychology.md) summarises the eye in one section, and [principles/seeing.md](principles/seeing.md) holds the named principles (crowding, Weber's law, visual angle, apparent motion) as encyclopedia entries. This file is the practical companion: the quantities, how to compute them for a given screen, and one closing table of design numbers. [color.md](color.md) owns colour method, [sensory.md](sensory.md) turns the hearing and touch numbers into sound and haptic craft, and [accessibility.md](accessibility.md) owns the response to the differences in section 13. Attention, memory and decisions are not covered here.

**Goes further:** [disciplines/ergonomics](disciplines/ergonomics.md) (the body, reach and viewing distance).

## Contents

1. How to read the numbers
2. Visual angle: the unit that travels between screens
3. The retina: where detail, colour and night vision live
4. Contrast, spatial frequency and thin strokes
5. Reading: fixations, span and spacing
6. Light, dark and the ageing eye
7. Motion: smoothness, latency and sickness
8. Depth on a flat screen
9. Hearing
10. Touch
11. Time
12. Senses in agreement
13. People differ
14. Design numbers from the body
15. Checks

## 1. How to read the numbers

- **A threshold is not a target.** It is what half of young, healthy observers detect in a laboratory. Design at two to three times a detection threshold and well inside a tolerance window (estimate), because the people using the product are older, distracted and in worse light.
- **Every figure names its source.** Grades where they matter: **A** measured and replicated, **B** measured but narrow or contested, **C** a maxim from practice. `(convention)`, `(reported)`, `(estimate)` and `(unverified)` mark what is not a checked measurement.
- **Angles, millimetres and milliseconds first.** The eye measures in degrees, the hand in millimetres, the ear and skin in milliseconds and hertz. Convert to px, pt or dp last, for one device at one distance.

## 2. Visual angle: the unit that travels between screens

Size on the retina is physical size divided by distance: `angle = 2 · atan(size ÷ (2 · distance))`. For small things, 1° ≈ distance ÷ 57.3 and 1 arcminute ≈ distance ÷ 3438.

- **Normal (20/20) acuity resolves 1 arcminute** (Snellen 1862): 30 cycles, or 60 pixels, per degree. It is a screening standard, not the best a young eye can do.
- **A CSS pixel is defined as an angle**: about 0.0213°, one pixel of a 96 dpi display at 28 inches (W3C, CSS Values and Units). So 1° ≈ 47 reference px. Real devices differ: a phone's logical pixel is angularly larger, a television's smaller.
- **Body text needs an x-height of at least 0.2°.** Reading is fluent between 0.2° and 2° of x-height and slows sharply below (Legge & Bigelow 2011; A). In-vehicle and workstation standards also specify character height as an angle (ISO 15008; ISO 9241-303).

```js
/** Visual angle in degrees of something `size` across, seen from `distance` (same unit). */
export const visualAngle = (size, distance) => (2 * Math.atan(size / (2 * distance)) * 180) / Math.PI;
/** Physical size that subtends `degrees` at `distance`. */
export const sizeAt = (degrees, distance) => 2 * distance * Math.tan((degrees * Math.PI) / 360);
/** Device pixels per degree at the centre of a flat screen. pixelsPerDegree(96, 28) ≈ 47 */
export const pixelsPerDegree = (ppi, distanceIn) => ppi * sizeAt(1, distanceIn);
```

| Device | Viewing distance | 1° is | x-height at 0.2° | Font size that reaches it (estimate) |
| --- | --- | --- | --- | --- |
| Phone | 32–36 cm measured (Bababekova et al. 2011) | 5.8 mm ≈ 36 pt or dp | 1.15 mm | ≈ 15 pt: a 16–17 pt body sits just above the floor, an 11 pt caption below it |
| Laptop | about 50 cm (convention) | 8.7 mm | 1.75 mm | ≈ 17 px at 127 px per inch |
| Desktop monitor | 50–100 cm (OSHA workstation guidance); 60 cm here | 10.5 mm | 2.1 mm | ≈ 16–18 px at 96–109 px per inch |
| Television | about 3 m (convention) | 52 mm | 10.5 mm | ≈ 33 px on a 55-inch screen laid out at 1920 px wide |
| Car centre display | about 75 cm (estimate) | 13 mm | 2.6 mm | Glance reading needs more than the fluent-reading floor: follow the vehicle standard |
| Headset | fixed by the optics | native unit | n/a | Current panels show roughly 25–35 px per degree (reported), under the 60 of 20/20 vision: text must be larger in angle than on a phone |

- **The font-size column assumes an x-height of half the font size** (estimate; common interface faces are 0.5–0.55). Recompute with `sizeAt(0.2, distance)` for the real face and pixel pitch.
- **A product seen at three times the distance needs three times the physical size.** Reusing desktop pixel values on a television or a watch is the commonest error this section prevents.

## 3. The retina: where detail, colour and night vision live

| Fact | Number | Source | Design consequence |
| --- | --- | --- | --- |
| Receptor count | about 6.4 million cones and 110–125 million rods (Østerberg 1935); 4.6 million and 92 million in a later count (Curcio et al. 1990) | Webvision; Curcio et al. 1990 | Detail and colour come from about one receptor in twenty, and those are packed into the centre |
| Central density | cones peak at the foveal centre. Two counts by the same laboratory: a mean of 161,900 per mm², from 96,900 to 281,000 (Curcio et al. 1987, as tabulated by Webvision), then 199,000, from 100,000 to 324,000, in eight retinas (Curcio et al. 1990). 1° of angle is 288 µm of retina | Curcio et al. 1987, 1990; Drasdo & Fowler 1974 | Sharp vision is a spot about 2° wide: 12 mm on a phone, 21 mm at a desk. Eyes differ threefold, so design below textbook acuity |
| Eccentricity | resolution roughly halves by 2° from fixation and keeps falling (unverified exact value) | Anstis 1974; Strasburger et al. 2011 | A label is read only when fixated. The periphery finds things by position, size, lightness and movement |
| Rods | none in the central 1° or so; densest about 18° out, at 160,000 per mm² | Webvision | In near darkness the centre of gaze is the weakest spot and colour is gone: night screens need large, simple shapes |
| Spectral peak | 555 nm in daylight, 507 nm in the dark | Webvision | Reds darken and blue-greens brighten at night (Purkinje shift): see [color.md](color.md), section 8 |
| Blue cones | well under a tenth of cones (unverified), and missing from the very centre of the fovea | Williams, MacLeod & Hayhoe 1981; Curcio et al. 1991 | Blue alone cannot carry small text or thin lines |
| Colour channels | cone signals are recombined into light–dark, red–green and blue–yellow; colour-only detail stops near 11–12 cycles per degree against 50–60 for luminance | Hurvich & Jameson 1957; Mullen 1985 | Colour-coded marks must be several times larger than lightness-coded ones: a status dot of 8 px or more, a chart line of 2 px or more (estimate) |

**A screen in degrees** (estimate, from `visualAngle`): a phone at 33 cm spans about 12° × 26°; a 27-inch monitor at 60 cm about 53° wide; a 55-inch television at 3 m about 23°; a headset around 100° (reported). On a phone nothing is further than about 13° from fixation. On a desktop a corner toast sits 25° or more away, where only movement and large lightness changes register. What can be found without a fixation is the short list of pop-out features (colour, motion, orientation, size: see [principles/seeing.md](principles/seeing.md)). Colour vision deficiency (about 8% of men) is covered in [color.md](color.md), section 10.

## 4. Contrast, spatial frequency and thin strokes

Contrast sensitivity is band-pass: best at a few cycles per degree and falling steeply towards the acuity limit near 50–60 (Campbell & Robson 1968; A). It falls further in dim light, away from fixation, and with age at middle and high frequencies (Owsley, Sekuler & Siemsen 1983).

A stroke `w` degrees wide behaves like half a cycle, so its frequency is about `1 ÷ (2w)`. At 47 px per degree:

| Stroke | Angle | Equivalent frequency | Where it sits on the curve |
| --- | --- | --- | --- |
| 4 px | 5.1 arcmin | ≈ 6 cycles per degree | Near the peak: needs the least contrast |
| 2 px | 2.6 arcmin | ≈ 12 | Falling |
| 1 px | 1.3 arcmin | ≈ 23 | The steep part: needs several times the contrast of the 4 px stroke (estimate) |
| 1 device px at 3× | 0.4 arcmin | beyond the limit | Seen only as a fainter, blurred line |

- **Thin type needs more contrast than its ratio says.** The WCAG ratio ignores stroke width. Give light weights and 1 px icon strokes a margin above 4.5:1, or a heavier weight ([color.md](color.md), section 7).
- **Hairlines separate; they do not inform.** A line under one arcminute reads as a faint grey whatever colour it was given.
- **Blur plus shape survives.** Low spatial frequencies (silhouette, size, position, large patches of lightness) pass through defocus, a glance, distance, the periphery and low vision. Fine detail does not. Distinguish the controls that matter by shape, size and place, then test under `filter: blur(6px)` or at quarter scale (estimate).
- **Hue without a lightness step holds no edge**: see isoluminance in [principles/seeing.md](principles/seeing.md).

## 5. Reading: fixations, span and spacing

The eye-movement figures are an entry in [principles/seeing.md](principles/seeing.md). What they cost and decide:

| Finding | Number | Source | Consequence |
| --- | --- | --- | --- |
| Fixation and jump | 200–250 ms per fixation; 7–9 letters per saccade; 10–15% of saccades go backwards | Rayner 1998 (A) | A 60-character line costs seven or eight fixations, close to 2 s (estimate). Each extra label read is a quarter of a second |
| Perceptual span | 3–4 letters left and 14–15 right of fixation in English, mirrored in right-to-left scripts; words are identified only within about 7–8 letters | Rayner 1998; Pollatsek et al. 1981 | The span is counted in letters, not degrees. A scanning eye identifies about one word per landing: put the distinguishing word first in every label |
| Line length | about 55 characters per line read best on screen | Dyson & Haselgrove 2001 (B) | 45–75 is typographic convention. Cap body text at `--sn-measure`: long lines lose the return sweep, short ones waste the rightward preview |
| Crowding | neighbours closer than about half the eccentricity block recognition | Bouma 1970 (A) | At 5° off fixation an icon needs 2.5° clear on each side to be identified, so peripheral finding rests on position and colour. Do not tighten tracking on small text |

## 6. Light, dark and the ageing eye

| Fact | Number | Source | Consequence |
| --- | --- | --- | --- |
| The world's range | starlight 0.001, moonlight 0.1, indoor light 100, sunlight 10,000 cd/m² | Wandell 1995, via Webvision | A display of a few hundred cd/m² (convention) is the brightest thing in a dark room and among the dimmest outdoors. Design both cases |
| Pupil | about 2–8 mm across: at most a 16-fold change in light | textbook range; arithmetic | The pupil covers a sliver of that range. The rest is slow adaptation in the retina |
| Dark adaptation | cones settle in 5–10 minutes, rods need 20–40; adapting back to light takes seconds to a minute or two | Hecht, Haig & Chase 1937 | One white screen undoes it. Honour `prefers-color-scheme`, paint the page background before content, never flash white between dark views |
| Light at 60 | the retina receives about one third of the light it did at 20 | Weale 1963 | For older audiences aim at 7:1 body text and avoid pale grey labels |
| The lens | yellows with age and absorbs short wavelengths | Weale 1963 | Blue, purple and dark green converge, and blue on black dims further |
| Focus | near focus fades from the mid-40s (presbyopia) | textbook | Phones are held further away or zoomed. Support 200% text (WCAG 2.2, SC 1.4.4); never disable zoom |

Glare is light scattered inside the eye, and it grows with age (convention). Keep large bright areas away from small dim text, and dim what sits behind a sheet in dark appearance.

## 7. Motion: smoothness, latency and sickness

Four different limits are routinely confused:

| Question | Threshold | Source | Consequence |
| --- | --- | --- | --- |
| When do frames read as movement? | From roughly 10–12 frames per second; cinema's 24 relies on motion blur | convention | Frame rate alone is not smoothness. The jump per frame is: speed ÷ refresh rate (see apparent motion in [principles/seeing.md](principles/seeing.md)) |
| When does flicker vanish? | 50–90 Hz depending on brightness, size and eccentricity; edges crossed by an eye movement show artefacts to about 500 Hz | Ferry–Porter law; Davis, Hsieh & Lee 2015 | Never blink for emphasis. At most three flashes per second (WCAG 2.2, SC 2.3.1) |
| When is lag felt under the hand? | Dragging: noticeable at about 11 ms on a touchscreen, 55 ms through a mouse or trackpad. Tapping: 69 ms direct, 96 ms indirect | Deber et al. 2015 (B: one laboratory); Ng et al. 2012 | A dragged object has no latency budget: follow the pointer in the same frame and never ease it ([gestures.md](gestures.md)). A tap's answer must begin within about 50 ms |
| When does motion make people ill? | No fixed threshold. The dose is how much of the visual field moves while the body does not (vection) | WebKit 2017, "Responsive design for motion" | Named triggers: zooming and scaling, spinning, layers moving at different speeds (parallax), shifts of plane or depth, movement in the periphery |

Vestibular dysfunction is common: 35.4% of US adults aged 40 and over showed it on balance testing (Agrawal et al. 2009). Field of view is the dose: the same full-screen zoom covers 12° on a phone, 53° on a monitor and everything in a headset. Honour `prefers-reduced-motion` ([motion.md](motion.md), section 10; WCAG 2.2, SC 2.3.3).

## 8. Depth on a flat screen

A flat screen offers the pictorial cues and withholds the binocular ones. The entries are in [principles/seeing.md](principles/seeing.md); the working list:

| Cue | On a flat screen | Use |
| --- | --- | --- |
| Occlusion | Yes: the most dependable ordering cue at any distance (Cutting & Vishton 1995) | State layer order with overlap before anything else |
| Cast shadow and shading | Yes | Offset and blur grow with height; one light, from above ([materials-depth.md](materials-depth.md)) |
| Relative size, blur, dimming | Yes | Scale back, dim or blur what is behind |
| Motion parallax | Simulated only | Sparingly: it is a sickness trigger (section 7) |
| Stereo disparity, vergence, focus | No. Headsets supply the first two and hold focus at one distance (reported) | Keep interface depth shallow on spatial platforms |

## 9. Hearing

| Quantity | Value | Source | Consequence |
| --- | --- | --- | --- |
| Range | about 20 Hz to 20 kHz when young; the top falls with age | Moore, *An Introduction to the Psychology of Hearing* | Carry nothing essential above about 8 kHz (estimate) |
| Sensitivity | best at about 2–5 kHz; at equal level, bass and extreme treble sound quieter, most of all at low volume | Fletcher & Munson 1933; ISO 226 | A quiet sound loses its low end. Energy at 2–5 kHz sounds loudest and turns harsh when sustained |
| Loudness and duration | loudness builds over roughly the first 100–200 ms | Zwislocki 1960; Moore | A 15 ms tick is far quieter than a 200 ms tone at the same peak: brevity is a volume control |
| Timing | gaps of 2–3 ms are heard | Plomp 1964 | The ear times far more finely than the eye. A double trigger 10 ms apart is audible: debounce, and schedule on the audio clock |
| Direction | about 1° straight ahead, much worse to the side and in elevation | Mills 1958; Rayleigh 1907 | Spatial audio can point at an object in a headset. A phone speaker cannot: position never carries meaning alone |
| Fusion | a copy arriving within a few tens of ms fuses with the first | precedence effect (Wallach, Newman & Rosenzweig 1949) | One cue from two devices must land inside that window or it echoes |
| Masking | a louder sound hides a quieter one near it in pitch, and for up to 100–200 ms afterwards | Moore | Under music or speech a soft cue vanishes. Do not raise it: pair it with touch and pixels |
| Startle | sudden loud onsets trigger a defensive reflex | acoustic startle (textbook) | A few ms of attack ramp, a level well under media, and no sound on load |

So a good interface sound is short (it self-limits in loudness), has a softened onset, keeps its sustained energy below the ear's most sensitive band, and never competes with media. [sensory.md](sensory.md), section 9, turns this into targets.

## 10. Touch

| Receptor (afferent) | Responds to | Best range | What it gives an interface |
| --- | --- | --- | --- |
| Merkel (SA1) | sustained pressure, edges, fine form | steady to a few Hz | Finding a key by its edge. A glass screen gives it nothing |
| Meissner (RA1) | light movement, slip, flutter | about 5–50 Hz | Texture and slip across a surface |
| Pacinian (RA2) | vibration, including through a held object | about 40–400 Hz, most sensitive near 250 Hz | The whole of phone and controller haptics |
| Ruffini (SA2) | skin stretch | steady | Hand shape and grip: unused by flat devices |

Sources: Johnson 2001; Johansson & Flanagan 2009; Verrillo 1963; Bolanowski et al. 1988. One hand's hairless skin holds about 17,000 tactile units, densest at the fingertips (Johansson & Vallbo 1979). A young fingertip resolves gratings near 1 mm (Van Boven & Johnson 1994); the older two-point figure of 2–4 mm (Weinstein 1968) is a poor measure of acuity (Craig & Johnson 2000).

- **Haptics say when and how hard, not where.** Pacinian receptive fields are large and vibration travels through the whole device, so a buzz is felt by the hand, not under the finger.
- **Glass is blank to the touch.** Nothing on it can be found by feel, so eyes-free use (driving, walking) needs physical controls or large targets that never move.
- **Pressure is a coarse channel.** People hold only a few force levels reliably (estimate): use pressure for two or three states at most, always with a timed alternative.

| Source | Finding | In interface units |
| --- | --- | --- |
| Parhi, Karlson & Bederson 2006 | One-thumb targets of 9.2 mm for single taps and 9.6 mm for sequences; smaller ones cost accuracy | ≈ 58–62 pt or dp |
| Hoober 2017 (reported) | Accuracy varies by zone: about 7 mm is enough at the centre of the screen, 11–12 mm at the top and bottom edges | 45 pt at the centre, 70–77 pt at the edges |
| Apple HIG; Material Design | 44 × 44 pt (6.9 mm); 48 × 48 dp (7.6 mm nominal, described by Material as about 9 mm) | Platform floors |
| WCAG 2.2 | SC 2.5.8: 24 × 24 CSS px (AA). SC 2.5.5: 44 × 44 CSS px (AAA) | 24 px is 3.8 mm on a phone: a legal floor below every measured size |

The platform minimums sit at the low edge of what was measured. Give the primary action and anything near a screen edge 9–12 mm, and use `--sn-hit` as the floor for the rest.

## 11. Time

| Window | Value | Source | Consequence |
| --- | --- | --- | --- |
| "I did that" | about 100 ms (range 50–200) | Card, Moran & Newell 1983; Miller 1968; Card, Robertson & Mackinlay 1991 | The ceiling for a response to feel caused by the action ([feedback.md](feedback.md)) |
| A press on glass, by channel | touch 5–50 ms, sound 20–70 ms, pixels 30–85 ms after contact | Kaaresoja 2016 (B: one laboratory) | A tighter budget than 100 ms, tightest for the haptic. His summary: "low enough, but not too low" |
| Order of two events | about 20 ms apart before their order can be told | Hirsh & Sherrick 1961 | Events inside one 16.7 ms frame are one event |
| Sound against picture | noticed when sound leads by 45 ms or lags by 125 ms; unacceptable past 90 ms early or 185 ms late | ITU-R BT.1359-1 | Late sound is forgiven more than early sound. If the two must differ, pixels go first |
| Cause and effect | movement that follows contact without a visible pause is seen as caused by it | Michotte 1946 | Start the consequence where and when the action ends |
| A felt change in duration | differences under about 20% go unnoticed | Seow 2008 (reported) | A speed-up of less than a fifth does not register: go further or spend the effort elsewhere |

- **Occupied waits feel shorter than empty ones, and uncertain waits longer than known ones** (Maister 1985; C, a service-industry maxim). The laboratory adds a caution: a brief interval filled with stimulation is judged longer than an empty one (the filled-duration illusion, Thomas & Brown 1974; B). Fill a wait with something the person can use, such as the page's skeleton or the first results, not with decoration that only marks time.
- **Progress that speeds up toward the end is judged faster** than progress that stalls there (Harrison et al. 2007). A bar whose ribbing moved backwards and slowed cut the perceived duration by about 11% (Harrison, Yeo & Hudson 2010; B). See [performance.md](performance.md), section 5.

## 12. Senses in agreement

Some pairings between senses are shared by almost everyone. Higher pitch goes with smaller, brighter, higher in space and more angular; lower pitch with larger, darker, lower and rounder; louder with brighter and bigger (Spence 2011, a review; A for pitch with height and with size). Matched pairs are answered faster and mismatched ones slower.

| On screen | Sound that agrees | Haptic that agrees (estimate) |
| --- | --- | --- |
| Small, light, bright element | higher pitch, shorter | sharp, light transient |
| Large, heavy, dark surface | lower pitch, longer | softer, stronger, lower sharpness |
| Rising, opening, increasing | rising pitch | intensity ramps up |
| Falling, closing, decreasing | falling pitch | intensity ramps down |
| Rounded, elastic | soft attack, pure tone | low sharpness |
| Angular, mechanical | hard attack, a trace of noise | high sharpness |

The haptic column extrapolates from the audio findings and from Apple's stated principle of harmony (WWDC 2019, session 810). When senses disagree, the one more reliable for that property wins: vision for place, hearing for time (Ernst & Banks 2002). Two beeps make a single flash look like two (Shams, Kamitani & Shimojo 2000). The moment the click sounds is the moment the event happened, so a late sound makes the whole interface feel late.

## 13. People differ

| Difference | How common | What changes | Response |
| --- | --- | --- | --- |
| Age over 60 | everyone, in time | a third of the light, weaker contrast sensitivity, presbyopia, high-frequency hearing loss, coarser touch | Larger type, firmer contrast, cues kept low in pitch |
| Colour vision deficiency | about 8% of men and 0.4% of women of European descent (Birch 2012) | red–green confusions | Never colour alone ([color.md](color.md), section 10) |
| Low vision | at least 2.2 billion people with a near or distance vision impairment (WHO 2019) | magnification, high contrast, the screen seen through blur | Reflow under zoom; shape and position as redundant cues (section 4) |
| Vestibular | 35.4% of US adults aged 40 and over on balance testing (Agrawal et al. 2009) | motion triggers nausea | Reduced-motion path (section 7) |
| Hearing loss | over 1.5 billion people with some loss, 430 million of them disabling (WHO 2021) | cues unheard | Never sound alone |
| Tremor | essential tremor in 0.9% of people, 4.6% at 65 and over (Louis & Ferreira 2010) | imprecise pointing and holding | Larger targets, no precision drag without an alternative (WCAG 2.2, SC 2.5.7), no timed gestures |
| Situation | anyone, daily | sun, gloves, one hand, noise, a moving vehicle | The same remedies |

[accessibility.md](accessibility.md) has the method for each.

## 14. Design numbers from the body

| Quantity | Value | Source | Consequence |
| --- | --- | --- | --- |
| Sharp vision | about 2°: 12 mm on a phone, 21 mm at a desk | section 3 | Show the result beside the action || 20/20 acuity | 1 arcminute: 60 px per degree | Snellen 1862 | Density beyond it buys little; alignment errors stay visible below it |
| One degree | 5.8 mm phone · 10.5 mm desk · 52 mm television · 47 CSS reference px | geometry; W3C | Size by angle, convert last |
| Body text floor | x-height ≥ 0.2° | Legge & Bigelow 2011 | About 15 pt on a phone, 16–18 px at a desk (estimate) |
| Reading ceiling | x-height ≤ 2° | Legge & Bigelow 2011 | Larger type is looked at, not read |
| Line length | about 55 characters; 45–75 by convention | Dyson & Haselgrove 2001 | `max-width: 65ch` |
| One look | 200–250 ms, 7–9 letters | Rayner 1998 | Count labels as time |
| Crowding | clear space ≥ half the eccentricity | Bouma 1970 | Isolate what must be found peripherally |
| Colour detail | 11–12 cycles per degree, against 50–60 for lightness | Mullen 1985 | Hue for areas, lightness for edges |
| A 1 px stroke | about 23 cycles per degree | section 4 | Needs extra contrast or weight |
| Colour vision deficiency | about 8% of men | Birch 2012 | Never colour alone |
| Light reaching the retina at 60 | one third of that at 20 | Weale 1963 | Contrast margin for older eyes |
| Dark adaptation | 20–40 minutes to gain, seconds to lose | Hecht et al. 1937 | No white flash in dark views |
| Flicker and flashes | fusion at 50–90 Hz; at most 3 flashes per second | Ferry–Porter; WCAG 2.3.1 | Nothing blinks |
| Lag while dragging | noticeable at 11 ms | Deber et al. 2015 | Track in the same frame |
| Lag on a tap | noticeable at 69 ms | Deber et al. 2015 | Answer on pointer-down |
| Press feedback by channel | touch 5–50 · sound 20–70 · pixels 30–85 ms | Kaaresoja 2016 | One handler fires all three |
| "I did that" | ≤ 100 ms | Card, Moran & Newell 1983 | The outer limit for any response |
| Sound against picture | no more than 45 ms early or 125 ms late | ITU-R BT.1359-1 | Pixels lead if anything does |
| Order of two events | 20 ms | Hirsh & Sherrick 1961 | Same frame is simultaneous |
| Felt change in duration | about 20% | Seow 2008 (reported) | Smaller speed-ups go unnoticed |
| The ear's most sensitive band | 2–5 kHz | ISO 226 | Keep sustained energy below it |
| Loudness build-up | 100–200 ms | Zwislocki 1960 | Short sounds are quiet sounds |
| Finest audible gap | 2–3 ms | Plomp 1964 | Debounce; no double triggers |
| The skin's most sensitive vibration | near 250 Hz | Verrillo 1963 | Why a small tap feels crisp |
| Thumb target | 9.2–9.6 mm | Parhi et al. 2006 | Primary and edge targets at 9–12 mm |
| Target floors | 44 pt · 48 dp · 24 CSS px | Apple HIG; Material; WCAG 2.5.8 | Never below these |
| Vestibular dysfunction | 35.4% of US adults aged 40 and over | Agrawal et al. 2009 | Reduced motion is not a niche |
| Hearing loss | over 1.5 billion people | WHO 2021 | Never sound alone |

**Sources.** Vision: Webvision, "Facts and figures concerning the human retina" (Østerberg 1935; Curcio et al. 1987; Drasdo & Fowler 1974; Wandell 1995); Curcio et al. 1990, *J. Comp. Neurol.*; Campbell & Robson 1968 and Mullen 1985, *J. Physiol.*; Rayner 1998, *Psychol. Bull.*; Bouma 1970, *Nature*; Legge & Bigelow 2011, *J. Vision*; Dyson & Haselgrove 2001, *IJHCS*; Bababekova et al. 2011, *Optom. Vis. Sci.*; Weale 1963, *The Aging Eye*; Davis, Hsieh & Lee 2015, *Sci. Rep.* Touch and time: Deber et al. 2015 and Ng et al. 2012 (CHI, UIST); Kaaresoja 2016, PhD thesis, University of Glasgow; Parhi, Karlson & Bederson 2006 (MobileHCI); Johansson & Vallbo 1979, *J. Physiol.*; Verrillo 1963, *JASA*; ITU-R BT.1359-1 (1998); Seow 2008, *Designing and Engineering Time*. Across senses: Spence 2011, *Atten. Percept. Psychophys.* Populations: Agrawal et al. 2009, *Arch. Intern. Med.*; WHO 2019 and 2021 world reports on vision and hearing.

## 15. Checks

- [ ] The viewing distance for each target device is written down, and body size was derived from it with `sizeAt(0.2, distance)`
- [ ] No information rests on a 1 px stroke or light-weight type at the bare 4.5:1; hairlines are separators only
- [ ] Under a 6 px blur or at quarter scale, the primary action and the main groups can still be told apart
- [ ] Nothing depends on two hues of equal lightness, on small blue detail, or on a coloured mark under 8 px
- [ ] Status and validation appear within a few degrees of the control that caused them (about 100–150 px at a desk)
- [ ] Dark views never flash white on load or between pages
- [ ] A dragged object tracks the pointer in the same frame; on a slow-motion recording, press feedback starts within 50 ms of contact
- [ ] Full-screen zoom, parallax and spin each have a reduced-motion alternative; nothing flashes more than three times a second
- [ ] Touch targets meet 44 pt or 48 dp everywhere, and 9 mm or more for the primary action and anything at a screen edge
- [ ] For one event, pixels, sound and haptic fire from the same handler, and the sound is never heard before the pixels change
- [ ] Interface sounds are under 300 ms with a softened onset and no sustained energy at 2–5 kHz
- [ ] No meaning is carried by pitch, stereo position, vibration or colour alone
- [ ] Checked at 200% text, in greyscale, with reduced motion on, and with sound and haptics off
