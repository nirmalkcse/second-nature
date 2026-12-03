# Platform guide: spatial, wearable, car, voice and public screens

*The body and context constraints of headsets, watches, cars, voice, kiosks and ambient displays, with the numbers each platform publishes.*

These surfaces break assumptions that phone and web design never has to question: the display moves with the head, the eyes must stay on the road, the hands are full, the screen is shared with strangers. [apple.md](apple.md) covers visionOS and watchOS natively in brief and [games-consoles-os.md](games-consoles-os.md) covers TV; this file goes deeper on constraints and adds Android XR, Meta, Wear OS, cars, voice, kiosks and ambient displays. Perception limits are in [../perception.md](../perception.md); calm displays in [../aesthetics.md](../aesthetics.md). Native code is not covered.

Numbers are labelled documented (the platform's own guidance, read December 2026), convention, estimate or derived. Head-mounted, car and wearable guidance changes quickly: check the current page before relying on a figure.

**Goes further:** [disciplines/vehicles-wearables](../disciplines/vehicles-wearables.md) (cars, watches, glasses and hearables) · [disciplines/ergonomics](../disciplines/ergonomics.md) (the body) · [disciplines/conversation](../disciplines/conversation.md) (voice).

## Contents

1. What changes when the screen is not a rectangle in your hand
2. Spatial computing: headsets
3. Wearables: watches
4. Cars
5. Voice and conversation
6. Kiosks and public screens
7. Ambient and calm displays
8. Cross-cutting: glanceable, multimodal, continuity
9. How the eight pillars translate
10. What not to assume from phone and web
11. Numbers by platform
12. Checks

## 1. What changes when the screen is not a rectangle in your hand

Five constraints reshape every decision:

| Constraint | Phone and web | Here |
| --- | --- | --- |
| Attention | Full, short sessions | Divided (driving, walking, a room of people) or brief by design |
| Body | Thumb and eye, seated | Neck, arm, wrist, gloved hand, a standing queue |
| Distance | About arm's length | From a foot (watch) to metres (kiosk, wall display) |
| Input | Precise touch | Gaze plus pinch, crown, spoken words, steering-wheel keys |
| Cost of error | A wasted tap | Motion discomfort, a missed turn, a spoken secret overheard |

Design from visual angle, not pixels, whenever distance varies. The size of an object in degrees is 2 x atan(size / (2 x distance)). Both headset platforms below publish angular or distance-independent sizes for this reason ([../perception.md](../perception.md)).

## 2. Spatial computing: headsets

**Body and context.**

- Comfortable zone. Android XR documents placing content in the central 41 degrees of the field of view and the panel's vertical centre 5 degrees below eye level, because people tend to look down (Android XR design guidance). Apple gives no field-of-view figure and says the system does not tell apps the person's field of view; its figure shows 30, 60 and 90 degree rings (Apple HIG, Spatial layout). Keep what people need inside the central zone and avoid making them turn.
- Distance. Apple: place content at least one metre away for reading or sustained use; closer only for brief interaction (HIG, Eyes). Android XR spawns a panel 1.75 m from the line of sight, keeps apparent size constant from 0.75 to 1.75 m, and limits movement to 0.75 to 5 m. Meta: about 1 m slightly below the line of sight; about 45 cm for direct hand interaction, 70 cm for hands and controllers, 1 m for a large window with indirect input (Meta design guidance).
- Arm fatigue. Direct touch means arms held in the air. Apple says to support indirect gestures so hands can rest in the lap, and to keep content for direct gestures near and short-lived (HIG, Designing for visionOS). The classic name is "gorilla arm" (convention): a task needing the hands raised for minutes will be abandoned.

**Input.**

- Apple: eyes target, a pinch selects. The app is not told where the person is looking before the tap; hover effects run in the system, outside the app, so an effect can show a symbol but cannot run code (HIG, Eyes). Never design anything that depends on knowing the gaze.
- Android XR and Meta: hands (ray-cast pinch at a distance, grab or press up close), controllers, voice. Support direct and indirect input and both seated and standing (about half play sitting, half standing, per Meta).
- Always offer a non-gaze, non-hand path: voice, a keyboard or pointer, switch devices.

**Target sizes (in the platform's units).**

| Platform | Size | Spacing | Source |
| --- | --- | --- | --- |
| visionOS | 60 x 60 pt default, 28 x 28 pt minimum | Centres at least 60 pt apart, or a margin of 16 pt or more around each item | Apple HIG, Accessibility; Eyes |
| Android XR | Material targets, "larger" recommended; the system applies a ratio of 0.868 between dp and dmm | Orbiter offset 20 dp | Android XR guidance |

A dmm (distance-independent millimetre) is an angular unit: 1 mm seen from 1 m. Android's page gives the ratio only as "0.868 dp-to-dmm" and does not say which way it runs. Read as 0.868 dmm per dp, a 48 dp target is about 41.7 dmm, roughly 2.4 degrees; read the other way it is about 55 dmm, roughly 3.2 degrees (both derived; which is right is unverified). Give interactive items rounded shapes because eyes are drawn to corners, and a custom containing shape so a card highlights as one (HIG, Eyes).

**Type and contrast.** visionOS text: 17 pt default, 12 pt minimum (HIG, Accessibility). Android XR: type scales of 14 dp or larger at normal weight or heavier. Windows are translucent glass, and text over varying backgrounds loses contrast: prefer vibrant system label colours, avoid thin weights, and avoid large areas of repeating pattern that make the eyes lock on different depths (HIG, Eyes).

**Motion and comfort.**

- World-locked content is the default. Meta: avoid locking HUD-style content to the head; anchor to space or let it follow loosely with smoothing. Apple: place content relative to the head only for transient needs, and avoid motion that is fast, jarring or lacks a stationary frame of reference (HIG, Designing for visionOS).
- Do not teleport the person or content in passthrough; fade instead (Meta). Avoid encouraging a lot of movement in full immersion (Apple, Meta).
- Do not reveal new content next to what the person is looking at, and keep peripheral motion subtle: movement in the periphery pulls attention (HIG, Eyes).
- Vestibular mismatch (visual motion without felt motion) is the cause of sickness; the mitigations are a stable frame of reference, short smooth moves the person initiates, and fades for relocation (convention, consistent with all three platforms' guidance).

**Sound and haptics.** Spatial audio places things and gives feedback when eyes are busy (the 2023 session on immersive sound design). Headsets rarely give a touch response to a pinch in air, so sound and a visual hover change carry confirmation: give both, on the causal frame ([../feedback.md](../feedback.md)).

**Attention, safety, privacy.** Apple's safety information says Apple Vision Pro is not for use while driving or near hazards such as balconies, streets or stairs, and not for children under 13 (from memory; the source page was not re-read in the fact-check). Passthrough reveals bystanders and the room: ask permission before using environment data, and do not record by default. Gaze is not exposed to apps by design: keep it that way in custom systems.

**Pillars.** See section 9. A spatial design adds a rule the others lack: depth is a hierarchy tool, used sparingly. Android XR's elevation table (orbiter 16 dp, popup 32 dp, dialog 56 dp) and its warning against elevating large planes or scrollable content show the idea: raise small, transient, important things.

## 3. Wearables: watches

**Body and context.** A person raises a wrist and is usually no more than a foot from the display; interactions last under a minute (Apple HIG, Designing for watchOS). Glances repeat many times a day, so the Always On state is the main state. Hands may be wet, gloved or moving; the other arm may be carrying something.

**Input.** Tap, swipe, drag; the Digital Crown for vertical navigation and inspecting data (Apple: minimise hierarchy depth and let the crown scroll or switch screens); the Action button to start an essential action without looking; voice. On Wear OS the rotating input (crown or bezel) is the equivalent.

**Target sizes.**

| Platform | Default | Minimum | Source |
| --- | --- | --- | --- |
| watchOS | 44 x 44 pt | 28 x 28 pt | Apple HIG, Accessibility |
| Wear OS | 48 x 48 dp | 48 x 48 dp is the stated minimum | Wear OS app quality, WO-V2 |

**Type and contrast.** watchOS text: 16 pt default, 12 pt minimum; allow enlargement by at least 140 percent (HIG, Accessibility). Wear OS: 12 sp for essential text, 10 sp for non-essential (WO-V14); follow the font size the person set, with nothing overlapping or cut off (WO-V1); content must fit a circle of 192 dp or larger (WO-V16); apps and tiles use a black background (WO-V13). Black pixels vanish into the bezel and save power on OLED (convention), so use high-contrast text on black on both platforms.

**Motion and comfort.** Short, purposeful transitions; a watch that animates on every raise tires and drains the battery. Respect Reduce Motion. Always On states should dim and simplify, hiding sensitive data (convention).

**Sound and haptics as primary channels.** A tap on the wrist is the main notification, and a distinct pattern can mean "turn left" without a glance. Keep patterns few and distinct, matched to the action ([../sensory.md](../sensory.md)). Pair any alert sound with a haptic for people who cannot hear it (HIG, Accessibility).

**Attention, privacy.** The screen is visible to people beside the wearer: show less on a locked or lowered wrist, and redact message bodies when the watch is not unlocked (convention).

**Information design.** One idea per screen; complications and widgets do most of the work and opening the app is the exception ([apple.md](apple.md)). Treat the Smart Stack and tiles as the product, the app as the detail.

## 4. Cars

**Body and context.** The driver's eyes, hands and attention belong to driving. Everything else is a secondary task to be shortened or refused.

**The numbers.**

- NHTSA's Visual-Manual Driver Distraction Guidelines (Federal Register, 26 April 2013) recommend that a driver can complete a task with glances away from the road of 2 seconds or less and a cumulative time looking away of 12 seconds or less (documented; the notice's opening pages were read in December 2026). They are voluntary and non-binding, cover original-equipment devices in light vehicles, and use manual radio tuning as the reference task. They are US guidance, not law, and other regions set their own rules.
- The same notice recommends making these unavailable to a driver while driving: video unrelated to driving, automatically scrolling text, manual text entry for messaging or browsing, and text to read from books, web pages, social media or messages (documented).

**What the platforms ask.**

- CarPlay (Apple HIG, CarPlay): use the system templates; place the most important content and controls in the upper half of the screen; never require the phone (no unlocking, no reading an error on the phone; report errors in CarPlay); let people choose when playback starts; show the Now Playing screen when audio is ready. Display sizes in pixels: 800 x 480, 960 x 540, 1280 x 720, 1920 x 720; icons at 120 x 120 (@2x) and 180 x 180 (@3x); no black icon background.
- Android Auto and Android Automotive OS (Android app quality for cars, read December 2026): no animated elements or video on screen (SA-1); no images beyond stated exceptions such as album art, icons and lane guidance (IU-1); no automatically scrolling text (ST-1); a task completes in five screens or fewer in templated apps (AC-1); icons and colours meet the platform's contrast rules (VD-1); video, game and browser apps cannot be used while driving (DD-3). The rules differ by app category: filter the checklist for yours.

**Input.** Steering-wheel keys, a rotary controller or touchpad on some cars, a touchscreen at arm's length, and voice. Targets must be large because the hand moves with the road; Apple's templates remove the choice, and so should you: where a template exists, use it.

**Type and sound.** Large type, short lists, no reading of paragraphs. Voice prompts must be short; the system pauses media for a prompt and resumes after. Haptics barely reach a driver; sound and a large visual change carry confirmation.

**Attention rules.** No video while moving, no typing of messages, no scrolling text (all three in the NHTSA notice and the Android rules above); no long multi-step flows and no dense maps of options; defer anything long until the vehicle is parked (convention). A task that cannot be finished within the glance budget must be redesigned, not rushed.

**Privacy.** The car is shared: a passenger or the next driver sees recent destinations and messages. Do not display message bodies by default; offer to read aloud only to the verified driver (convention).

## 5. Voice and conversation

**Evidence.** NN/g's 2018 study of Alexa, Google Assistant and Siri found that the assistants handle simple, bounded requests acceptably and fail on anything slightly complex, and that people still use them for the simple things (weather, timers, facts, navigation) (NN/g 2018; evidence **B**: small sample, products have changed since). NN/g's audio-signifier work argues that voice interfaces cannot show what commands exist, which is the main discoverability problem, and that listening to a list of options is slower than scanning one (NN/g, audio signifiers; from memory, not re-read in the fact-check). Apple's 2020 session on voice interaction (10071) covers choosing among the Siri technologies and building conversational interactions; test spoken phrases as language, not only as code paths (this library's advice).

**Patterns.**

| Situation | Do | Why |
| --- | --- | --- |
| First use | Say two or three example phrases, then stop | A voice interface has no menu to read; examples are the signifier |
| Prompt | One question, one answer expected, under about 10 words (estimate) | Spoken text is slow and cannot be skimmed |
| Confirmation | Confirm what was understood, then act, for reversible actions; ask first for irreversible or costly ones | Recognition errors are common; the cost scales with consequence |
| Error | Say what was heard, offer one fix, and give a way out after two failures | Repeating "I did not understand" loops |
| Reading a list | Three items at most, then ask whether to continue | Short-term memory limit ([../cognition.md](../cognition.md)) |
| Barge-in | Let people interrupt | Waiting for a prompt to finish is a cost |
| Multi-turn | Remember context for follow-ups ("and tomorrow?") | People speak in fragments |
| Privacy | Do not read private data aloud without a trigger the person controls | Others can hear |
| Screens present | Pair speech with a glanceable visual | Redundancy lets people choose the channel |

Visual indicators must show listening, thinking and done states; a silent device looks broken. Provide captions or text equivalents for speech output, and support Voice Control and label every element so spoken names work (HIG, Accessibility).

**Writing for speech.** Short sentences, the key fact first, numbers rounded, no symbols or URLs read aloud ([../writing.md](../writing.md)). Write to be heard once: no parentheses, no tables.

## 6. Kiosks and public screens

**Body and context.** The person is standing, possibly in a queue, possibly in a wheelchair, in glare, with luggage, with strangers behind and beside them. The session must finish in under a minute or so (estimate) and leave nothing behind.

**Documented accessibility numbers (US).** The ADA Standards (US Access Board guide to operable parts, read December 2026): forward and side reach for operable parts 15 to 48 inches above the floor when unobstructed; a forward reach over an obstruction more than 20 inches deep (25 at most) falls to 44 inches, and a side reach over one more than 10 inches deep (24 at most, no higher than 34 inches) falls to 46 inches; clear floor space at least 30 by 48 inches; operable parts usable with one hand, without tight grasping, pinching or twisting, and with no more than 5 lbf. Input keys on ATMs and fare machines must be raised. Other jurisdictions have their own standards (for example EN 301 549 in Europe, from memory); check the one that applies.

**Design rules.**

- Put every control within the reach range and keep the primary action in the lower-middle of the screen so a seated or short person reaches it.
- Targets at least 48 px at about arm's length, with spacing; touch targets in gloves need more (estimate). WCAG 2.2 SC 2.5.8 sets a 24 by 24 CSS px minimum for pointer targets on the web, a floor, not a target.
- Provide a tactile or audio route for blind people: an audio jack with a spoken interface, raised keys, a text-to-speech option that is available before any visual step; and a way to enlarge text and raise contrast.
- Timeouts: warn before expiry with a visible countdown and an easy extension (WCAG 2.2, SC 2.2.1), then clear the session and return to the start so the next person never sees the last person's data.
- Privacy: shield or angle the screen; never show full card numbers, names or health data; mask entries; offer a quick "clear and exit" at every step.
- Attract mode: a looping idle state that says what the machine does in one line and has one obvious start.
- Failure: a way to get human help is always visible, with an offline fallback if the network fails.
- Cleaning and hygiene change the interface: wet or gloved touch can mis-register; avoid precise gestures such as long press and drag (convention).

**Reading distance.** Viewing distance varies from 40 cm (a payment terminal) to several metres (a wall board). Set type by visual angle: text meant to be read at 3 m must be about six times the size of text read at 50 cm for the same angle (derived from the formula in section 1).

## 7. Ambient and calm displays

A display in a home or office (a wall dashboard, a clock, a status board, a thermostat) is looked at for a second, many times a day, and is mostly not looked at. [../aesthetics.md](../aesthetics.md) covers calm as a quality; the rules here:

- One idea at one scale, readable from across the room: time, one number, one status.
- Change slowly and rarely; no animation unless the data changes, and then a gentle one. Constant motion in a person's periphery pulls attention (HIG, Eyes, on peripheral movement).
- Dark, low-luminance defaults at night (automatic), no flashing, no sound without cause. OLED panels burn in: shift static elements slowly (convention).
- Colour carries state only when backed by shape or text (HIG, Color).
- Let information fade back to a quiet state; urgency is the exception and must be rare enough to remain meaningful.
- Privacy: a screen on a wall is seen by guests; show what you would say aloud.

## 8. Cross-cutting: glanceable, multimodal, continuity

**Glanceable design.** The goal: the message in under about a second (estimate; Apple's watch and widget guidance set the bar at "a glance" without a figure). Method: one fact, a large number or a simple shape, text only to name it; use a colour or position change for a state change; put the most likely answer first. Test by showing the screen for one second and asking what it said.

**Multimodal design.** Choose the channel by what the person's eyes, hands and ears are doing, then add redundancy: critical information in two channels (visual and haptic, or visual and audio), never in one that can be missed. Examples: a navigation turn shown, spoken and tapped; a confirmation on a watch shown and buzzed. Never put information only in sound or only in colour (HIG, Color and Accessibility). Offer every channel an alternative: captions for audio, haptics for sound, voice for touch.

**Continuity across devices.** The task should move with the person: start on the watch, finish on the phone; a car pulls the route from the phone. Rules: the state is identical on every device; the second device opens at the point the first left off; the surfaces differ in detail (a glance on the watch, the full record on the phone) but not in facts; and when a device cannot do a step, say which device can. Never require the phone for something the car is displaying (CarPlay guidance).

## 9. How the eight pillars translate

| Pillar | Headset | Watch | Car | Voice | Kiosk |
| --- | --- | --- | --- | --- | --- |
| Simplicity | Few panels; depth only for what matters | One idea per screen | Fewest steps; templates | One question per turn | One task per screen |
| Physics | World-locked content; smooth, short moves; no teleport | Crown detents, quick settle | Minimal motion | Timing of turns and barge-in | Instant response to touch |
| Geometry | Rounded targets; concentric with the glass | Fit the circle or rounded rect; margins for the corners | Large rounded targets | Not applicable | Uniform targets in reach |
| Feedback | Hover plus sound, since air has no touch | A haptic on every action | Sound and large visual | Say what was heard | Immediate and visible, with audio option |
| Consistency | Match system gestures; same panel placement | Same crown behaviour everywhere | Use system templates | Same phrases for same actions | Same layout every screen |
| Cognition | Few items in view; no hunting | Glance in a second | Glance budget of 2 s | Three items per list | A clear next step |
| Details | Comfort at every distance and angle | Always On state | Night and day contrast | Pauses, tone | Edge cases: timeout, errors, wet hands |
| Performance | Frame rate is comfort, not polish | Battery and wake time | Low latency | Reply speed | Fast restart |

Frame rate and latency in headsets are comfort issues: dropped frames can cause discomfort, so performance is a safety constraint there (convention; consistent with Apple's guidance on motion and comfort).

## 10. What not to assume from phone and web design

- Pixels. Use points, dp or angular units the platform defines; a "16 px" rule means nothing on a headset.
- A pointer or a tap. Gaze plus pinch, crown, voice and keys have no hover or fine position.
- Hover as an extra. In a headset, the look is the hover and the app cannot read it.
- Long sessions. Watches, cars and kiosks expect seconds.
- A private screen. Cars, kiosks, watches and walls are seen by others.
- A fixed viewport. Windows and panels resize and move by the person's hand or gaze.
- Scroll as the default. A crown scrolls, but a car should not; a kiosk screen should fit.
- Text as the primary channel. Sound, touch and a glanceable shape carry more.
- Errors as dialogs. In a car or on a watch, a modal is a safety or time cost: fail quietly and recover.
- Your own test device. Test on the real headset, watch, car unit or kiosk, in the real room; emulators cannot show comfort ([../review.md](../review.md)).

## 11. Numbers by platform

| Platform | Number | Status | Source |
| --- | --- | --- | --- |
| visionOS | Default control 60 pt, minimum 28 pt | Documented | Apple HIG, Accessibility |
| visionOS | Centres at least 60 pt apart, margin 16 pt or more | Documented | Apple HIG, Eyes |
| visionOS | Content at least 1 m away for reading | Documented | Apple HIG, Eyes |
| visionOS | Text 17 pt default, 12 pt minimum | Documented | Apple HIG, Accessibility |
| Android XR | Panel spawn 1.75 m; centre 5 degrees below eye level | Documented | Android XR guidance |
| Android XR | Content in central 41 degrees | Documented | Android XR guidance |
| Android XR | Panel depth 0.75 to 5 m; size constant 0.75 to 1.75 m | Documented | Android XR guidance |
| Android XR | Type 14 dp or larger, normal weight or more | Documented | Android XR guidance |
| Android XR | Orbiter offset 20 dp; elevations 16, 32, 56 dp (orbiter, popup, dialog) | Documented, preview | Android XR guidance |
| Meta | Objects about 1 m, slightly below the line of sight; 45 cm direct, 70 cm mixed, 1 m indirect | Documented | Meta design guidance |
| watchOS | Control 44 pt default, 28 pt minimum; text 16 and 12 pt; enlarge 140 percent | Documented | Apple HIG, Accessibility |
| watchOS | Viewing distance usually no more than a foot | Documented | Apple HIG, watchOS |
| Wear OS | Target 48 dp minimum; text 12 sp essential, 10 sp other; black background | Documented | Wear OS app quality (WO-V2, V14, V13) |
| Wear OS | Content fits a circle of 192 dp or larger | Documented | Wear OS app quality (WO-V16) |
| Android cars | No animation, video or scrolling text; tasks in five screens or fewer (templated apps) | Documented | Android app quality for cars |
| Cars | Eyes off road: 2 s per glance, 12 s total | Documented, US, voluntary | NHTSA 2013 guidelines |
| CarPlay | Display 800 x 480 to 1920 x 720 px; icons 120 and 180 px | Documented | Apple HIG, CarPlay |
| Kiosk (US) | Reach 15 to 48 in; 5 lbf; clear floor 30 x 48 in | Documented | US Access Board, ADA guidance |
| Kiosk (web) | Pointer target 24 x 24 CSS px minimum | Documented | WCAG 2.2, SC 2.5.8 |
| iOS reference | Control 44 pt, text 17 pt | Documented | Apple HIG, Accessibility |

## 12. Checks

- [ ] Sizes are in the platform's own units (pt, dp, dmm, degrees), not px, wherever distance varies
- [ ] Targets meet the platform default and spacing: 60 pt and 60 pt centres (visionOS), 44 pt (watchOS), 48 dp (Wear OS)
- [ ] Headset content sits in the central comfortable zone, at least about 1 m away, and is world-locked by default
- [ ] No feature depends on knowing where a headset wearer is looking
- [ ] Every task on a car screen fits 2 seconds per glance and 12 seconds total, or is deferred until parked
- [ ] Nothing in a car, watch or headset needs the phone to finish or to read an error
- [ ] Critical information appears in two channels, and no information is in sound or colour alone
- [ ] Voice flows give example phrases, confirm by consequence, offer one recovery, and stop lists at three
- [ ] Voice and public screens never show or speak private data without a trigger the person controls
- [ ] Kiosk controls are inside 15 to 48 in reach, one-handed, with an audio or tactile route and a warned timeout
- [ ] Ambient views carry one idea, change rarely, dim at night and never flash
- [ ] The design was tested on the real device or in the real room, not only an emulator
