# Video

*Making product films, demos, changelog clips and animated explainers from code, with the same tokens and components as the product.*

[toolkit.md](toolkit.md), sections 6 and 7, lists the tools and their licences in one line each; this file is how to use them together, from script to embedded file. [imagery.md](imagery.md) covers still media and [immersion.md](immersion.md) the scroll scenes a film can play inside. [motion.md](motion.md) supplies the easing and timing, [accessibility.md](accessibility.md) the wider rules, and [screens/marketing.md](screens/marketing.md) where a film sits on a page. This file does not cover live streaming, long-form editing in a graphical editor, or colour grading of camera footage. Versions and licences below were checked on 3 December 2026 against the projects' own pages and package registries. Commands and APIs marked "from memory" were not checked this session.

**Goes further:** [media/motion-graphics](media/motion-graphics.md) (titles, captions and loudness) · [media/social](media/social.md) (short video for feeds).

## Contents

1. Choosing the tool by the job
2. Licence limits, before anything else
3. The pipeline
4. Script and storyboard
5. Recording the real interface
6. Cutting
7. Captions
8. Motion graphics from code
9. Explainers: Motion Canvas and Manim
10. Background removal and compositing
11. Export
12. Sound
13. Thumbnails and posters
14. Motion design for product films
15. Accessibility
16. Embedding on a page
17. Agent checklist: a demo from a repository
18. Honesty
19. Checks

## 1. Choosing the tool by the job

| The job | Reach for | Why |
| --- | --- | --- |
| A launch film that reuses the real interface markup and tokens | Hyperframes | HTML, CSS and a paused timeline; the product's own stylesheet drops in |
| Templated or data-driven video (many versions from one component) in a React codebase | Remotion | Props in, frames out; a React component is the unit |
| A diagram, code or concept explainer synchronised to a voice-over | Motion Canvas | Timeline in an editor, scenes as generator functions |
| Mathematics, algorithms, graphs | Manim (Community edition) | Built for it; poor at reproducing a real interface |
| A raw screen recording to be tightened | auto-editor, then FFmpeg | Removes silence and dead time; no authoring needed |
| Captions | Whisper, or WhisperX for word-level timing | Speech to text with timings |
| A cut-out subject over a background | rembg, then FFmpeg `overlay` | One mask per image |
| An agent turning a folder of footage into a cut | video-use | Reads transcripts and edits with FFmpeg |
| The final encode, trim, concat, loudness, poster | FFmpeg | Everything ends here |

Animation sources inside a composition: GSAP (timelines), Motion (React), Lottie (designer-made vector), Three.js and React Three Fiber (3D). Each must be seekable (section 8).

## 2. Licence limits, before anything else

State these to the person before choosing a tool for a company. A film is a deliverable; a licence problem found after publishing is expensive.

| Tool | Version checked | Licence | The limit that matters |
| --- | --- | --- | --- |
| **Remotion** | 4.0.548 (npm) | Source-available, not open source; the package says "see licence" | Free for individuals, non-profits, evaluation, and for-profit organisations with up to 3 employees; everyone else needs a company licence (the repository's LICENSE.md, read 3 December 2026). Company licences are billed on reported render usage (the licence page lists telemetry and automatic billing) |
| **GSAP** | 3.15.1 | Webflow's "Standard no charge" licence, not open source | Free for commercial use, plugins included. Prohibited: use inside a tool that lets people build visual animations without code and competes with Webflow's visual animation builder. The vendor says AI-generated GSAP code is not itself a prohibited use |
| **rembg** | not checked | Code MIT | Model weights carry their own licences. The default model (`bria-rmbg`, BRIA's RMBG-2.0) is under a BRIA licence that requires a paid agreement for commercial use, per the README (confirmed 3 December 2026). For commercial work pick a model whose licence allows it, and read it |
| **Hyperframes** | 0.10.10 (npm) | Apache-2.0 | Pre-1.0: expect changes to commands and attributes; pin the version. Needs Node 22.19 or later and FFmpeg |
| **Motion Canvas** | 3.17.2 (`@motion-canvas/core`) | MIT | None for the library |
| **Manim** | 0.22.1 (PyPI, Community edition) | MIT (PyPI licence expression) | `3b1b/manim` is a separate, differently maintained edition; commands differ |
| **video-use** | not versioned | MIT | Needs an ElevenLabs API key (`ELEVENLABS_API_KEY`; it transcribes with ElevenLabs Scribe and names no other provider), so audio is uploaded to a third party: check that the footage may be |
| **auto-editor, LosslessCut, Whisper** | not checked | Unlicense, GPL-2.0, MIT | auto-editor's binary releases may carry other licences; LosslessCut's GPL matters only if you ship it |
| **WhisperX** | not checked | BSD-2-Clause | Speaker labelling needs a Hugging Face token and acceptance of the diarisation model's agreement |
| **FFmpeg** | not checked | LGPL or GPL, by build | Builds with `libx264` are GPL: check before redistributing the binary |

## 3. The pipeline

Script, storyboard, recording, cutting, motion graphics, captions, sound, export, poster, embed, verify, in that order. Each step removes work from the next: a script cut by half before recording saves more than any tool. Work at the final resolution and frame rate from the start (section 5) so nothing is scaled later.

## 4. Script and storyboard

A 30 to 60 second product film has five beats (convention, not a measured optimum):

| Beat | Share | Content | Rule |
| --- | --- | --- | --- |
| Hook | 0 to 5 s | The outcome or the problem, in one image | Say what it is within the first few seconds; many people leave early (convention) |
| Problem | 5 to 12 s | The cost of the current way, concretely | One real situation, not a general complaint |
| The product doing the thing | 12 to 40 s | The real interface completing the job | The longest beat; show the whole task, not a tour |
| Proof | 40 to 50 s | A number with a unit and a source, or the real result | Nothing invented ([SKILL.md](../SKILL.md): nothing untrue) |
| Call to action | last 5 s | One action, one address | A film with two asks has none |

- **One idea per shot:** a shot that carries two should be two shots.
- **Write the voice-over first, to the second.** Read it aloud at a calm pace; about 150 words a minute is a normal speaking rate (convention), so a 45 s film is about 110 words. Fit the picture to the words, not the reverse.
- **Storyboard in plain text:** a table of shot, duration, what is on screen, what is said, what moves. It is the brief for the recording and the code.
- **Silent first.** Many people on social platforms watch with sound off (convention), so the film must work with captions alone and with sound alone.

## 5. Recording the real interface

- **Resolution and rate.** Capture at the delivery size: 1920 × 1080 at 30 fps for a product demo (convention); 60 fps only when smooth scrolling or a fast animation is the point. Capture the browser at a device pixel ratio of 2 and downscale in the encode: text is sharper (convention).
- **Drive it, do not perform it:** a script gives an identical take every time and can be re-run when the interface changes. With Playwright (from memory, unverified): `recordVideo` on the browser context writes a video; `page.keyboard.type(text, { delay: 60 })` types at a human rate; `page.clock` can fix the page's time. Use a fixed viewport and seeded data.
- **Cursor.** Browser recordings from automation usually omit the system cursor (reported). Draw one: an absolutely positioned element that moves along a path with an ease-out, with a click ripple on press. Move it in curves and pause before a click (convention).
- **Personal data.** Never record real customer data. Seed the demo with invented, plausible, labelled data, and look at every frame: names, emails, avatars, tokens in the URL, notification badges, browser bookmarks, the tab strip and the system clock.

## 6. Cutting

**auto-editor** removes silence. Its default edits by audio loudness with a threshold of 0.04 and keeps 0.2 s either side of what it keeps (per its README).

```bash
auto-editor demo.mp4                                  # default: cut silence, keep a 0.2 s margin
auto-editor demo.mp4 --edit audio:threshold=0.04 --margin 0.3s
auto-editor demo.mp4 --when-active cut --when-inactive nil   # preview: what would be removed
```

For a silent screen recording use `--edit "(or audio:0.03 motion:0.06)"`, which also keeps the parts where the picture moves (its README).

**FFmpeg** for the exact cut and the join:

```bash
# Accurate trim, re-encoded (the cut lands where you ask)
ffmpeg -ss 00:00:05 -to 00:00:12 -i in.mp4 -c:v libx264 -crf 18 -c:a aac out.mp4

# Fast trim, no re-encode (snaps to the nearest keyframe before 5 s; may start early)
ffmpeg -ss 00:00:05 -to 00:00:12 -i in.mp4 -c copy out.mp4

# Join clips that share codec, size and frame rate
printf "file 'a.mp4'\nfile 'b.mp4'\n" > list.txt
ffmpeg -f concat -safe 0 -i list.txt -c copy joined.mp4
```

The concat demuxer needs every file to have the same streams, codecs and time base, and `-safe 0` lifts its default refusal of absolute or otherwise unsafe paths (FFmpeg documentation). Stream copy cuts only at keyframes (the reason scrubbing stutters, [immersion.md](immersion.md), section 8), so a copy cut can start early (from memory). Re-encode when the exact frame matters. **LosslessCut** (GPL-2.0) does the copy cut on a timeline, shows keyframes and merges segments, for manual cuts.

## 7. Captions

Captions are a requirement and the way into the film for everyone watching silently (WCAG 2.2, SC 1.2.2, Level A). Read any automatic transcript: product names, acronyms and numbers are where it fails.

```bash
ffmpeg -i demo.mp4 -vn -ac 1 -ar 16000 demo.wav               # speech only, 16 kHz mono
whisper demo.wav --model turbo --language English --output_format srt
whisper demo.wav --model turbo --output_format vtt --word_timestamps True   # word timing: marked experimental in the CLI
pip install whisperx
whisperx demo.wav --model large-v2 --compute_type float16 --highlight_words True   # GPU; int8 on CPU
```

- **Whisper** (MIT) models run from `tiny` (39 M parameters) to `large` (1550 M); `turbo` (809 M) is an optimised `large-v3`, not trained for translation (its README). Segment timings can be off by seconds.
- **WhisperX** (BSD-2-Clause) adds wav2vec2 forced alignment for word-level timestamps, so captions can follow the words. A word with characters its alignment model lacks, such as a number with a full stop, gets no timing (its README).
- **Fix the text by hand,** then keep that file as the source for both the burned-in version and the sidecar. Convert with `ffmpeg -i demo.srt demo.vtt`.
- **Style (convention):** two lines at most, 42 characters a line, and a reading rate of up to 20 characters a second for adult programmes and 17 for children's (Netflix, English timed text style guide; this library aims at 17, estimate), white text on a solid or 60 to 80% dark plate, clear of the interface's own text, one weight.
- **Burned in** works where a platform ignores sidecars (social uploads) but cannot be turned off, resized or translated. **Sidecar** (WebVTT on the page's own `<video>`, SRT as the source) adapts. Ship the sidecar where the platform takes one, and the burned-in version as the fallback.

## 8. Motion graphics from code

**The rule for both tools: every frame is a pure function of the frame number.** The renderer steps through frames, rendering each in turn, possibly out of order and in parallel. An animation driven by the clock (a CSS transition, `setTimeout`, `Date.now()`, a free-running `requestAnimationFrame`) does not follow the frame number, so the output flickers or does not match the preview. Make everything seekable: a paused timeline the renderer can set to a time, or a value derived from the frame.

### Hyperframes

HTML, CSS and JavaScript rendered to MP4 by headless Chrome and FFmpeg. Its README lists determinism as a goal: same input, same frames, same output. Commands (from its README): `npx hyperframes init my-video`, then `npx hyperframes preview`, then `npx hyperframes render`. This is the README's own example, with the product's token sheet linked in:

```html
<link rel="stylesheet" href="tokens.css">  <!-- the product's own --sn-* tokens: untested -->
<div id="stage" data-composition-id="launch" data-start="0" data-width="1920" data-height="1080">
  <h1 id="title" class="clip" data-start="1" data-duration="4" data-track-index="1"
      style="color: var(--sn-label); font: 600 96px/1.05 var(--sn-font-display)">Launch day</h1>
  <audio data-start="0" data-duration="6" data-track-index="2" data-volume="0.5" src="music.wav"></audio>
  <script src="https://cdn.jsdelivr.net/npm/gsap@3/dist/gsap.min.js"></script>
  <script>
    const tl = gsap.timeline({ paused: true });
    tl.from("#title", { opacity: 0, y: 40, duration: 0.8 }, 1);
    window.__timelines = window.__timelines || {};
    window.__timelines.launch = tl;          // registered under the composition id so the renderer can seek it
  </script>
</div>
```

- Clips carry `data-start`, `data-duration` (seconds) and `data-track-index` (the layer). Media is `muted playsinline`. Other animation sources (Lottie, Three.js, WAAPI, Anime.js) go through adapters, per the README. Pin the GSAP version.
- Copy the real component markup into the stage and link the real stylesheet, so the film cannot drift from the product.

### Remotion

React components rendered to video. Verified from its documentation: a composition is a component plus metadata, registered in `Root.tsx`; the first frame is 0; the render command is `npx remotion render <entry> <composition-id> <output>`, defaulting to H.264, with `--codec`, `--crf`, `--props` and `--concurrency` flags.

```tsx
// src/Root.tsx (from the documentation)
import {Composition} from 'remotion';
import {Launch} from './Launch';
export const RemotionRoot: React.FC = () => (
  <Composition id="Launch" durationInFrames={150} fps={30} width={1920} height={1080} component={Launch} />
);
```

```tsx
// src/Launch.tsx: untested. The spring() and interpolate() arguments match the API reference (3 December 2026).
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import './tokens.css';   // the product's tokens; bundler support for CSS imports from memory
export const Launch: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const rise = spring({frame: frame - 30, fps, config: {damping: 200}});            // heavily damped, so no bounce; starts at frame 30
  const opacity = interpolate(frame, [30, 48], [0, 1], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: 'var(--sn-bg)', color: 'var(--sn-label)', justifyContent: 'center', alignItems: 'center'}}>
      <h1 style={{opacity, transform: `translateY(${(1 - rise) * 24}px)`, font: '600 96px/1.05 var(--sn-font-display)'}}>Launch day</h1>
    </AbsoluteFill>
  );
};
```

Render: `npx remotion render src/index.ts Launch out/launch.mp4`. Do not use CSS transitions, CSS animations or timers for anything on screen in a composition: the documentation's rule, from memory, is that they are not frame-accurate (unverified this session). `spring()` takes `frame`, `fps` and a `config` whose `damping` defaults to 10; the documentation says to raise `damping` to remove the default bounce, and 200 is a common value (convention).

**Tokens in video.** Use the product's custom properties, not copied hex values, so a rebrand re-renders the film. Body text in a 1080p frame must read on a phone: 40 px or more, headlines 80 to 120 px (convention). The 4.5:1 contrast rule holds ([accessibility.md](accessibility.md)).

## 9. Explainers: Motion Canvas and Manim

**Motion Canvas** (MIT, `@motion-canvas/core` 3.17.2). Create and run (from its quickstart): `npm init @motion-canvas@latest`, `npm install`, `npm run serve`; the editor opens at `localhost:9000`, scenes live in `src/scenes/`, and `src/project.ts` lists them. Rendering is done from the editor. A scene, as the quickstart prints it:

```tsx
import { makeScene2D } from '@motion-canvas/2d/lib/scenes';
import { Circle } from '@motion-canvas/2d/lib/components';
import { createRef } from '@motion-canvas/core/lib/utils';
import { all } from '@motion-canvas/core/lib/flow';

export default makeScene2D(function* (view) {
  const dot = createRef<Circle>();
  view.add(<Circle ref={dot} x={-300} width={240} height={240} fill="#e13238" />);
  yield* all(dot().position.x(300, 1).to(-300, 1), dot().fill('#e6a700', 1).to('#e13238', 1));
});
```

Those imports are from the quickstart page; a version-3 template may generate a different form, so copy the imports from its own example scene. `all()` plays several animations together.

**Manim** (Community edition, 0.22.1). The documentation recommends installing with `uv`; run commands with `uv run` if the environment is not activated. A scene and the command, from its quickstart:

```python
from manim import *

class MinimalScene(Scene):
    def construct(self):
        circle = Circle()
        circle.set_fill(PINK, opacity=0.5)
        self.play(Create(circle))
        self.play(FadeIn(Square()))
```

```bash
manim -pql main.py MinimalScene     # -p plays the file afterwards; -ql is low quality, fast (from the docs)
```

Set colours and fonts from the product's tokens. Use either for a diagram with a voice-over, not for a tour of the interface. Higher-quality Manim flags: see its output settings page (not checked).

## 10. Background removal and compositing

```bash
pip install "rembg[cpu,cli]"             # Python 3.11 to 3.13 per its README; [gpu] for NVIDIA
rembg i product.png product-cut.png      # one file; rembg p shots/ cut/ for a folder
rembg i -m isnet-general-use product.png product-cut.png   # choose the model with -m
```

The default model needs a paid agreement for commercial use (section 2): choose and check the model explicitly. A cut-out is a mask estimate: check edges at 200% for halos and lost fine detail (hair, glass, cables). Composite with FFmpeg's `overlay`, which keeps the PNG's alpha (the filter expression is from memory, untested):

```bash
ffmpeg -i bg.mp4 -i product-cut.png -filter_complex   "[0:v][1:v]overlay=x=(W-w)/2:y=H-h-80:enable='between(t,2,6)'" -c:a copy out.mp4
```

A moving subject with alpha exports as VP9 in WebM (`-c:v libvpx-vp9 -pix_fmt yuva420p`) or ProRes 4444 (`-c:v prores_ks -profile:v 4444 -pix_fmt yuva444p10le`). Both encoders list those alpha pixel formats, and `prores_ks` names a `4444` profile, in FFmpeg's source (untested here). Alpha video support differs by browser: give the page a still fallback.

## 11. Export

```bash
ffmpeg -i master.mov -c:v libx264 -preset slow -crf 20 -pix_fmt yuv420p \
  -movflags +faststart -c:a aac -b:a 160k out.mp4
```

- `-crf 20`: constant quality. The x264 scale is 0 to 51, lower is better, the default is 23 and 18 to 28 is a sensible range; about 6 steps halves or doubles the file size (Robitza, CRF guide 2017). Use 18 for text-heavy screen capture, where compression shows around letters (estimate).
- `-pix_fmt yuv420p`: many players and phones fail on other pixel formats. `-movflags +faststart`: a second pass that puts the index (the moov atom) at the start of the file (FFmpeg's own option text), so playback begins before the download ends. `-preset slow`: slower, smaller. The `yuv420p` and preset notes are from memory.

- **Size:** do not upscale; serve a file near the size it is shown at ([performance.md](performance.md), section 6).
- **Web:** a WebM (VP9 or AV1) beside the MP4 is smaller for the same quality where it plays (from memory); the MP4 is the fallback.

## 12. Sound

- **Music needs a licence you can show.** Use music you made, commissioned, or licensed in writing for this use, and keep the receipt. A track "found online", a trending sound and a library track licensed for personal use only are not cleared. AI-generated music has its own terms: read them.
- **Loudness.** Measure integrated loudness in LUFS, not peak level. The broadcast reference (EBU R 128) is -23 LUFS, within 0.5 LU, with a true peak at or below -1 dBTP. The web's usual target is louder, around -16 to -14 LUFS (convention): Spotify, YouTube, Tidal and Amazon Music normalise to about -14 and Apple Music to -16 (reported; platforms differ and re-normalise). FFmpeg's `loudnorm` filter does it (`-af loudnorm=I=-16:TP=-1.5:LRA=11`, untested; `I`, `TP` and `LRA` are its documented options, with defaults of -24, -2 and 7). Its documentation describes a single-pass mode and a double-pass mode for files, in which the first pass's `measured_*` values are fed back for a linear, more exact result.

- **Ducking.** Music sits under speech: lower it about 15 to 20 dB while someone talks (convention). Set the bed's level once with `volume=-18dB`, or let a sidechain compressor do it (`sidechaincompress` in FFmpeg, from memory).

## 13. Thumbnails and posters

- **The poster is a frame with a meaning,** not frame 0 and not the logo: the product mid-task or the result. It is what most people see, and what a failed player leaves behind. Extract one with `ffmpeg -ss 00:00:07 -i out.mp4 -frames:v 1 -q:v 2 poster.jpg`, or render a still from the composition.
- **Text on a thumbnail is large and short** (about three words), readable at 160 px wide, with no interface detail that disappears at that size.

## 14. Motion design for product films

Convention throughout, not measurement.

- **Ease-out for entrances, ease-in-out for moves between two on-screen positions, never ease-in alone** ([motion.md](motion.md), section 4). A film is watched, not touched, so a longer, softer curve than an interface's is fine: 400 to 800 ms for a main element.
- **Overlap, do not queue:** start the next move before the last ends (about 20 to 30% overlap). One lead at a time.
- **Camera moves across an interface:** zoom and pan to the part that matters, hold, then ease out: a move of 400 to 1000 ms, a hold of at least 1.5 s, and 1.5 to 2 s on the finished result. Scale the frame from a focus point; avoid rotation. Slow moves read as calm, fast whips as noise.
- **How long text stays on screen:** at least the time to read it twice, which is about 0.3 s a word plus one second (convention; adult reading speed is roughly 200 to 250 words per minute). A title of four words stays for about 2.5 s; a sentence of ten words, 4 s.
- **Match the product's motion,** with its tokens: a film that moves differently from the product teaches a false expectation.

## 15. Accessibility

- **Captions** for all speech and meaningful sound (WCAG 2.2, SC 1.2.2, Level A), from a corrected transcript (section 7).
- **A text alternative or audio description:** for video with information shown only on screen, provide an audio description or a full text alternative (SC 1.2.3, Level A, either route) and, at Level AA, an audio description track (SC 1.2.5). Cheapest route: narrate the on-screen actions in the voice-over, and put a transcript on the page.
- **Flashing:** nothing flashes more than three times in any second (SC 2.3.1, Level A). Avoid strobing cuts between bright and dark frames.
- **No sound on load; no autoplay under `prefers-reduced-motion: reduce`; a pause control** for anything that moves on its own for more than 5 seconds (SC 2.2.2) and a way to stop audio that plays more than 3 seconds (SC 1.4.2).

## 16. Embedding on a page

```html
<video controls preload="metadata" playsinline poster="/media/demo.jpg" width="1920" height="1080">
  <source src="/media/demo.webm" type="video/webm">
  <source src="/media/demo.mp4" type="video/mp4">
  <track kind="captions" src="/media/demo.en.vtt" srclang="en" label="English" default>
  <a href="/media/demo.mp4">Download the film</a>
</video>
```

- **`controls`, `preload="metadata"`, `width` and `height`** for a film people choose to play: the page fetches the poster and the length, not the film, and reserves its space. `preload="none"` far below the fold. No `autoplay` with sound: browsers block it and people dislike it.
- **Lazy loading:** the `loading` attribute is for images and iframes, not `<video>` (from memory); use `preload="none"` with a poster, or start loading from an `IntersectionObserver`.
- **A silent decorative loop** (`muted loop playsinline autoplay`, no controls) is allowed only if it is short, small, off-screen paused, has a pause control (SC 2.2.2) and does not play under reduced motion (check `matchMedia('(prefers-reduced-motion: reduce)')` before calling `play()`, and pause from an `IntersectionObserver`).

- **Scrolling a film's frames** and sticky scenes: [immersion.md](immersion.md). **Stills and the poster treatment:** [imagery.md](imagery.md).

## 17. Agent checklist: a demo from a repository

1. **Read** the README, the routes and the tokens (`--sn-*`). Write the one-sentence frame: who, which task, how long.
2. **Write the script and storyboard** (section 4) and show it before building.
3. **Seed labelled, invented demo data** in a fixture; start the app on a local port.
4. **Compose or record** at 1920 × 1080, 30 fps: real components in Hyperframes or Remotion (preferred), or a scripted browser session (section 5), with the product's tokens and motion values.
5. **Cut, caption, add cleared sound** (sections 6, 7, 12); correct the transcript by hand.
6. **Export** the master, web MP4 and WebM, the VTT and a poster (sections 11 and 13), and **embed** as in section 16.
7. **Test** with sound off, reduced motion on and at phone width.
8. **Report** what you could not judge without playing it (pace, feel), and which licences apply (section 2).

## 18. Honesty

- **The real product, doing the real thing:** no interface it cannot produce, no feature that does not ship, no result it did not return.
- **Real speed, or labelled.** If a wait was cut or a process sped up, show a visible "sped up" label, or a clock that shows the true time. A film that shows an instant result for a slow task teaches a false expectation and the first customer to try it will notice.
- **Real data, or labelled invented data.** Never present invented figures, reviews or logos as real; say what was left out where it would change a decision (a plan limit, a required integration).

**Sources.** Apache-2.0 Hyperframes README (heygen-com) · auto-editor README (WyattBlue) · LosslessCut README (mifi) · Manim Community documentation (quickstart) · Motion Canvas documentation (quickstart) · npm and PyPI registries for versions · rembg README (danielgatis) · Remotion documentation (fundamentals, CLI render, licence) · Robitza, "CRF Guide" (2017) · video-use README (browser-use) · Webflow, GSAP Standard no-charge licence · Whisper README (OpenAI) · WhisperX README (m-bain) · W3C, WCAG 2.2.

## 19. Checks

- [ ] The tool was chosen from the job in section 1, and its licence limit was stated to the person before work began
- [ ] The script has the five beats and one idea per shot; a voice-over fits its picture to the second
- [ ] The recording is 1920 × 1080 or the delivery size, with a fixed viewport, seeded and labelled demo data, and no personal data in any frame
- [ ] Every animation in a composition is a function of the frame or a paused, seekable timeline; none uses the clock, a CSS transition or a timer
- [ ] Captions come from a corrected transcript, run at about 17 characters a second or slower, and exist as WebVTT as well as burned in where the platform allows
- [ ] Text stays on screen long enough to be read twice, and the result is held for at least 1.5 s
- [ ] The export is H.264 `yuv420p` with `+faststart`; loudness is measured in LUFS and the music is cleared
- [ ] Nothing flashes more than three times a second; autoplay is muted, paused off-screen, paused under reduced motion and has a pause control
- [ ] The `<video>` has `poster`, `width` and `height`, `preload` set deliberately, a caption track and a download link
- [ ] Sped-up sections are labelled, nothing shown is a feature the product lacks, and the report lists what was not watched in real time and which licences apply
