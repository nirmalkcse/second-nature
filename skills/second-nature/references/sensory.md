# Sensory feedback: haptics and sound as a craft

*How to design, build and test what an interface makes people feel and hear, platform by platform.*

[feedback.md](feedback.md) sets the contract and the three-word vocabulary (selection, impact, notification), and [delight.md](delight.md) says where sound and touch belong. This file is the depth behind both: what the actuators can render, each platform's API, how to design a family of sounds, and how to keep three senses on one frame. The limits of the body it relies on are in [perception.md](perception.md). Music, voice, media playback and full spatial scenes ([immersion.md](immersion.md)) are not covered.

**Goes further:** [principles/operating](principles/operating.md) (alarms and auditory cues).

## Contents

1. Which channel, if any
2. Haptic hardware and what it can render
3. Apple: generators, SwiftUI and Core Haptics
4. Android
5. The web and game controllers
6. One vocabulary across platforms
7. Rules for haptics, and testing without the hardware
8. Sound: auditory icons, earcons and what is learnable
9. Anatomy of an interface sound, and a family of them
10. Platform rules for sound
11. Building sounds: Web Audio recipes
12. Files, loudness and latency
13. One event, one frame
14. Checks

## 1. Which channel, if any

| The event | Pixels | Haptic | Sound |
| --- | --- | --- | --- |
| Happens hundreds of times a day (typing, scrolling) | Always | Only the platform's own | None |
| A value steps under the finger | Always | A selection tick | None, or a tick where the platform expects one |
| Something lands, snaps or seats | Always | An impact matched to its size | Rarely |
| A task ends (paid, sent, failed) | Always | A notification pattern | A short confirm or error, if sound is on |
| Arrives unprompted (a message, a timer) | Always | An attention pattern | The one case sound earns: the person is not looking |

Two tests settle most cases. With the screen covered, would the haptic or sound still be understood? With them switched off, would anything be missed? If the second answer is no, remove them: Apple calls this utility (WWDC 2019, session 810).

## 2. Haptic hardware and what it can render

| Actuator | How it moves | What it can render | Start and stop | Found in |
| --- | --- | --- | --- | --- |
| Eccentric rotating mass (ERM) | A motor spins an off-centre weight | One buzz: strength and frequency rise together | Tens of ms to spin up and to coast down (reported) | Older and low-cost phones; the two motors of a classic gamepad |
| Linear resonant actuator (LRA) | A mass on a spring, driven at its resonance | Crisp taps and short textures in one narrow band, commonly 150–250 Hz (reported) | A few ms with overdrive and braking (reported) | Most current phones and watches. Apple's Taptic Engine is described in teardowns as a linear actuator (reported) |
| Wideband voice coil | A speaker-like coil moving a mass | Waveforms across a broad band: texture, rain, an engine | Fast | PlayStation's DualSense, Nintendo's "HD rumble" (reported) |
| Piezo | A ceramic that bends under voltage | Very sharp, wideband clicks | Fastest | Some trackpads and car displays (reported) |
| Adaptive trigger | A geared motor pushing back on the trigger | Resistance, a detent, a wall: force, not vibration | n/a | DualSense |

- **Design for the worst actuator you ship to.** On an ERM a 10 ms tick is nothing, or a late blur. On Android devices without amplitude control every non-zero amplitude plays at full strength (Android documentation).
- **The LRA's band is the skin's best band.** Vibration sensitivity peaks near 250 Hz ([perception.md](perception.md), section 10), which is why a tiny tap feels sharp, and why a phone on a table is also heard.
- **Use the platform's named effects first.** They are tuned per device by the people who chose the actuator; a hand-written millisecond pattern is tuned for none.

## 3. Apple: generators, SwiftUI and Core Haptics

| Layer | API | Reach for it when |
| --- | --- | --- |
| Standard, UIKit | `UISelectionFeedbackGenerator`, `UIImpactFeedbackGenerator(style:)` with `.light`, `.medium`, `.heavy`, `.soft`, `.rigid`, `UINotificationFeedbackGenerator` | The event has a word in the standard vocabulary: nearly always |
| Standard, SwiftUI (iOS 17, macOS 14, watchOS 10) | `.sensoryFeedback(_:trigger:)` with `.selection`, `.impact(weight:intensity:)`, `.impact(flexibility:intensity:)`, `.success`, `.warning`, `.error`, `.increase`, `.decrease`, `.start`, `.stop`, `.alignment`, `.levelChange`, `.pathComplete` | The same, declaratively. The haptic is bound to a state change, so it cannot fire without one |
| Custom | Core Haptics: `CHHapticEngine`, events `.hapticTransient` and `.hapticContinuous`, parameters `hapticIntensity` and `hapticSharpness`, AHAP pattern files | A signature moment or a game, where the standard set has no word |
| Sound in the same pattern | Core Haptics events `.audioCustom` and `.audioContinuous` | Sound and touch must be locked together |
| Watch, Mac, controllers | See the table in [feedback.md](feedback.md), section 6 | |

- **`prepare()` on intent, fire on the event.** The engine idles to save power. `prepare()` wakes it so the first tap is not late, and the prepared state lasts only seconds (Apple documentation). Call it at touch-down or when a drag begins, not at launch.
- **Intensity is how strong; sharpness is how crisp.** Low sharpness feels round and soft, high sharpness precise and mechanical. Match sharpness to the material on screen and intensity to its size ([perception.md](perception.md), section 12).
- **Transient or continuous.** A transient is a tap with no length. A continuous event is sustained and shaped by parameter curves: use it for texture during a drag or a build-up such as hold-to-confirm.
- **AHAP is text.** An Apple Haptic and Audio Pattern file is JSON, so a pattern is an asset a designer can edit and review, not code.
- **Check and recover.** Test `CHHapticEngine.capabilitiesForHardware().supportsHaptics`, and restart the engine in its `resetHandler`. Many devices have no actuator at all.

```swift
/* untested */
// UIKit: wake the engine on intent, fire on the event.
let impact = UIImpactFeedbackGenerator(style: .medium)
impact.prepare()                          // touch-down, or the drag begins
impact.impactOccurred(intensity: 0.8)     // the frame the sheet reaches its detent

// SwiftUI: bound to the state, so it cannot fire without the change.
SheetView().sensoryFeedback(.impact(weight: .medium), trigger: detent)

// Core Haptics: one tap. Intensity is strength; sharpness runs from soft (0) to crisp (1).
let tap = CHHapticEvent(eventType: .hapticTransient, parameters: [
  CHHapticEventParameter(parameterID: .hapticIntensity, value: 0.8),
  CHHapticEventParameter(parameterID: .hapticSharpness, value: 0.5),
], relativeTime: 0)
try engine.makePlayer(with: CHHapticPattern(events: [tap], parameters: [])).start(atTime: CHHapticTimeImmediate)
```

The same tap with a sound locked to it, as AHAP. The sample parses as JSON; it has not been played on a device.

```json
{ "Version": 1.0, "Pattern": [
  { "Event": { "Time": 0.0, "EventType": "HapticTransient", "EventParameters": [
    { "ParameterID": "HapticIntensity", "ParameterValue": 0.8 },
    { "ParameterID": "HapticSharpness", "ParameterValue": 0.5 } ] } },
  { "Event": { "Time": 0.0, "EventType": "AudioCustom", "EventWaveformPath": "seat.wav",
    "EventParameters": [ { "ParameterID": "AudioVolume", "ParameterValue": 0.4 } ] } } ] }
```

**Apple's published design guidance.** "Designing Audio-Haptic Experiences" (WWDC 2019, session 810) gives three principles. Causality: it must be obvious what caused the feedback. Harmony: "things should feel the way they look, the way they sound". Utility: add feedback only where it gives clear value, never because it is possible. "Practice audio haptic design" (WWDC 2021, session 10278) applies them by designing sound and haptics together for one sample game. "Introducing Core Haptics" (WWDC 2019) covers the API.

## 4. Android

Start at the top of this table and move down only when the row above cannot say what is happening (Android documentation, "Haptics APIs", checked December 2026).

| API surface | Available | Permission and fallback | Use for |
| --- | --- | --- | --- |
| `View.performHapticFeedback(HapticFeedbackConstants.…)` | Android 1.5+, per constant | No permission. Honours the system touch-feedback setting. No fallback needed | Every standard interface event |
| `VibrationEffect.createPredefined(…)`: `EFFECT_CLICK`, `EFFECT_TICK`, `EFFECT_HEAVY_CLICK`, `EFFECT_DOUBLE_CLICK` | Android 10+ | `VIBRATE` permission. The platform substitutes a fallback where the device has no tuned version | A click or tick outside a view |
| `VibrationEffect.Builder` with `VibrationEffect.Preset` (`PRESET_CLICK`, `PRESET_TICK`, `PRESET_LOW_TICK`) and envelopes | Listed as the preferred API from Android 16 (26Q4) | Automatic fallback, except for `WaveformEnvelopeBuilder` | Composed, timed effects |
| `VibrationEffect.startComposition()` with `PRIMITIVE_*` | Android 11+, per primitive | No fallback: one unsupported primitive silences the whole composition. Check `Vibrator.areAllPrimitivesSupported()` | The same, on older versions |
| `BasicEnvelopeBuilder` (intensity, sharpness) and `WaveformEnvelopeBuilder` (frequency, amplitude) | Where `Vibrator.areEnvelopeEffectsSupported()` is true | Must start and end at zero intensity. Supporting devices handle at least 16 control points, 20 ms apart | Ramps and textures |
| `createOneShot`, `createWaveform` | Virtually every device with a vibrator | Amplitude is ignored without `Vibrator.hasAmplitudeControl()` | Notifications. For touch feedback the documentation says to "avoid them except as a last resort": they buzz |

The constants worth knowing, with the API level that added each: `LONG_PRESS` (3), `VIRTUAL_KEY` (5), `KEYBOARD_TAP` (8), `CLOCK_TICK` (21), `CONTEXT_CLICK` (23), `TEXT_HANDLE_MOVE` (27), `CONFIRM`, `REJECT`, `GESTURE_START`, `GESTURE_END` (30), and `TOGGLE_ON`, `TOGGLE_OFF`, `SEGMENT_TICK`, `SEGMENT_FREQUENT_TICK`, `DRAG_START`, `GESTURE_THRESHOLD_ACTIVATE`, `GESTURE_THRESHOLD_DEACTIVATE` (34). `SEGMENT_FREQUENT_TICK` is meant to be very soft and may play nothing on a device that cannot render it softly, which is the right behaviour to copy.

Device variation is the central fact of Android haptics. Custom effects must check `Settings.System.HAPTIC_FEEDBACK_ENABLED` themselves, since only the view API does it for them, and since API 33 ordinary apps cannot override the person's setting.

## 5. The web and game controllers

| Feature | Support as of December 2026 | Fallback |
| --- | --- | --- |
| `navigator.vibrate(ms)` or a pattern `[on, off, on…]` | Chromium only: Chrome, Edge, Opera, Samsung Internet, Chrome for Android. Firefox supported it up to version 128 and dropped it in 129; Firefox for Android does not have it. Never in Safari, on macOS or iOS (caniuse and web-features, rechecked 3 December 2026) | Feature-test. Sound if the person enabled it. The visual always |
| The native switch, `<input type="checkbox" switch>` | Safari 17.4+ only. On iOS a person toggling it feels the system's switch haptic (WebKit, December 2023; Safari 18 release notes). Since a WebKit fix in January 2025 the haptic needs user activation (WebKit bug 285120) | A checkbox with `role="switch"` elsewhere |
| `gamepad.vibrationActuator.playEffect('dual-rumble', …)` | Chrome 68+, Edge, Safari 16.4+ on macOS. Not Firefox; not Safari on iOS (MDN compatibility data, rechecked) | Test for `actuator?.playEffect` |
| `playEffect('trigger-rumble', …)` with `leftTrigger` and `rightTrigger` | Chrome and Edge 126+, experimental. No other engine | Test `actuator.effects?.includes('trigger-rumble')` |
| `navigator.audioSession.type` | Safari 16.4+ on macOS and iOS; Firefox preview builds; not Chromium. Experimental (MDN compatibility data) | Leave it unset |

- **The Vibration API is on or off for a duration.** It has no amplitude, so on many devices it buzzes. Keep single pulses under about 30 ms (estimate) and prefer one pulse to a pattern. Chromium ignores the call until the person has interacted with the page, which `assets/feedback.js` checks.
- **The switch haptic is a behaviour of a control, not an API.** Libraries first drove it by scripting a click on the label of a hidden switch. WebKit closed that route: bug 285120, asking that the haptic require user activation, was resolved as fixed in January 2025. What is left is a transparent label for a hidden switch laid over an element, so that a real tap toggles the switch (one such library's README). A claim that iOS 26.5 blocked this too could not be confirmed (unverified). Do not build on it. Use a real switch where the control is a switch, and accept that as the only haptic the iOS web offers.
- **Controllers.** In `dual-rumble`, `strongMagnitude` drives the low-frequency motor and `weakMagnitude` the high-frequency one. Interface ticks belong on the weak motor for 15–40 ms (estimate); keep the strong motor for impacts in the game world. Adaptive triggers and wideband haptics are design material in native games (resistance as tension, texture as surface) through Sony's tools or Apple's GameController framework, but a browser sees only rumble. `rumble()` in `assets/feedback.js` wraps the web call; [platforms/games-consoles-os.md](platforms/games-consoles-os.md), section 6, has the game-side rules.

## 6. One vocabulary across platforms

This mapping is the library's (estimate): the platforms define no equivalence. Numbers in brackets are Android API levels.

| Interface event | Apple `sensoryFeedback` | Android `HapticFeedbackConstants` | Web `feedback.play` | Sound partner |
| --- | --- | --- | --- | --- |
| A value steps: picker row, slider detent, segment | `.selection` | `SEGMENT_TICK` (34), else `CLOCK_TICK` | `'selection'` | tick |
| Many fine steps: minutes, percentages | `.selection`, rate-limited | `SEGMENT_FREQUENT_TICK` (34) | `'selection'` | none |
| A switch seats | Standard controls play their own | `TOGGLE_ON`, `TOGGLE_OFF` (34) | `'light'` | click |
| An object snaps, drops or reaches a detent | `.impact(weight: .medium)`; `.impact(flexibility: .soft)` for elastic things | `GESTURE_END` (30) | `'medium'`, `'soft'` | click, lower |
| A long press is recognised; a drag lifts | `.impact(weight: .medium)` | `LONG_PRESS`; `DRAG_START` (34) | `'medium'` | none |
| A threshold is crossed: refresh arms, a swipe will commit | `.impact(flexibility: .rigid)` | `GESTURE_THRESHOLD_ACTIVATE`, `_DEACTIVATE` (34) | `'rigid'` | tick |
| A task succeeded | `.success` | `CONFIRM` (30) | `'success'` | confirm |
| A warning | `.warning` | No constant: `VibrationEffect` `EFFECT_DOUBLE_CLICK` | `'warning'` | attention |
| An action failed or was refused | `.error` | `REJECT` (30) | `'error'` | error |

## 7. Rules for haptics, and testing without the hardware

- **On the causal frame.** Fire when the thing happens (the thumb seats, the row snaps), not on the request before it or the network reply after it. The budget is 5–50 ms after contact (section 13).
- **Proportionate.** Weight follows size: light for a chip, medium for a sheet, heavy almost never. Equal force for everything is noise.
- **Rare.** A few per second at most; drop triggers closer than about 30 ms, because they blur into a buzz (`feedback.js` drops anything inside 28 ms).
- **Meaningful by pattern.** Never play the success pattern for something that is not a success: people learn the vocabulary across apps.
- **Subject to the person's settings.** Prefer the APIs that follow system settings by themselves, and add a switch in the product, separate from sound.
- **Cheap, not free.** A motor draws power and a phone on a desk is loud. No haptics for background events the person did not cause, apart from notifications.
- **Never the only signal.** Many devices have no actuator, many people switch it off, and it cannot be felt through a case on a table.

Testing without the hardware:

| What to verify | How, with no actuator |
| --- | --- |
| Each event fires the intended word, once | Wrap the calls in one function and log name and timestamp; assert on the log in tests |
| It fires in the same task as the state change | Log `performance.now()` at both; the difference should be under 1 ms |
| Rate limiting works | With the sound path on, call `feedback.play()` twice inside 28 ms: the second call returns `false` |
| The rhythm is right | Enable the sound path: `feedback.js` renders every pattern as tones, and a wrong rhythm is audible |
| Absence is safe | Run with `navigator.vibrate` undefined, and under an iOS user agent |

Simulators and emulators do not vibrate. Say in the report that strength, sharpness and the match to the visuals need a hand on a real device, and name the screens to try.

## 8. Sound: auditory icons, earcons and what is learnable

| Kind | Defined by | Learned | Strength | Weakness |
| --- | --- | --- | --- | --- |
| Auditory icon | Gaver 1986: an everyday sound mapped to the event by likeness, such as paper crumpling for delete | At once, when the likeness is real | Needs no teaching | Many events have no natural sound; realism wears and can annoy |
| Earcon | Blattner, Sumikawa & Greenberg 1989: an abstract musical motif built from rhythm, pitch, timbre and register | Only by exposure | Short, forms families and hierarchies, can carry a brand | Arbitrary until taught |

Comparisons generally find that auditory icons and speech are learned faster and recalled better than earcons, which need training (Dingler, Lindsay & Walker 2008; Garzonis et al. 2009; grade B: small samples and particular sound sets). Earcons are told apart mainly by timbre and rhythm, not by pitch alone (Brewster, Wright & Edwards 1993).

- **Use earcons whose contour is a metaphor.** Rising for done and opening, falling for closing and failure. Pitch already pairs with height and size for most people ([perception.md](perception.md), section 12), so these are half-learned on first hearing.
- **Use an auditory icon where a physical likeness exists** (a shutter, paper, a send), and never two kinds of sound for the same event.
- **Keep the set small:** six to eight sounds is the most a product can teach (estimate).

Published guidance: Apple's "Designing Sound" (WWDC 2017) and "Explore immersive sound design" (WWDC 2023, session 10271), which covers how spatial audio works, sound for interface and immersive apps, placing cues in space and varying repeated sounds. Material Design 2 also has a Sound chapter (unverified: it could not be read for this file, so none of it is quoted).

## 9. Anatomy of an interface sound, and a family of them

| Property | Target | Status | Reason |
| --- | --- | --- | --- |
| Duration | tick 10–30 ms · click 20–60 ms · confirm or error 100–250 ms · nothing over 500 ms | convention | Under about 100 ms a sound fuses with the action. Loudness is still building until 100–200 ms, so short sounds stay quiet |
| Onset | 1–5 ms ramp on clicks, 10–20 ms on tones | convention | A step from silence is a broadband pop, the most startling shape there is |
| Tail | exponential decay to silence, never a hard stop | convention | A cut waveform clicks |
| Pitch | body between about 400 Hz and 2 kHz; above that, only the first few ms of a click | convention | Small speakers give little below a few hundred hertz, and the ear is most sensitive at 2–5 kHz (ISO 226), where sustained energy turns harsh. A brief transient gives precision without fatigue |
| Level | 10–20 dB under the product's media or speech; the family matched by ear | estimate | Interface sound supports content and must never mask it |
| Repeats | vary pitch or level by 2–3% on anything heard in runs | Apple, WWDC 2023; the amount is an estimate | Identical repeats sound mechanical and grate |
| Voices | one interface sound at a time | estimate | Overlaps smear into noise |

A family shares one timbre (the same wave and envelope), one root pitch and simple ratios (octave 2:1, fifth 3:2, fourth 4:3). Contour carries the meaning, and length follows importance.

| Sound | From the root | Contour | Means |
| --- | --- | --- | --- |
| tick | three times the root, 12 ms | one falling blip | A value stepped |
| click | the fifth, gliding down fast, 25 ms, plus a 6 ms high partial | contact | Something seated |
| confirm | root, then the fifth above | rising pair | Done |
| dismiss | the fifth, then the root | falling pair | Closed, removed |
| error | two thirds of the root, then half: a fourth down, rounder wave | falling, lower | Not done |
| attention | the root, twice | repeated | Look here |

## 10. Platform rules for sound

| Platform | Rule | Mechanism |
| --- | --- | --- |
| Web | No sound before a gesture, and none by default | An `AudioContext` made before the person interacts starts `suspended` (browser autoplay policies). Create or `resume()` it inside the first pointer or key handler |
| Web on iOS | Expect the Ring/Silent switch to mute page audio (reported) | Nothing to do: it is the person's choice |
| iOS native | Interface sounds obey the switch and mix with the person's music | `AVAudioSession` category `.ambient`. `.soloAmbient`, the default, also obeys the switch but stops other audio. `.playback` ignores the switch and is for media |
| Android | No audio focus for interface sounds, so music is not ducked; obey the touch-sounds setting | `SoundPool` with `AudioAttributes` usage `USAGE_ASSISTANCE_SONIFICATION`; `View.playSoundEffect()` for standard clicks |
| Everywhere | A setting that turns sounds off, separate from haptics | People mute for different reasons than they stop vibration |

**Spatial audio.** With a headset or head-tracked earphones a sound has a place. Put the cue at the object that made it, since the ear locates sound to about a degree straight ahead; keep interface sounds close and dry; vary repeats (Apple, WWDC 2023). On the web a `PannerNode` with `panningModel: 'HRTF'` positions a source. Through a phone's speaker position carries nothing.

**Accessibility.** Never sound alone: over 1.5 billion people live with some hearing loss (WHO 2021), and everyone is sometimes muted. Every sound has a visible equivalent, meaningful recorded audio has captions or a transcript (WCAG 2.2, SC 1.2.1 and 1.2.2), and audio that plays by itself for more than three seconds needs a stop control (SC 1.4.2).

## 11. Building sounds: Web Audio recipes

Four sounds from one primitive, in the style of `assets/feedback.js`. Tested in Node against a mock `AudioContext` for scheduling and envelope order; the sound itself needs ears.

```js
const FLOOR = 0.0001; // exponential ramps cannot reach zero

/** A pitched blip: fast attack, exponential fall. glide < 1 drops the pitch as it decays. */
export function blip(ac, { frequency = 880, duration = 0.06, gain = 0.3, attack = 0.003, glide = 1, type = 'sine', delay = 0 } = {}, out = ac.destination) {
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, t);
  if (glide !== 1) osc.frequency.exponentialRampToValueAtTime(frequency * glide, t + duration);
  amp.gain.setValueAtTime(FLOOR, t);
  amp.gain.exponentialRampToValueAtTime(Math.max(FLOOR, gain), t + attack);
  amp.gain.exponentialRampToValueAtTime(FLOOR, t + duration);
  osc.connect(amp).connect(out);
  osc.start(t);
  osc.stop(t + duration + 0.02);
}

/** One family: a 660 Hz root, simple ratios, one envelope shape. */
export const SOUNDS = {
  tick: (ac, out) => blip(ac, { frequency: 1980, duration: 0.012, gain: 0.15, attack: 0.001, glide: 0.86 }, out),
  click: (ac, out) => {
    blip(ac, { frequency: 3300, duration: 0.006, gain: 0.12, attack: 0.001 }, out); // the contact
    blip(ac, { frequency: 990, duration: 0.025, attack: 0.001, glide: 0.6 }, out); // the body
  },
  confirm: (ac, out) => {
    blip(ac, { frequency: 660, duration: 0.09 }, out);
    blip(ac, { frequency: 990, duration: 0.14, delay: 0.07 }, out); // a fifth up: rising reads as done
  },
  error: (ac, out) => {
    blip(ac, { frequency: 440, duration: 0.09, type: 'triangle' }, out);
    blip(ac, { frequency: 330, duration: 0.16, type: 'triangle', delay: 0.1 }, out); // a fourth down
  },
};

/** Call inside the first gesture. Returns play(name), or null where there is no Web Audio. */
export function createSounds({ volume = 0.4 } = {}) {
  const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!AC) return null;
  const ac = new AC({ latencyHint: 'interactive' });
  const master = ac.createGain();
  master.gain.value = volume * 0.3; // headroom: interface sounds sit under media
  master.connect(ac.destination);
  return (name) => {
    if (ac.state === 'suspended') ac.resume().catch(() => {});
    SOUNDS[name]?.(ac, master);
  };
}
```

- **Schedule on the audio clock** (`ac.currentTime + delay`), never with `setTimeout`: the ear hears a 3 ms error in a two-note figure.
- **Ramp, do not set.** A gain that jumps is a click. Exponential ramps need a floor above zero.
- **One context for the page.** A context holds an audio thread and an output stream: share it, and `suspend()` it after a long idle.

## 12. Files, loudness and latency

- **Synthesis or samples.** Oscillators cost no bytes and suit ticks and simple tones. Record or design samples when the sound must have a material: wood, glass, paper.
- **Format.** For sounds this short use uncompressed WAV: 100 ms of 48 kHz 16-bit mono is 9.6 kB, it decodes at once, and it starts on its first sample. MP3 adds padding at the start, which delays a click (convention). AAC or Opus suit anything long.
- **Loudness.** Programme loudness is measured in LUFS (ITU-R BS.1770). Broadcast targets −23 LUFS with a true peak no higher than −1 dBTP (EBU R 128); music services normalise near −14, Apple Music near −16 (reported). No standard covers interface sounds, and integrated loudness is unreliable on sounds shorter than the meter's 400 ms window. Match the family by ear at one fixed gain, then set it 10–20 dB under content (estimate).
- **Latency.** `latencyHint: 'interactive'` asks for the smallest output buffer. Read `ac.baseLatency` and `ac.outputLatency` to see what was granted. Bluetooth output adds 100 ms or more (reported) that no code removes, so over Bluetooth the haptic and the pixels carry the timing.
- **Preload and pool.** Decode after the first gesture and before the first need. An `AudioBufferSourceNode` plays once and is cheap, so make one per play and keep only the decoded buffers.

```js
const buffers = new Map();
/** Fetch and decode once, ahead of need. */
export function preload(ac, url) {
  if (!buffers.has(url)) buffers.set(url, fetch(url).then((r) => r.arrayBuffer()).then((b) => ac.decodeAudioData(b)));
  return buffers.get(url);
}
/** One source node per play. `vary` detunes repeats so no two are identical. */
export function playBuffer(ac, buffer, { gain = 0.3, vary = 0.03, out = ac.destination } = {}) {
  const src = ac.createBufferSource();
  const amp = ac.createGain();
  src.buffer = buffer;
  src.playbackRate.value = 1 + (Math.random() * 2 - 1) * vary;
  amp.gain.value = gain;
  src.connect(amp).connect(out);
  src.start();
}
```

## 13. One event, one frame

A press is one event in the world, so it must be one event in the senses. The tolerances come from [perception.md](perception.md), section 11.

| Channel | Budget after contact (Kaaresoja 2016) | What delays it | Keep inside it by |
| --- | --- | --- | --- |
| Haptic | 5–50 ms | Engine wake-up; a slow actuator | `prepare()` on touch-down; named system effects |
| Sound | 20–70 ms | Output buffer, decoding, Bluetooth | One running context, decoded buffers; never rely on sound for timing |
| Pixels | 30–85 ms | Touch sampling and a frame or two of display pipeline | Change state in the input handler; never wait for the network |

- **One handler fires all three**, in one task, with no `await` between them. Played together the tolerances loosen a little (pixels to about 100 ms beside a haptic at 55 ms), but only if they were triggered together.
- **Fire on the event, not the request.** For an arrival, trigger when the animated value first reaches its target, not from a timer set to the animation's nominal length.
- **If they cannot coincide, keep the order touch, sound, pixels, inside 50 ms** (estimate). Sound that leads the picture is noticed at 45 ms; sound that trails is forgiven to 125 ms (ITU-R BT.1359-1).
- **Lock sound to haptic at the source** where the platform allows: one Core Haptics pattern holding both, or one Web Audio schedule beside one `vibrate` call.
- **Measure it.** Film a tap at 240 frames per second with sound. Count frames from contact to the first changed pixel (4.2 ms each) and find the click on the audio track.
- **Reduced motion removes travel, not the event.** The haptic and the sound stay.

**Sources.** Apple: WWDC 2019 session 810, WWDC 2021 session 10278, WWDC 2023 session 10271, SwiftUI `SensoryFeedback` documentation. Android: "Haptics APIs" guide and `HapticFeedbackConstants` reference. Web: caniuse (Vibration API), MDN browser-compat-data (`GamepadHapticActuator`, `AudioSession`), WebKit change log and Safari 18 release notes (switch). Research: Gaver 1986, *Human–Computer Interaction* 2; Blattner, Sumikawa & Greenberg 1989, *Human–Computer Interaction* 4; Brewster, Wright & Edwards 1993 (INTERCHI); Dingler, Lindsay & Walker 2008 (ICAD); Garzonis et al. 2009 (CHI); Kaaresoja 2016, PhD thesis, University of Glasgow; ITU-R BT.1359-1; ITU-R BS.1770; EBU R 128.

## 14. Checks

- [ ] Every haptic and sound maps to a row of the vocabulary in section 6; none is invented per screen
- [ ] Haptic, sound and state change for one event are issued from the same handler, with no `await` between them
- [ ] On a 240 fps recording, pixels change within 85 ms of contact and the sound is not heard before them
- [ ] Android code uses `HapticFeedbackConstants` first; any composition checks primitive support; no `createOneShot` for touch feedback
- [ ] `navigator.vibrate` and `vibrationActuator.playEffect` are feature-tested, and the page works identically without them
- [ ] No code scripts a hidden switch to produce a haptic on iOS
- [ ] Sound is off by default on the web and the `AudioContext` is created inside a gesture
- [ ] Each interface sound is under 300 ms, ramps in and decays out, and keeps its sustained energy below 2 kHz
- [ ] The family shares one timbre and root; success rises, dismissal and error fall
- [ ] Triggers closer than about 30 ms are dropped, for haptics and for sound
- [ ] Sounds and haptics each have a setting, and system settings (silent switch, touch feedback, reduced motion) are respected
- [ ] With sound and haptics off, every event is still visible; meaningful audio has a text equivalent
- [ ] The report names what could not be judged without a device: strength, sharpness, loudness, and feel against the visuals
