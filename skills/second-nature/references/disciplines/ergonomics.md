# Ergonomics

*Designing for the body: anthropometric data and percentile choices, reach and posture, hands and grips, workstation and counter heights, viewing distance and angle, sound environments, fatigue and strain, and designing for the extremes, with numbers, units and sources.*

The senses and their limits (acuity, hearing, touch, timing) are in [../perception.md](../perception.md), whose section 14 lists the design numbers from the body; thumb reach on phones is [../effort.md](../effort.md) section 10; kiosk reach ranges and headset, watch and car platform numbers are [../platforms/emerging.md](../platforms/emerging.md); sign sizes by distance are [../media/environmental.md](../media/environmental.md) section 4; disability is [../accessibility.md](../accessibility.md). This file supplies the body data and the rules for physical products, counters, desks, kiosks and the posture an interface puts people in. Not covered: occupational safety programmes, seating engineering and medical-device regulation.

## Contents

1. There is no average person
2. Percentile design and its limits
3. Body data to design with (ANSUR II)
4. Reach and posture
5. Hands, grips and wearable fit
6. Workstations, counters and kiosks
7. Viewing distance and angle
8. Noise and sound environments
9. Fatigue and repetitive strain
10. Designing for the extremes
11. A fit specification, worked: a self-service kiosk
12. Sources
13. Checks

## 1. There is no average person

Daniels (1952) took 4,063 US Air Force men and kept only those within the middle range on one body dimension after another; after ten dimensions, nobody was left. A replication on modern datasets (ANSUR II and CAESAR) found a few people do pass all ten (Pettys-Baker et al. 2022), which sharpens the lesson rather than overturning it: almost nobody is average on everything at once (grade A for the arithmetic, B for the exact counts).

- **Never design to the mean.** A seat, counter or handle sized for the average fits few people well and many badly.
- **Name the dimension that limits each decision:** reach is limited by the small, clearance by the large, adjustability by both.
- **Use a dataset for the actual population,** with its age range, sex mix and nationality written beside every number you use.

## 2. Percentile design and its limits

The convention (Dreyfuss 1955; Pheasant & Haslegrave 2006) is to accommodate from the 5th to the 95th percentile, choosing per dimension which end binds.

| Design problem | Binding end | Rule | Example |
| --- | --- | --- | --- |
| Reach (a control, a shelf, a screen edge) | Small: 5th percentile of the smaller group | Everything needed is within the small person's reach | Top button of a kiosk |
| Clearance (doorway, knee space, headroom) | Large: 95th or 99th percentile of the larger group | Nobody hits it | Knee space under a desk |
| Range to adjust (seat height, monitor arm) | Both: 5th of the smaller to 95th of the larger | The adjustment covers the span | Office chair |
| One fixed value that must suit both | Neither: a compromise, then a fallback | Pick the value that excludes fewest, add an alternative | Counter with a lowered section |
| Safety (a guard, a gap a finger must not enter) | The extreme that is harmed: 1st or 99th | Design past the range | Hinge gaps on a child product |

Limits of the convention:

- **Percentiles do not add.** Two independent dimensions each cut at 5th to 95th exclude about 19% of people, not 10% (1 − 0.9² = 0.19, derived); correlated dimensions such as stature and leg length exclude fewer. For several dimensions at once, test with boundary cases (small person with long legs, tall person with short arms) or simulate with real records.
- **"5th to 95th" excludes 10% by design.** For safety-critical or public products, go to 1st to 99th or provide an alternative way.
- **The data age.** Body size changes over decades and differs between populations; check the survey date and sample against the people you design for.
- **Clothes, shoes and gear add size** (thick coats, safety boots, gloves): add allowances and state them (convention; Pheasant & Haslegrave give tables).

## 3. Body data to design with (ANSUR II)

ANSUR II measured 93 dimensions on 4,082 men and 1,986 women in the US Army, aged 17 to 58, measured between October 2010 and April 2012 (Gordon et al. 2014, NATICK/TR-15/007). The public data files hold these 6,068 records. They are fitter and younger than a general population and "still not an approximation of the US civilian population" (Penn State OPEN Design Lab), so use them for physical proportions and treat the extremes of the public as wider.

Selected percentiles, in millimetres, computed from the public ANSUR II files (OPEN Design Lab, December 2026; Gordon et al. 2014):

| Dimension | Women 5th | Women 50th | Women 95th | Men 5th | Men 50th | Men 95th |
| --- | --- | --- | --- | --- | --- | --- |
| Stature | 1525 | 1626 | 1740 | 1648 | 1755 | 1870 |
| Eye height, sitting (above seat) | 698 | 748 | 799 | 750 | 804 | 860 |
| Elbow rest height (above seat) | 189 | 233 | 276 | 197 | 246 | 291 |
| Popliteal height (floor to underside of thigh, sitting) | 350 | 387 | 428 | 390 | 430 | 471 |
| Thumb-tip reach (back wall to thumb tip, arm forward, shoulders on the wall) | 674 | 742 | 816 | 742 | 811 | 886 |
| Span (fingertip to fingertip, arms out) | 1529 | 1657 | 1803 | 1680 | 1812 | 1957 |
| Hand length | 165 | 180 | 199 | 177 | 193 | 210 |
| Hand breadth | 72 | 78 | 85 | 81 | 88 | 96 |
| Wrist circumference | 142 | 154 | 168 | 162 | 176 | 191 |

- **The span from the smallest to the largest is wide:** stature runs from 1525 mm (women's 5th) to 1870 mm (men's 95th), a 345 mm difference (derived). Anything at a fixed height serves that span only by compromise.
- **Other sources:** CAESAR (3D scans of civilians in the US, the Netherlands and Italy, around 2000) for shape; Pheasant & Haslegrave, *Bodyspace* (3rd ed., 2006), for tables by nation, age and sex; national surveys for your market. Cite the table you used.
- **Measurements are unclothed and in a standard posture.** Add shoe height and clothing, and expect people to slump and lean.

## 4. Reach and posture

- **Primary zone:** things used constantly sit within the sweep of the forearm with the elbow at the side; **secondary zone:** things used occasionally sit within the extended arm (convention, from the classic normal and maximum working areas).
- **The outer limit of forward reach** is the small person's thumb-tip reach, 674 mm for women at the 5th percentile in ANSUR II, measured from the wall behind the shoulders (Gordon et al. 2014). Leaning forward over an obstruction shortens it: the ADA reduces the high forward reach from 48 in to 44 in over a deep obstruction ([../platforms/emerging.md](../platforms/emerging.md) section 6).
- **Neutral postures:** upper arm near vertical, elbow near 90°, wrist straight, head balanced over the spine, looking slightly down (convention; OSHA computer workstations eTool). An interface sets posture through where it puts the screen and the controls.
- **Arms held up tire fast.** Mid-air and vertical-touchscreen interaction raises the arm and produces the "gorilla arm" effect; Consumed Endurance quantifies it from arm pose and time and correlates with rated exertion (Hincapié-Ramos et al. 2014, grade B). Keep frequent targets low and close to the body, let the arm rest between actions, and keep sessions on vertical touch screens short.
- **Do not make people hold still.** Long-press, hold-to-confirm and steady hovering ask for a static posture; keep holds under about 1 s (estimate) and offer a tap alternative ([../gestures.md](../gestures.md)).

## 5. Hands, grips and wearable fit

- **Two grips.** A power grip wraps the whole hand around an object for force; a precision grip holds it between fingertips and thumb for control (Napier 1956). A device used both ways (a handheld scanner, a game controller) needs a shape for each.
- **Hand length runs from 165 mm (women's 5th) to 210 mm (men's 95th)** and breadth from 72 to 96 mm (ANSUR II). A control spacing or grip circumference that fits the 50th-percentile man is a stretch for the 5th-percentile woman: check both ends with physical mock-ups.
- **Thumb reach on a phone** is covered in [../effort.md](../effort.md) section 10; larger devices push more of the screen out of one-handed reach, so the primary action goes low and central.
- **Wrist circumference runs from about 142 mm to 191 mm** (5th women to 95th men, ANSUR II). A watch or band needs adjustment across at least that span, plus room for swelling during exercise and heat (convention).
- **Rings** are sized by finger circumference, which ANSUR II does not publish: ship a sizing kit or a printable gauge rather than asking people to guess (convention).
- **Gloves** add bulk and remove capacitive touch on most screens: anything used outdoors in cold or at work needs physical controls or larger targets (convention).
- **Force:** operable parts in public facilities need no more than 5 lbf (22.2 N) and no tight grasping, pinching or twisting (ADA 309.4, via [../platforms/emerging.md](../platforms/emerging.md) section 6). Treat that as the ceiling for any control, public or not.

## 6. Workstations, counters and kiosks

Documented heights under the 2010 ADA Standards (US Access Board, read December 2026):

| Element | Requirement | Section |
| --- | --- | --- |
| Dining and work surfaces | Top 28 to 34 in (710 to 865 mm) above the floor, with knee and toe clearance and a forward approach | 902.2, 902.3 |
| Sales and service counter, parallel approach | Accessible portion at least 36 in (915 mm) long, at most 36 in (915 mm) high | 904.4.1 |
| Sales and service counter, forward approach | At least 30 in (760 mm) long, at most 36 in (915 mm) high, with knee and toe space | 904.4.2 |
| Check-out aisle counter | At most 38 in (965 mm) high; edge lip at most 2 in (51 mm) above it | 904.3.2 |
| Operable parts, unobstructed reach | 15 to 48 in (380 to 1220 mm) above the floor | 308 ([../platforms/emerging.md](../platforms/emerging.md) section 6) |

These are US law for covered facilities; other jurisdictions have their own (for example BS 8300 in the UK). Use the stricter where both apply.

Seated workstation, derived from ANSUR II (estimate; add about 25 mm for shoes, convention):

- **Seat height** should match popliteal height: 350 mm (women's 5th) to 471 mm (men's 95th), so an adjustable seat of about 375 to 500 mm with shoes covers the span (derived).
- **Work surface or keyboard** at about elbow height: seat height plus elbow rest height (189 to 291 mm), so wrists stay straight. A fixed desk cannot do this for everyone; an adjustable chair with a footrest, or an adjustable desk, can.
- **Screen height** from eye height sitting (698 to 860 mm above the seat): the top line of text at or slightly below eye level (section 7).

Kiosks and standing counters:

- **Put the primary action in the lower middle of the screen** so it sits inside the seated and short reach range; nothing essential above 48 in (1220 mm) (ADA 308).
- **Tilt the screen** so a seated person and a standing person both see it without glare; test with a wheelchair user and a tall person, not by calculation alone.
- **Card readers, keypads and receipt slots** follow the same reach range and need no tight grasp.

## 7. Viewing distance and angle

Desk screens (OSHA computer workstations eTool, Monitors, read December 2026):

- **Distance** 20 to 40 in (50 to 100 cm) from the eye to the screen.
- **Height:** top of the screen at or slightly below eye level; centre of the screen 15 to 20° below horizontal eye level; no part more than 60° below.
- **Tilt** back about 10 to 20°, while watching for reflections of ceiling lights.
- **Bifocal and progressive lenses** push the head back to read through the lower segment: lower the screen further or use single-vision computer glasses.

Rules that follow:

- **Size type by visual angle, not by pixels,** whenever the distance varies ([../perception.md](../perception.md) section 2): text read at 100 cm needs twice the size of text read at 50 cm for the same angle.
- **Place screens side-on to windows** and away from bright light sources behind the viewer (convention): glare lowers contrast and pushes people into twisted postures.
- **Shared and public screens** are read off-axis; check contrast at the widest angle people stand at.
- **Signs, posters and wall displays** follow distance rules in [../media/environmental.md](../media/environmental.md) section 4; headsets and car displays in [../platforms/emerging.md](../platforms/emerging.md) and [vehicles-wearables.md](vehicles-wearables.md).

## 8. Noise and sound environments

Occupational limits in the US (documented, read December 2026):

| Body | Limit | Exchange rate | What it means |
| --- | --- | --- | --- |
| OSHA (29 CFR 1910.95) | 90 dBA, 8-hour time-weighted average | 5 dB | Legal permissible exposure limit |
| OSHA | 85 dBA, 8-hour average | | Action level: a hearing conservation programme is required |
| NIOSH | 85 dBA, 8-hour average | 3 dB | Recommended limit: at 88 dBA the safe time halves to 4 hours, at 91 dBA to 2 hours (derived) |

- **The 3 dB rule is the physics:** each 3 dB doubles the sound energy, so halving the time is the equal-energy trade (NIOSH); OSHA's 5 dB rule is more permissive.
- **Design alerts for the room they sound in.** Measure the ambient level where the product is used (a factory, a kitchen, a street, a car at speed); a cue that is clear in the studio vanishes under masking ([../perception.md](../perception.md) section 9).
- **Never rely on sound alone** in noisy or quiet-required places: pair it with light or vibration ([../sensory.md](../sensory.md)).
- **Do not add to the noise.** Products in homes and offices should default to quiet: no sound on load, no repeating alarms without a way to silence them.
- **Safe listening for headphones and hearables:** the WHO and ITU standard for safe listening devices (H.870) sets weekly sound-dose limits and asks devices to track exposure and warn (reported); show the dose in plain terms, not in pascal-squared-hours.
- **Community noise:** the WHO Environmental Noise Guidelines for the European Region (2018) recommend, for example, aircraft noise below 45 dB Lden and below 40 dB Lnight (reported); use them when a product or building adds noise to a neighbourhood.

## 9. Fatigue and repetitive strain

- **Repetition, force, awkward posture and lack of recovery** together drive strain injuries; reduce whichever the interface controls (convention; OSHA ergonomics guidance).
- **Count actions for repeated tasks.** A data-entry screen used 300 times a day multiplies every extra keystroke and reach ([../effort.md](../effort.md) section 13 for the audit).
- **Keyboard first for repetitive work,** because a mouse reach and aim per action loads the shoulder and wrist ([../effort.md](../effort.md) section 4).
- **Offer an alternative to every path gesture and every motion gesture:** WCAG 2.2 SC 2.5.1 and SC 2.5.4 require single-pointer and non-motion alternatives, which also spare tired or injured hands.
- **Manual handling:** the revised NIOSH lifting equation starts from a load constant of 23 kg (51 lb) under ideal conditions and reduces it for distance, height, twisting and frequency (Waters et al. 1993). Packaging and products meant to be lifted by one person should come in under the reduced figure, with handles at the centre of mass.
- **Build in pauses for long sessions:** save state so people can stop at any moment, and never punish a break with a timeout that loses work.

## 10. Designing for the extremes

Designing for the edges improves the middle: a lowered counter also serves children and people carrying bags.

| Extreme | What breaks | Design response |
| --- | --- | --- |
| People who use wheelchairs | Reach above 48 in, counters above 36 in, screens tilted for standing eyes | ADA reach and counter limits; screen tilt tested seated |
| Short stature, children | Reach, eye height, grip span | 5th percentile of the smallest group served, or a lower alternative |
| Tall people | Clearances, screens below the eye line, bending to counters | 95th or 99th percentile clearances; adjustable heights |
| Tremor, arthritis, weak grip | Precise targets, holds, twisting, force | Large targets, no holds, lever handles, 5 lbf ceiling |
| One hand: permanent, temporary or situational | Two-handed gestures and grips | Everything operable with one hand (Microsoft Inclusive Design, persona spectrum) |
| Gloves, cold, wet hands | Touch screens, small buttons | Physical controls, larger targets, no fine gestures |
| Bifocal wearers and older eyes | Screen height, small type, glare | Lower screens, larger type, matte surfaces |
| Pregnancy, back pain, wheelchairs with trays | Forward reach over a surface | Controls at the front edge; reach without leaning |

- **Recruit the extremes into tests:** the smallest and largest people available, a wheelchair user, someone with gloves. A test with ten average-sized colleagues proves nothing about fit.
- **Prefer adjustable over sized, and sized over fixed:** adjustment serves the range, a few sizes serve most, one fixed size serves a compromise.

## 11. A fit specification, worked: a self-service kiosk

Write the specification as binding person, number and source for every decision, so a reviewer can check each line.

1. **State the population:** the general public in the US, standing and seated, including people in wheelchairs, older adults, people with tremor, and children with an adult.
2. **Fill the table** from the sources, marking each number documented, derived or estimate.
3. **Build a full-size mock-up** (card or foam is enough) and test it with the boundary people from section 10 before any hardware is ordered.
4. **Record each failure against a line of the table** and change the line, not just the mock-up.

| Decision | Binding person | Number | Status and source |
| --- | --- | --- | --- |
| Highest operable part | Seated wheelchair user | 48 in (1220 mm) unobstructed; 44 in (1120 mm) over an obstruction 20 to 25 in deep | Documented, ADA 308 |
| Lowest operable part | Anyone who cannot bend | 15 in (380 mm) | Documented, ADA 308 |
| Clear floor space in front | Wheelchair user | 30 by 48 in (760 by 1220 mm) | Documented, ADA 305 |
| Shelf for writing or a wallet | Seated user | 28 to 34 in (710 to 865 mm) | Documented, ADA 902.3 |
| Force on any control | Weak grip, arthritis | 5 lbf (22.2 N), no pinch or twist | Documented, ADA 309.4 |
| Touch targets | Tremor, cold hands | 9 to 12 mm, spaced | Derived from Parhi et al. 2006 ([../perception.md](../perception.md) section 10) |
| Body text at 70 cm | Older eyes | x-height at least 2.4 mm (0.2° at 700 mm) | Derived from Legge & Bigelow 2011 |
| Primary action position | Seated and short people | Lower middle of the screen | Estimate; test seated |
| Audio route | Blind people, noisy hall | Headphone jack with speech output, tested at the hall's ambient level | Convention; [../platforms/emerging.md](../platforms/emerging.md) section 6 |

## 12. Sources

Daniels, *The "Average Man"?*, US Air Force technical note, December 1952 (DTIC AD0010203); Pettys-Baker et al., AHFE 2022. Gordon et al., *2012 Anthropometric Survey of U.S. Army Personnel: Methods and Summary Statistics*, NATICK/TR-15/007, 2014; Penn State OPEN Design Lab ANSUR II page. Dreyfuss, *Designing for People*, 1955; Pheasant & Haslegrave, *Bodyspace*, 3rd ed., 2006. Napier, *J. Bone Joint Surg.*, 1956. Hincapié-Ramos, Guo, Moghadasian & Irani, "Consumed Endurance", CHI 2014. US Access Board, 2010 ADA Standards, chapters 3 and 9. OSHA, Computer Workstations eTool; OSHA, Occupational Noise Exposure; NIOSH noise pages (CDC). Waters et al., *Ergonomics* 36, 1993. WHO, *Environmental Noise Guidelines for the European Region*, 2018; WHO and ITU, H.870. WCAG 2.2. Microsoft, *Inclusive Design* toolkit, 2016.

## 13. Checks

- [ ] Every body number names its dataset, population, percentile and unit
- [ ] Reach limits use the small end (5th percentile of the smaller group), clearances the large end (95th or 99th)
- [ ] Multi-dimension fits were checked with boundary cases, not by stacking percentiles
- [ ] Clothing, shoe and glove allowances are stated where they matter
- [ ] Every operable part sits 15 to 48 in above the floor and needs no more than 5 lbf, without pinching or twisting
- [ ] Work surfaces are 28 to 34 in; service counters have a portion no higher than 36 in of the required length
- [ ] Desk screens sit 50 to 100 cm away, top at or below eye level, centre 15 to 20° below horizontal
- [ ] Type is sized by visual angle for the farthest real viewing distance
- [ ] No frequent action needs a raised arm, a hold longer than about 1 s, or a path or motion gesture without an alternative
- [ ] Alerts were tested at the ambient noise level of the real place and are never sound-only
- [ ] Repetitive tasks were counted and cut; work survives a break without loss
- [ ] Tests included the smallest and largest available people, a wheelchair user and a gloved hand
