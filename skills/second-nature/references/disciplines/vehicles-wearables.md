# Vehicles and wearables

*Interfaces for a body that is driving, walking or doing something else: the in-vehicle distraction tests and how to pass them, legibility, physical controls, automation and EV state, and watches, rings, glasses and hearables beyond the platform basics.*

[../platforms/emerging.md](../platforms/emerging.md) holds the platform numbers (CarPlay and Android Auto rules, watchOS and Wear OS target and type sizes, the NHTSA 2 s and 12 s headline) and [../platforms/apple.md](../platforms/apple.md) the watchOS and CarPlay APIs; this file goes further into how the car tests work, what regulations require of automation displays, and the newer body-worn forms. Haptic and sound design are [../sensory.md](../sensory.md); spoken dialogue is [conversation.md](conversation.md); body sizes, reach and noise limits are [ergonomics.md](ergonomics.md); sizing by visual angle is [../perception.md](../perception.md) section 2. Regulations and standards are stated as of December 2026; check the current text before a programme relies on them. Not covered: vehicle engineering, functional safety (ISO 26262) and headsets, which are in emerging.md section 2.

## Contents

1. Choosing the channel on a moving body
2. The in-vehicle distraction tests
3. Running a glance budget on a design
4. Legibility and layout in the cabin
5. Physical controls versus touch
6. Voice in the car
7. Automation and driver-assistance state
8. Electric-vehicle state and sound
9. Watches beyond the basics
10. Rings
11. Glasses and heads-up displays
12. Hearables and audio interfaces
13. Sources
14. Checks

## 1. Choosing the channel on a moving body

| Surface | Attention available | Input | Output | Who else sees or hears |
| --- | --- | --- | --- | --- |
| Car, driver | Glances of 2 s or less, 12 s in total per task (NHTSA 2013) | Stalks, wheel keys, physical buttons, voice, touchscreen | Cluster, centre display, head-up display, sound | Passengers |
| Watch | One raise of the wrist, a few seconds | Tap, crown, hand gesture, voice | Small screen, haptics on the wrist | People beside the wearer |
| Ring | Effectively none: no display | Small finger gestures | Nothing on the ring; results on the phone | Nobody |
| Glasses with a display | A glance into one corner of the view | Voice, touchpad on the arm, wrist band | Small monocular display, open-ear audio | Bystanders, who also face the camera |
| Hearables | The ears, while the eyes and hands do something else | Taps or squeezes, head gestures, voice | Sound only | Nobody hears; everybody sees the person talk |

- **Choose the channel the task leaves free.** A driver's eyes and hands are taken, a runner's hands are busy, a person in a meeting cannot speak: the free channel decides the design before any screen is drawn.
- **Put anything critical in two channels** ([../platforms/emerging.md](../platforms/emerging.md) section 8), because each of these surfaces has moments when one channel is blocked.

## 2. The in-vehicle distraction tests

The NHTSA Visual-Manual Driver Distraction Guidelines (78 FR 24817, 26 April 2013) are voluntary US guidance for original-equipment devices. They say a task that fails either test below should be locked out while driving.

**When "driving" applies.** Whenever the means of propulsion is on, unless the transmission is in Park; for vehicles without Park, unless the parking brake is on, the transmission is in neutral and speed is under 5 mph (section IV).

| Test | Set-up | Pass criterion (section VI) |
| --- | --- | --- |
| Eye-glance measurement, driving simulator | 24 participants perform the task while driving a simulator | For at least 21 of 24: no more than 15% of glances away from the road exceed 2.0 s; mean glance away is 2.0 s or less; total eyes-off-road time is 12.0 s or less |
| Occlusion | 24 participants, each task 5 times, wearing shutter goggles: 1.5 s open, 1.5 s closed | For at least 21 of 24: mean total shutter open time (TSOT) is 12.0 s or less |

- **Per se lock-outs** regardless of test: video not related to driving, automatically scrolling text, manual text entry for messaging and browsing, and text for reading from books, web pages, social media, advertising or messages ([../platforms/emerging.md](../platforms/emerging.md) section 4). The 2012 proposal's 30-character limit on reading was dropped in the final guidelines in favour of this list.
- **The occlusion method** is standardised as ISO 16673:2017; use it for repeatable in-house tests.
- **Other regions:** the European Statement of Principles on HMI (Commission Recommendation 2008/653/EC) and the Alliance of Automobile Manufacturers principles (2006) cover similar ground with different tests; Euro NCAP scores controls and driver monitoring (section 5). Check which a programme is held to.

## 3. Running a glance budget on a design

1. **Write each task as steps** ("open climate", "raise fan two levels").
2. **Count glances:** one for each locate, read or confirm. Each step that needs a fresh look is a glance.
3. **Budget 1.5 s per glance** (estimate: it matches the occlusion window and leaves margin under the 2.0 s mean), and keep the task under eight glances, which is 12 s (derived).
4. **Test early with an occlusion approximation** on the prototype: blank the screen for 1.5 s, show it for 1.5 s, and sum the open time until the task is done.
5. **Redesign anything near the limit:** fewer steps, a physical control, a voice path, or defer until parked. Never pass by making people faster.
6. **Run the real test** (24 drivers, simulator or goggles) before release; the prototype check is a filter, not a compliance result.

A screen-blanking timer for prototype sessions; wire `onChange` to show or hide a black overlay, and call `stop()` when the participant finishes:

```js
/* timing logic run in Node, December 2026; the overlay wiring is untested */
export function occlusionTimer({ open = 1500, closed = 1500, onChange = () => {} } = {}) {
  let visible = true;
  let openSince = performance.now();
  let openTotal = 0;
  let timer;
  const flip = () => {
    const now = performance.now();
    if (visible) openTotal += now - openSince;
    else openSince = now;
    visible = !visible;
    onChange(visible);
    timer = setTimeout(flip, visible ? open : closed);
  };
  onChange(true);
  timer = setTimeout(flip, open);
  return {
    stop() {
      clearTimeout(timer);
      if (visible) openTotal += performance.now() - openSince;
      return openTotal / 1000; // total shutter open time, seconds
    },
  };
}

// const shade = document.querySelector('#shade');
// const run = occlusionTimer({ onChange: (v) => { shade.hidden = v; } });
// doneButton.onclick = () => console.log('TSOT', run.stop().toFixed(1), 's');
```

## 4. Legibility and layout in the cabin

- **ISO 15008:2017** sets minimum legibility requirements (character size as a visual angle, contrast, colour) for displays of changing information to the driver of a passenger car. As of December 2026 the 2017 edition is current (confirmed 2025) and a fourth edition passed committee draft in June 2026, heading for DIS (ISO). Its numeric values are not reproduced here: buy the standard and design to it.
- **Typeface matters measurably.** In a simulator, men completed menu tasks with 10.6% less glance time when text was set in a humanist sans than in a square grotesque (Reimer et al. 2014, grade B: one study, the figure is for men). Prefer open apertures and distinct letter shapes; avoid condensed, squared and thin faces.
- **Size from the real eye point.** Measure the distance from the driver's eye to each display in the actual vehicle package, then size by visual angle ([../perception.md](../perception.md) section 2), never by pixels from a desk mock-up.
- **Driving information belongs near the line of sight:** cluster and head-up display for speed, navigation turns and warnings; centre display for comfort, media and the passenger.
- **Day and night are different products.** Plan an automatic night palette with lower luminance and no white flashes ([../perception.md](../perception.md) section 6), and check legibility in direct sunlight on the real glass.
- **Use the standard symbols** for controls and tell-tales (ISO 2575 and UN Regulation 121) and the common colour meanings: red for danger, amber for caution, green for a system working, blue for main beam (convention as used in ISO 2575). A new symbol for a standard function costs every driver a lesson.

## 5. Physical controls versus touch

**Euro NCAP 2026.** The Safe Driving protocols expect five functions to be operated by a direct physical input rather than a touchscreen menu: indicators, wipers and washer, hazard warning lights, horn, and the eCall emergency button. Early 2026 results ranged from 100% (BMW iX3; Audi Q7 for its essential controls) down to 20% (XPENG X9) and 0% (Leapmotor B05) (Euro NCAP press release, 12 October 2026). Ratings are voluntary, not law, but they shape what manufacturers build.

**The evidence.** Swedish magazine Vi Bilägare timed four tasks (such as seat heating, defrost and a radio preset) at 110 km/h: a 2005 Volvo V70 with buttons took about 10 s (about 306 m travelled), the slowest touchscreen car about 45 s (about 1,370 m) (Vi Bilägare 2022, reported; grade B: one magazine test, not peer-reviewed, but consistent in direction with Euro NCAP's position).

| Function | Control | Why |
| --- | --- | --- |
| Indicators, wipers and washer, hazards, horn, eCall | Physical, fixed position | Euro NCAP 2026; used under time pressure |
| Volume, temperature, fan, demist | Physical: knob, rocker or fixed key | Frequent, adjusted while moving, found by feel ([../perception.md](../perception.md) section 10) |
| Drive mode, assistance on and off | Physical or a fixed on-screen position that never moves | Safety-relevant state; must be found without searching |
| Media source, navigation, phone | Touch plus voice, in system templates | Infrequent; can wait for a stop |
| Settings, accounts, long entry | Touch, deferred until parked | Fails the glance budget while driving |

- **"Physical" means findable by touch:** a distinct shape, a detent or travel, and a fixed place. A flat capacitive key on glass is a touchscreen with a border.
- **Never move a control between software versions** without a strong reason: drivers' hands learn positions, and a moved control fails the eyes-free test.

## 6. Voice in the car

Voice removes glances, not attention; keep dialogues short and let the road interrupt them (convention). The dialogue rules (turns, repair, confirmation) are in [conversation.md](conversation.md); in the car add:

- **Push-to-talk on the wheel** and a wake word, both, because cabins are noisy and passengers talk.
- **Confirm by consequence** ("Calling Sam, mobile") and act unless cancelled, rather than asking yes or no for everything.
- **No lists longer than three items spoken** ([../platforms/emerging.md](../platforms/emerging.md) section 5), and never a voice flow that ends by asking the driver to look at the screen.
- **Pause for the road:** navigation prompts and warnings take priority over any ongoing dialogue, which resumes afterwards.

## 7. Automation and driver-assistance state

SAE J3016 (2021 edition) defines levels 0 to 5. The design line falls between level 2, where the driver supervises at all times, and level 3, where the system drives within its operating domain and the person must take over when asked.

UN Regulation 157 (Automated Lane Keeping Systems, level 3) is the most specific published HMI requirement for automation (text quoted from Supplement 1, 2021; a 2022 amendment raised the maximum speed from 60 to 130 km/h):

| Element | Requirement |
| --- | --- |
| Active status | A dedicated optical signal: a steering control or vehicle with "A" or "AUTO", or the UN R121 symbol, plus an indication in the peripheral field near the driver's line of sight (for example on the steering-wheel rim) |
| Status change at a takeover request | The signal is constant during normal operation; at a transition demand at least the peripheral indication changes, for example to a low-frequency intermittent signal or another colour |
| Transition demand | Optical plus acoustic and/or haptic; escalated no later than 4 s after it starts, including a haptic warning unless at standstill |
| If the driver does not respond | A minimum risk manoeuvre starts no earlier than 10 s after the transition demand, slowing in lane (aim: no more than 4.0 m/s²) with hazard lights on |
| Driver availability | Deemed unavailable unless at least two criteria (such as control input, blinking, eye closure, head movement) confirmed availability within the last 30 s; after 15 s of warning, a transition demand at the latest |
| Driver presence | Out of the seat for more than 1 s, or belt unbuckled: transition demand |
| Other displays | Displays used for non-driving activities are suspended when a transition demand is issued |
| Deactivation | Shown by removing the active signal, plus a sound unless the takeover request already had one |

- **Design for the slowest takeover, not the mean.** Without time pressure, drivers took 1.9 to 25.7 s to resume control after a request (Eriksson & Stanton 2017, grade B: simulator, 26 drivers).
- **One place, distinct states:** off, available, active, requesting takeover, failed. Mode confusion comes from states that look alike or change silently; never let assistance drop out without a sound and a visible change.
- **Show what the system sees** (detected lane lines, the vehicle ahead) so the driver can predict when it will give up.
- **Name level 2 honestly.** A name or animation that implies the car drives itself invites misuse; describe what the driver must still do (ethics rule of this library).

## 8. Electric-vehicle state and sound

- **Make "ready to drive" explicit.** An electric car makes no engine sound at start, so the ready state needs a clear visual and a short sound (convention).
- **Range is an estimate:** show state of charge as a percentage with the range beside it, say what the estimate assumes, and show the change when climate or speed changes it (convention).
- **Charging answers three questions on one screen:** time to the target charge, current power in kW, and cost or energy added (convention).
- **Show the regenerative braking or one-pedal mode at all times,** because it changes how the car slows when the accelerator is lifted (convention).
- **Pedestrian warning sound (US):** FMVSS No. 141 requires hybrid and electric light vehicles to emit sound when stationary with propulsion on, in reverse, and when moving forward below 30 km/h, with requirements in bands up to 10, 20 and 30 km/h, and forbids anyone to provide a way to disable it (49 CFR 571.141, S5 and S8). In UNECE markets UN Regulation 138 sets the equivalent. Brand sound design works inside these bands, never instead of them.

## 9. Watches beyond the basics

- **The face is the product.** In an in-the-wild study, checking the time was about half of all watch interactions and notifications about 17% (Pizza et al. 2016, as reported by Cecchinato et al. 2017). Design the complication or tile first; the app is the detail ([../platforms/emerging.md](../platforms/emerging.md) section 3).
- **The first frame after a wrist raise must be right.** Supply data ahead of time (WidgetKit timelines on watchOS; tiles on Wear OS) so a raise shows current values, and show a time stamp when data may be stale.
- **One datum per complication,** with its unit; a number without a unit or age is a guess.
- **Always On is a separate design:** dim, simplify, hide private content and slow updates (SwiftUI exposes `isLuminanceReduced` for this state).
- **Hand gestures** such as a double tap of thumb and finger map to the one primary action of the current screen; never to anything destructive.
- **Haptic vocabulary:** few patterns, each with one meaning ([../sensory.md](../sensory.md) section 6).
- **Health data without alarm:** show ranges and trends rather than single readings, use neutral colours for normal variation, reserve warning colour for readings that need action, and pair each warning with the next step. A number that frightens and offers nothing to do harms (convention; see [../engagement.md](../engagement.md) for streaks and pressure).

## 10. Rings

A ring has no display, so the interface is a gesture vocabulary and a phone app.

- **Gestures are few and distinct.** Samsung's Galaxy Ring uses a double pinch to dismiss an alarm or take a photo with the camera open; it is disabled when a paired Galaxy Watch has the same gesture on (Samsung Support, read December 2026). When two worn devices can hear the same gesture, give it one owner.
- **Results live elsewhere:** a morning summary on the phone, a glance on the watch. Write each as one sentence with one number and its comparison ("Slept 7 h 10 min, 25 min more than your average").
- **Fit is the first interaction:** ship a sizing kit before the ring ([ergonomics.md](ergonomics.md) section 5).
- **Health data follow the watch rules above:** trends over single readings, no alarm for normal variation.

## 11. Glasses and heads-up displays

Meta Ray-Ban Display (2025) is one shipping example: a monocular display in the right lens, 600 × 600 px at 42 pixels per degree (so about 20° across the diagonal, derived), up to 90 Hz with content at 30 Hz, brightness reported up to 5,000 nits, controlled by voice and by an EMG wrist band that reads muscle signals with the hand at the side (Meta, read December 2026).

- **Size by angle:** a body-text x-height of at least 0.2° ([../perception.md](../perception.md) section 14) is about 8 px at 42 pixels per degree (derived).
- **Additive displays cannot show black:** on see-through glasses, dark pixels are transparent. Use light content on nothing, avoid large bright areas, and test against bright sky and dark rooms (convention).
- **Keep the world in view:** content sits off the centre of gaze, appears for a task and leaves; a persistent panel in the line of sight is a hazard when walking.
- **Gestures must be socially acceptable.** Willingness to perform a gesture depends on where the person is and who is watching (Rico & Brewster 2010); prefer small, private inputs (a wrist-band pinch, a touchpad tap) over arm waves.
- **Bystanders count too:** recording state must be visible to the people being recorded, and the design must not hide it.
- **Car head-up displays** carry driving information only (speed, next turn, warnings) and follow the glance rules in sections 2 to 4.

## 12. Hearables and audio interfaces

- **Head gestures:** on recent AirPods, nodding accepts a call or replies to an announced notification and shaking the head declines or dismisses; it requires Announce Calls or Announce Notifications to be on (Apple Support, read December 2026). Use nod and shake only for yes and no.
- **Audio is serial:** one thing at a time, most important first. Announce who or what before the content ("Message from Sam: running late"), so the person can stop listening.
- **Everything can be interrupted:** a tap, a head shake or speech stops the current output at once.
- **Earcons for state, speech for content:** short sounds for connected, low battery, mode change ([../sensory.md](../sensory.md) section 8); speech only when there is something to say.
- **Respect the surroundings:** offer awareness or transparency modes, lower media under announcements, and never play private content aloud without a trigger the person controls.
- **Mind the dose:** keep default volumes moderate and show listening exposure ([ergonomics.md](ergonomics.md) section 8).
- **Spatial audio can point to a place** ahead of the listener, where direction is resolved to about 1°, but much less precisely to the sides ([../perception.md](../perception.md) section 9): use direction as a hint, never as the only cue.

## 13. Sources

NHTSA, Visual-Manual Driver Distraction Guidelines for In-Vehicle Electronic Devices, 78 FR 24817, 2013. ISO 16673:2017; ISO 15008:2017; ISO 2575; UN Regulation 121; UN Regulation 157, Supplement 1 (E/ECE/TRANS/505/Rev.3/Add.156/Amend.1, 2021); UN Regulation 138; 49 CFR 571.141 (FMVSS No. 141); SAE J3016 (2021). Euro NCAP, "Buttons are back for basic functions", 12 October 2026. Vi Bilägare touchscreen test, 2022. Reimer et al., *Ergonomics* 57, 2014. Eriksson & Stanton, *Human Factors* 59(4), 2017. Pizza, Brown, McMillan & Lampinen, CHI 2016; Cecchinato et al., CHI 2017. Rico & Brewster, CHI 2010. Meta, Ray-Ban Display specifications; Samsung Support, Galaxy Ring gestures; Apple Support, AirPods head gestures (all read December 2026). European Commission Recommendation 2008/653/EC.

## 14. Checks

- [ ] Each car task was budgeted in glances and passes 2.0 s mean glance and 12 s total, or is locked out while driving
- [ ] An occlusion check (1.5 s open, 1.5 s closed) was run on the prototype; the full 24-driver test is planned before release
- [ ] Nothing on the driver's screens shows video, scrolling text, free text entry for messages, or text for reading while driving
- [ ] Indicators, wipers and washer, hazards, horn and eCall have physical controls in fixed positions
- [ ] Driver displays use the ISO 2575 and UN R121 symbols and colours, and type sized by angle from the measured eye point
- [ ] Automation states are distinct, shown in one place near the line of sight, and never change without sound and a visible change
- [ ] Takeover requests escalate within 4 s with a haptic cue, and the design allows for takeovers of 25 s or more
- [ ] EV screens show ready state, charge as percentage plus range, and the regenerative mode at all times
- [ ] Watch faces and tiles show current data on the first frame, with units and a time stamp when stale
- [ ] Health readings show ranges and a next step; warning colour is reserved for readings that need action
- [ ] Glasses content uses light on transparent, sits off the centre of gaze, and recording state is visible to bystanders
- [ ] Wearable gestures are few, owned by one device, small enough to use in public, and mapped to one action each
- [ ] Audio output is serial, interruptible at any moment, and never speaks private content without the person's trigger
