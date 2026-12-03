# Motion graphics

*Specs and decisions for title cards, lower thirds, kinetic type, logo animation, explainers, transitions, captions, loudness and safe areas, with timings in frames and the export settings for GIF, Lottie and video.*

[../video.md](../video.md) is the production pipeline: tools, recording, cutting, caption tooling, FFmpeg export, embedding and the five-beat product film; this file is the craft of the graphics that move inside the frame, and the delivery numbers broadcasters and platforms publish. Interface motion, springs and the easing tokens are in [../motion.md](../motion.md); vertical-video specs per platform in [social.md](social.md); paid video placements in [advertising-email.md](advertising-email.md); motion in decks in [presentations.md](presentations.md); the motion chapter of a brand book in [brand-guidelines.md](brand-guidelines.md). Drawn assets come from [illustration.md](illustration.md) and footage from [photography.md](photography.md). Not covered: 3D, VFX compositing, and live broadcast playout.

## Contents

1. Timing in frames
2. Title cards and lower thirds
3. Kinetic typography
4. Logo animation
5. Explainer structure
6. Cuts and transitions with meaning
7. Easing for graphics
8. GIF, Lottie and video export
9. Subtitles and captions
10. Loudness by platform
11. Safe areas: broadcast and social
12. Accessibility, and sources
13. Checks

## 1. Timing in frames

Motion tools count frames, not milliseconds. Pick the frame rate from the delivery, keep it for the whole edit, and convert every duration.

| Frame rate | One frame | 100 ms | 250 ms | 1 s | Use |
| --- | --- | --- | --- | --- | --- |
| 24 fps | 41.7 ms | 2.4 frames | 6 frames | 24 | Film and filmic brand pieces |
| 25 fps | 40 ms | 2.5 | 6.25 | 25 | Broadcast in 50 Hz regions (Europe and many others) |
| 30 fps (29.97) | 33.3 ms | 3 | 7.5 | 30 | Broadcast in NTSC regions, screen recordings, most social |
| 60 fps | 16.7 ms | 6 | 15 | 60 | Fast interface motion, games, scrolling demos |

- **Never mix rates in one edit:** footage at 25 in a 30 timeline judders (practice). YouTube accepts 24, 25, 30, 48, 50 and 60 fps and asks for the source rate (YouTube Help 1722171).
- **Hold before you move.** A graphic needs a settled frame to be read: animate in, hold, animate out, and give the hold most of the time.

How long text stays on screen (convention, matching [../video.md](../video.md), section 14): long enough to read twice, about 0.3 s a word plus 1 s.

```js
// Frames a text needs on screen: about 0.3 s a word plus 1 s, at the edit's frame rate.
export const holdFrames = (words, fps) => Math.round((words * 0.3 + 1) * fps);
holdFrames(4, 25);  // 55 frames (2.2 s): a four-word title
holdFrames(10, 30); // 120 frames (4 s): a ten-word line
```

## 2. Title cards and lower thirds

| Element | Spec (convention unless sourced) | Why |
| --- | --- | --- |
| Title card | One line of up to about 7 words, set large; on screen for `holdFrames`; inside title-safe (section 11) | One idea per card; read twice |
| Chapter card | Number plus a short title; same position and animation every time | Repetition makes the structure readable |
| Lower third (16:9) | Name on line 1, role on line 2, left-aligned, bottom-left inside title-safe; 4 to 6 s on screen | Long enough to read twice; out before it competes with the speaker |
| Lower third (9:16) | Above the platform's bottom zone, which is about 35% of the height on Reels and Stories (Meta Ads Guide) | Platform captions and buttons cover the usual broadcast position |
| End card | One action, one address, held 3 s or more; YouTube end screens run in the last 5 to 20 s of a video of 25 s or longer (YouTube Help 6388789) | A film with two asks has none ([../video.md](../video.md), section 4) |
| Type size | Lower-third name cap height at least about 3.5% of frame height (about 38 px at 1080 p); captions and titles never thinner than a regular weight (estimate) | Survives phone screens and compression |

- **Contrast against every frame behind it:** a plate, a scrim or a shadow, checked at the brightest frame. Compression smears thin type over moving footage, so heavier weights and a plate beat thin type over picture.
- **Animate in from where it lives:** a lower third slides from its own edge or wipes along its baseline, 8 to 12 frames at 25 to 30 fps (estimate), then holds still. Moving while it must be read halves the reading time.
- **Build as a template** with editable text fields, the brand's type and colour tokens, and fixed in, hold and out points, so every editor makes the same card.
- **Names and roles from the person,** spelled as they spell them, and checked before export.

## 3. Kinetic typography

Kinetic type is reading with time added. The rules of reading still win.

- **Words appear in reading order** and in phrases, not letter by letter: phrases are how people read.
- **One motion idea per sequence** (a push, a reveal, a scale): a different trick per word reads as a demo reel.
- **Sync to speech or beat,** landing the key word on the stressed syllable or the downbeat; drift of 2 frames or more is visible (estimate).
- **Hold each phrase for `holdFrames`** of its words; total on-screen time sets the pace, not the music.
- **Weight and size carry emphasis,** colour only once per sequence, from the brand palette.
- **Lineage, briefly:** Saul Bass's titles (*The Man with the Golden Arm*, 1955; *Vertigo*, 1958) made the title sequence a graphic idea, and Kyle Cooper's *Se7en* titles (1995) made type itself the performer. Borrow the principle (one graphic idea that states the film's theme), never the look.

## 4. Logo animation

A logo animation is a brand asset: specify it like the logo itself.

| Version | Length (estimate) | Use |
| --- | --- | --- |
| Full sting | 2 to 4 s, with sound if the brand has a sonic logo | Film openings and closings |
| Short | 0.5 to 1 s | Social openers, transitions, end cards |
| Still | The static logo | Reduced motion, thumbnails, any place that cannot play motion |

- **Build from the logo's own construction:** its strokes draw on, its parts assemble, its counter opens. Motion invented separately from the mark reads as an effect laid over it ([../identity.md](../identity.md)).
- **End on the exact approved logo,** at the exact clear space, held at least 1 s (estimate). The last frame is the one people remember and screenshot.
- **One entrance, documented:** origin, duration in frames at each rate, easing curve, and sound sync point, recorded in the brand guidelines ([brand-guidelines.md](brand-guidelines.md)).
- **Never delay a product's start to play a logo.** People came for the product; a launch animation is wait time.
- **Deliver:** master with alpha (ProRes 4444 or PNG sequence), H.264 on brand colour, Lottie for interfaces (section 8), and the still.

## 5. Explainer structure

[../video.md](../video.md), section 4, gives the five beats of a 30 to 60 s product film. An explainer teaches an idea rather than showing a product, so it adds a model beat. Durations for a 90 s piece (estimate):

| Beat | Time | Content | Graphic rule |
| --- | --- | --- | --- |
| Hook | 0 to 5 s | The question or the surprising outcome | One image, no logo yet |
| Problem | 5 to 20 s | One concrete situation | Characters or objects from the illustration system |
| Model | 20 to 55 s | How it works, built step by step | Build the diagram on screen in reading order; each step stays visible while the next arrives |
| Proof | 55 to 75 s | A sourced number or a real result | Number large, unit and source on screen |
| Action | 75 to 90 s | One next step | End card (section 2) |

- **Voice-over first,** at about 150 words a minute (convention): 90 s is about 225 words. Animate to the words.
- **Show one thing at a time** and remove what is no longer being talked about: what stays on screen competes with what is being said.
- **Diagrams follow [../dataviz.md](../dataviz.md)** when they carry numbers: a bar that grows must grow to its true value.

## 6. Cuts and transitions with meaning

Every transition says how two shots relate. Choose it for what it says.

| Transition | Says | Use |
| --- | --- | --- |
| Cut | Same time, new view; the default | Almost always |
| Match cut (shape, motion or colour carries across) | These two things are alike or connected | Joining scenes, a product becoming its result |
| Push or slide | We are moving through a space or a sequence | Steps in order; direction matches reading direction and the interface's own navigation |
| Zoom into an element | Going deeper into this | From overview to detail |
| Dissolve | Time has passed, or a soft change of place | Sparingly; long dissolves read as dated |
| Morph (shared element) | This is the same object in a new state | State changes of one thing ([../motion.md](../motion.md), section 7) |

- **Keep screen direction.** If the product moves left to right, it keeps doing so across cuts; reversing it reads as going back. The film-editing name is the 180-degree rule (continuity editing practice).
- **Order changes meaning.** Viewers read a neutral face as sad or happy depending on the shot before it (the Kuleshov effect, about 1918 to 1921). Grade **B**: the original footage is lost, a 1992 replication failed (Prince and Hensley), and later studies found a weaker effect (Mobbs et al. 2006; Barratt et al. 2016, 36 participants). Use it as a warning: the shot before a feature shapes what the feature seems to do, so do not imply a result the product does not deliver.
- **Cut for emotion first.** Walter Murch ranks what a cut must serve: emotion, story, rhythm, eye-trace, the two-dimensional plane, three-dimensional space, weighting them 51, 23, 10, 7, 5 and 4% (Murch, *In the Blink of an Eye*, 1995; from the book, not re-read this session). Grade **C**: an editor's maxim. When a cut keeps continuity but loses the feeling, lose the continuity.
- **Eye-trace:** place the next shot's point of interest where the eye already is at the cut, so the viewer does not hunt.

## 7. Easing for graphics

Use the library's curves ([../motion.md](../motion.md), section 4): `--sn-ease-out` for entrances, `--sn-ease-in-out` for moves between two on-screen positions, never ease-in alone for something arriving. Film-specific adjustments (convention):

- **Longer than interface motion:** 400 to 800 ms for a main element ([../video.md](../video.md), section 14), because the viewer is watching, not waiting.
- **Overlap by 20 to 30%:** start the next element before the last settles.
- **Exits are faster than entrances** (about 70% of the duration) and may use ease-in, because the eye has already left.
- **Linear only for time:** progress bars, counters, a camera drift that should feel constant.
- **Bake springs to keyframes** where the tool lacks them: `node scripts/spring.mjs --duration 0.5 --bounce 0` prints the curve; sample it per frame at the edit's rate.
- **Motion blur** on fast moves (a 180-degree shutter equivalent, half a frame) makes 24 and 30 fps motion read smooth; without it, fast graphics strobe.

## 8. GIF, Lottie and video export

| Need | Format | Why |
| --- | --- | --- |
| Looping clip on a web page | Muted MP4 (H.264), plus WebM if useful | Far smaller than GIF; `muted loop playsinline` ([../video.md](../video.md), section 16) |
| Platform or email that only takes GIF | GIF | 256 colours per frame, large files; keep it short and small |
| Interface animation, icons, illustrations | Lottie (JSON) or dotLottie | Vector, scalable, themable, tiny |
| Film with transparency for editors | ProRes 4444 or PNG sequence | Keeps alpha and quality |
| Delivery to platforms | H.264 High, 4:2:0, progressive, closed GOP, AAC 48 kHz, index at the front | Common to YouTube, X, Meta and Threads specs (YouTube Help 1722171; X developer docs; Meta Ads Guide) |

**GIF.** Limits as published: X takes animated GIFs up to 15 MB on the web, best at 1280 × 1080 or smaller and 350 frames or fewer (X developer docs); Google Ads takes uploaded GIFs up to 150 KB that run slower than 5 fps and stop animating by 30 s (Google Ads Help 1722096). Make one with a generated palette (tested with FFmpeg 9.0):

```bash
ffmpeg -i clip.mp4 -vf "fps=12,scale=600:-1:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse" -loop 0 clip.gif
```

**Lottie.** An open JSON format for vector animation; the Lottie Animation Community, hosted by the Linux Foundation, published specification 1.0 on 17 September 2024 and 1.0.1 on 15 April 2025. Version 1.0 leaves out features that players do not support widely. dotLottie (`.lottie`) is a separate container from LottieFiles that bundles animations and assets in one file (Lottie Animation Community).

- **Author inside the spec:** shapes, transforms, trim paths and masks; avoid effects, expressions and embedded raster images unless every target player was tested with them.
- **Test in the shipping player** (web, iOS, Android) at 1× and 3×, because renderers differ.
- **Honour reduced motion** by showing a meaningful final frame instead of playing:

```js
/* untested */
import lottie from 'lottie-web';
const anim = lottie.loadAnimation({ container: el, renderer: 'svg', loop: false, autoplay: false, path: '/motion/success.json' });
anim.addEventListener('DOMLoaded', () => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) anim.goToAndStop(anim.totalFrames - 1, true);
  else anim.play();
});
```

**Video.** Export settings and FFmpeg commands: [../video.md](../video.md), section 11.

## 9. Subtitles and captions

Tooling, file formats and the Netflix figures (42 characters a line, up to 20 characters a second for adults, 17 for children) are in [../video.md](../video.md), section 7. Published guidance compared:

| Rule | BBC (reported via secondary sources) | DCMP Captioning Key (read December 2026) |
| --- | --- | --- |
| Reading rate | 160 to 180 words a minute; slower for young audiences | Educational media: 130 (lower level), 140 (middle), 160 (upper) words a minute, counting speaker IDs and sound descriptions |
| Line length | At most 68% of the picture width in 16:9 (90% in 4:3) | Not stated as a number on the pages read |
| Lines | Two; three only where no important picture is covered | Two preferred; three or four occasionally |
| Duration | About 0.3 s a word | At least 40 frames (1 s 10 frames), at most 6 s; may start or end up to 15 frames from the audio |
| Placement | Centred for prerecorded | Bottom two lines; moved to the top when they would cover names, faces, mouths or essential text |
| Look | Not read | White, medium-weight sans serif with a drop or rim shadow, translucent box; mixed case, capitals only for shouting |

- **Break at phrase boundaries,** never between a name and title, an article and noun, or a verb and its auxiliary (DCMP).
- **Identify speakers and meaningful sound** (`[door slams]`, `[music stops]`), because the caption is the soundtrack for someone who cannot hear it (DCMP).
- **On vertical video, place captions above the platform's bottom zone** (section 11) and away from on-screen titles; most platforms' own captions sit there too ([social.md](social.md)).
- **Do not re-time captions to shot changes by more than the borrow allowance;** a caption that spans a cut is fine if it fits the speech.

## 10. Loudness by platform

Measure integrated loudness (LUFS or LKFS, the same scale under ITU-R BS.1770) and true peak; normalise the final mix, not the stems. Measure with FFmpeg (tested with FFmpeg 9.0):

```bash
ffmpeg -i final.mov -af ebur128=peak=true -f null -                 # prints Integrated (LUFS) and True peak
ffmpeg -i final.mov -af loudnorm=I=-14:TP=-1:LRA=11 -ar 48000 -c:v copy out.mov   # one pass; loudnorm resamples, so set 48 kHz
```

| Destination | Target | True peak | Source and status |
| --- | --- | --- | --- |
| European broadcast | -23 LUFS, ±0.5 LU (±1 LU for live) | -1 dBTP | EBU R 128 (2014 text, read) |
| US broadcast | -24 LKFS, ±2 | -2 dBTP | ATSC A/85, referenced by the CALM Act (reported via secondary sources) |
| Netflix | -27 LKFS dialogue-gated, ±2 LU | -2 dBTP | Netflix sound mix specifications (reported; read the current version before delivery) |
| Spotify | Plays at -14 LUFS by default (-11 loud, -19 quiet); master at -14 | Below -1 dBTP, below -2 if louder than -14 | Spotify for Artists (read) |
| Apple Podcasts | -16 LKFS ±1 dB | -1 dBFS | Apple Podcasts for Creators 893 (read by this library's research, December 2026) |
| YouTube | Normalises playback; about -14 LUFS is widely reported | -1 dBTP (practice) | No figure published by YouTube (reported) |
| Social feeds (Meta, TikTok, X) | No published target: master speech at -14 to -16 LUFS | -1 dBTP | Practice |

- **Mix for phone speakers and for silence:** speech clear on a small speaker, and the message complete with sound off (captions, titles).
- **Do not master louder than the target:** platforms turn loud files down, and the limiting that made them loud stays.

## 11. Safe areas: broadcast and social

| Frame | Safe area | In pixels | Source |
| --- | --- | --- | --- |
| 16:9 broadcast, action-safe | 93% of width and height, centred | 1786 × 1004 inside 1920 × 1080 (inset about 67 px and 38 px) | SMPTE ST 2046-1 (via Netflix help and search, reported) |
| 16:9 broadcast, title-safe | 90% of width and height, centred | 1728 × 972 (inset 96 px and 54 px) | SMPTE ST 2046-1 (reported) |
| Instagram Reels and Stories (ads) | Keep text and logos out of the top 14%, bottom 35%, and 6% each side | In 1080 × 1920: top 269 px, bottom 672 px, sides 65 px | Meta Ads Guide (read by this library's research, December 2026) |
| Pinterest idea ads | Clear of top 270 px, left 65 px, right 195 px, bottom 440 px in 1080 × 1920 | as stated | Pinterest product specs (same) |
| TikTok, YouTube Shorts, Snapchat | Use the platform's own template; the zone changes with caption length and add-ons | From the template | [social.md](social.md) |

- **Design to the strictest frame you deliver,** then check every export against each platform's overlay.
- **Online-only 16:9 still benefits from title-safe:** players overlay controls, and some televisions overscan (practice).

## 12. Accessibility, and sources

- **Flashing.** Nothing may flash more than three times in any one-second period unless it stays below the general flash and red flash thresholds (WCAG 2.2, SC 2.3.1, Level A). A flash is a pair of opposing luminance changes; the general threshold counts flashes that together cover more than about a quarter of any 10-degree area of the visual field (W3C definition). Strobe cuts, flickering type and fast black-and-white alternation are the usual failures; any saturated red flash is worse. Broadcasters check with dedicated analysers (practice); check any piece with rapid cuts frame by frame.
- **Moving content.** Anything that moves automatically for more than 5 seconds alongside other content needs a way to pause, stop or hide it (SC 2.2.2, Level A). Audio that plays automatically for more than 3 seconds needs a way to stop it (SC 1.4.2).
- **Reduced motion.** In interfaces, honour `prefers-reduced-motion: reduce`: show the still or final frame of a Lottie or logo animation, replace travel with a fade, and do not autoplay ([../motion.md](../motion.md), section 10). Motion triggered by interaction should be possible to disable (SC 2.3.3, Level AAA).
- **Captions and description:** captions for all speech and meaningful sound (SC 1.2.2), and an audio description or text alternative for information shown only visually (SC 1.2.3, 1.2.5); see [../video.md](../video.md), section 15.
- **Reading time:** every on-screen text meets `holdFrames`; nothing meaningful lives only in a fast cut.

**Sources.** EBU R 128 (June 2014) · ATSC A/85 (via secondary sources) · Netflix sound mix specifications (via search) · Spotify for Artists, loudness normalisation · Apple Podcasts for Creators 893 · SMPTE ST 2046-1 (via Netflix help, "Title safe and safe action best practices") · Meta Ads Guide; Pinterest product specs; YouTube Help 1722171, 6388789; X developer docs; Google Ads Help 1722096 (all as read by this library's research, December 2026) · DCMP Captioning Key, "Captioning text" and "Presentation rate" · BBC subtitle guidelines (via Clevercast summary, 2023; bbc.co.uk refused the fetcher) · Lottie Animation Community, specification 1.0 and 1.0.1 announcements · W3C, WCAG 2.2 · Murch, *In the Blink of an Eye* (1995) · Prince and Hensley 1992; Mobbs et al. 2006; Barratt et al. 2016 (via abstracts).

## 13. Checks

- [ ] One frame rate for the whole edit, matching the source and the delivery.
- [ ] Every on-screen text holds for at least `holdFrames` of its word count, and lower thirds stay 4 to 6 s.
- [ ] Titles and lower thirds sit inside title-safe on 16:9 and above the bottom zone on 9:16, checked against each platform's overlay.
- [ ] Text contrast holds at the brightest frame behind it, with a plate or scrim where needed.
- [ ] Kinetic type appears in phrases, in reading order, with one motion idea per sequence.
- [ ] The logo animation is built from the mark, ends on the exact approved logo, and has short, full and still versions.
- [ ] Transitions keep screen direction, and no cut order implies a result the product does not deliver.
- [ ] Entrances use ease-out or a spring, moves ease-in-out, and only time-based elements are linear.
- [ ] Web loops are muted MP4 or WebM, not GIF; any GIF meets the destination's size and frame limits.
- [ ] Lottie files use only features the target players render, and show a final frame under reduced motion.
- [ ] Captions are hand-checked, at most two lines, broken at phrases, within the reading rate, and placed clear of faces and platform chrome.
- [ ] Integrated loudness and true peak were measured and meet the destination's target in section 10.
- [ ] Nothing flashes more than three times in any second; autoplaying motion over 5 s can be paused.
