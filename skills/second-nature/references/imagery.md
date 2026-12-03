# Imagery

*Photography, illustration, icons in use, screenshots, generated images, video and 3D as content: when to use them, how to direct them, how to deliver them.*

[originality.md](originality.md) section 8 states the stance (real before drawn, commit to one hand); [premium.md](premium.md) section 7 has the finishing recipes; [identity.md](identity.md) covers how icons and marks are constructed. This file covers the decisions around the image itself: whether it earns its place, how it is briefed, composed, delivered and described. Animation and 3D as an experience are in [immersion.md](immersion.md) and the build tools in [toolkit.md](toolkit.md); video production is in [video.md](video.md). Support statements are as of December 2026 and say how they were checked.

**Goes further:** [media/photography](media/photography.md) (photography and art direction) · [media/illustration](media/illustration.md) (illustration and AI images) · [media/social](media/social.md) (images for feeds).

## Contents

1. When an image earns its place
2. Art direction and the image brief
3. Real over stock
4. Photographing products and people
5. Illustration systems
6. Icons in use
7. Screenshots and product shots
8. Generated imagery
9. Composition, crops and text over images
10. Aspect ratios
11. Delivery: formats, sizes, loading
12. Placeholders, dark mode and HDR
13. Video as content
14. 3D and interactive media as content
15. Alt text and descriptions
16. Legal and ethical checks
17. Checks

## 1. When an image earns its place

An image earns its place by doing one of four jobs. Otherwise it is decoration and costs bytes, attention and time.

| Job | Test | Example |
| --- | --- | --- |
| Information | Does it show something that words show worse? | A product's size, a place, a chart, a diagram, a before and after |
| Evidence | Does it prove a claim? | A real photograph of the work, a real screenshot, a person's actual face |
| Emotion | Does it set a mood the page needs, and is it specific to this subject? | A recipe's finished dish; a place the reader will visit |
| Wayfinding | Does it help the person recognise or choose? | Product thumbnails, category tiles, avatars, maps |

- **Cut the image that fails every test:** a handshake, a laptop on a desk, an abstract gradient hero. It tells nothing and delays the content.
- **People notice and remember pictures of real things;** a picture next to text can support memory (the picture superiority effect, grade B; see [cognition.md](cognition.md)). The effect belongs to meaningful pictures, not to ornaments.
- **An image that carries meaning needs a text equivalent** (section 15), and the page must still work if it fails to load.

## 2. Art direction and the image brief

A consistent treatment makes separate images read as one voice. Decide it once and write it down; the same words brief a photographer, an illustrator and a generator.

| Dimension | Decide | Example entry |
| --- | --- | --- |
| Subject | What is shown, and what never is | The craft and the maker; never a stock office |
| Light | Source, direction, softness, time of day | Window light from the left, soft, morning |
| Colour grade | Palette, contrast, saturation, black point | Warm neutrals, lifted blacks, no teal-and-orange |
| Crop | Tight or wide, centred or off-axis | Close, subject on a third, space to one side for text |
| Perspective | Eye level, high, low, flat lay | Eye level, 50 mm look |
| Depth of field | Shallow or deep | Shallow on the hands; background readable |
| Texture and finish | Grain, sharpness, retouching | Light grain; no plastic skin |

**Image brief.** Fill this in before sourcing, shooting or generating anything:

```text
Job:            information | evidence | emotion | wayfinding   (one)
Subject:        what exactly, in one sentence; what must not appear
Place on page:  hero | inline | thumbnail | background; aspect ratio per breakpoint
Text overlay:   none | where, how much, light or dark text (decides the safe area)
Treatment:      light / grade / crop / perspective / depth, from the art direction
Source:         own shoot | commissioned | licensed | generated (disclose) | screenshot
Rights:         licence, model release, property release, attribution line, expiry
Alt text:       the sentence a blind reader would need; or "decorative"
Formats/sizes:  widths to export, formats, focal point (x%, y%), dominant colour
Dark mode:      same image | variant | dimmed | different crop
```

If you cannot fill in "Job", do not make the image.

## 3. Real over stock

Real images of the real product, place and people persuade because they can be checked. Stock images signal a generic company and can be reverse-searched to find that other companies use them (convention).

**Stock clichés to cut:**

- A diverse team laughing at a laptop or a whiteboard; a handshake; a headset-wearing agent.
- A person pointing at a floating interface; a lightbulb; arrows hitting a target.
- A hand holding a phone with a blurred screen; the "woman laughing alone with salad".
- Sunrise over mountains for "growth"; a ladder for "progress"; a globe for "global".
- Abstract blue networks of dots and lines for any technology.

**Better:** the actual staff, the real premises, work in progress, details of the product in use, a photograph taken for the page rather than for a catalogue. When no real image exists, use a labelled empty slot or typography; fake content is worse (originality.md, section 8).

## 4. Photographing products and people

**Products.**

- **Show the thing honestly:** true colour, true scale (include a familiar object or a hand), and every angle a buyer would turn it to. Returns and complaints rise when the photograph overpromises (convention; a major cause of returns is a product that did not look as pictured, reported by retailers).
- **Consistent set:** same light, background, crop and shadow across the catalogue, so a grid looks designed.
- **Show it in use** as well as on white: one image for recognition, one for context.

**People.**

- **Representation without tokenism:** show the real range of the audience and staff, in ordinary roles and settings, not as a quota of faces in one frame. Avoid stereotype in role, setting and pose.
- **Consent and rights:** a written release for every identifiable person, specific to the use, with duration and media; extra care for children and for sensitive contexts such as health.
- **Dignity:** no image that depends on the subject's disadvantage for effect, no staged hardship.
- **Retouching:** correct light and dust; do not reshape bodies or smooth every pore. Where a retouch changes what a product does, it is misrepresentation.
- **Faces and avatars:** crop to a centred face; test the avatar crop (square, circle, rounded) for foreheads and chins cut off; use `object-position` (section 9).

## 5. Illustration systems

An illustration system is a set of rules that let different people draw consistent pictures. Define it like a type system (see [identity.md](identity.md) for marks).

| Rule | Decide |
| --- | --- |
| Line weight | One stroke width at a given size, scaled with the drawing; or no outlines |
| Corner and terminal | Round or square, one radius family ([geometry.md](geometry.md)) |
| Palette | A limited set from the brand tokens, with the accent used once per picture |
| Shading model | Flat, one tone of shade, a gradient, or texture: pick one and keep one light direction |
| Perspective | Flat, isometric or true; do not mix |
| Figures | Proportion, how faces and hands are drawn, skin-tone range |
| Metaphor | A small list of objects and scenes that stand for ideas; ban the cliches of section 3 |
| Detail level | The number of elements per picture; the amount of empty space |

- **Spot versus hero.** Spot illustrations (empty states, onboarding, section markers) are small, simple, reusable and quick to read. Hero illustrations carry a page's mood: fewer, richer, commissioned or drawn with care. Do not use a hero style at spot size; the detail turns to noise.
- **Illustration explains what photography cannot:** an abstract process, an idea, a cutaway. Do not use it to avoid photographing something that exists.
- **Vector (SVG) by default,** with `currentColor` or tokens for fills so dark mode follows. Keep one `viewBox` convention.
- **Do not mix systems:** an illustration set, a stock icon set and a generated set on one page read as three brands.

## 6. Icons in use

Construction and the family are in [identity.md](identity.md) and [typography-color.md](typography-color.md), section 12. In use:

- **Size to the text:** an icon beside text is the cap height to 1.2 times the line's x-to-cap range, about 1.25 em at most; a standalone control icon is 20 to 24 px, with a hit area of 44 px or 24 px minimum (WCAG 2.2, SC 2.5.8 for the 24 px floor).
- **Match the weight to the text:** a 400-weight label wants a regular-weight stroke; a bold label wants a heavier one. Mixed weights look like two sources.
- **Align to the text, not the box:** centre the icon on the cap height or the line's optical centre; with `display: inline-flex; align-items: center` and a `1em` icon the glyphs often sit low or high; check at 100% and on high-density screens.
- **Pair with a label** unless the icon is one of the few that are universal. Nielsen Norman Group found that most icons are ambiguous without text and that hover-only labels fail on touch (NN/g 2014, "Icon Usability"). Only home, print and search (the magnifier) were close to universal; the three-line menu was still being learned. Evidence grade B: observation and testing, not a replicated trial.
- **One icon, one meaning,** everywhere. An icon that means "settings" in one place and "filter" in another breaks the label-free promise.
- **An icon is a graphic; the control is a button.** Give an icon-only button an accessible name (`aria-label`), and mark the icon itself `aria-hidden="true"` when it duplicates a label.
- **Never use emoji as interface icons:** their look differs per platform, their meaning drifts, and screen readers read their names.

## 7. Screenshots and product shots

- **Show the real interface,** at the true proportions, in the real state: with believable content, not lorem ipsum, and not a perfect empty account.
- **Crop to the part that makes the point,** and zoom to the size where its text can be read at the displayed width; a full window shrunk to illegibility proves nothing.
- **Device frames only when the device matters** (a mobile gesture, a watch, a hardware product). A browser frame around a web page adds nothing and dates quickly (originality.md, section 8: no invented chrome).
- **Mask personal data:** replace real names, emails, account numbers and faces with realistic fictional ones; blur is reversible in some cases, so replace the data rather than blur it. Check images for metadata (EXIF location) before publishing.
- **Keep it true:** update screenshots when the interface changes; mark any mock-up as a design concept.
- **Light and dark variants:** supply both if the interface has both (section 12).
- **Text in a screenshot is not text:** it cannot be searched, resized or read by assistive technology. Repeat key text in the page and write alt text that says what matters (section 15).

## 8. Generated imagery

Image-generation tools are fast and cheap, and they bring specific faults and duties.

| Matter | Rule | Why |
| --- | --- | --- |
| Appropriate use | Concept exploration, moodboards, backgrounds and abstract textures where the content is not claimed to be real | The picture claims nothing it cannot support |
| Inappropriate use | Real people, real places and products as if photographed; testimonials; anything a reader would treat as evidence | It misrepresents and may deceive |
| Disclosure | Say when an image is generated or substantially edited by AI where a reader could take it as a photograph; follow platform and local rules | Trust, and law: the EU AI Act, Article 50, requires disclosure of deepfakes and marking of synthetic content ([media/illustration.md](media/illustration.md) section 9 has the dates and duties) |
| Artefacts | Inspect hands, teeth, text, symmetry, reflections, shadows direction, repeating patterns, impossible objects | These are common failure points |
| Text | Do not rely on generated lettering; set text in the layout | Letterforms are often wrong |
| Rights | Check the tool's terms for commercial use, and the legal position on training data and style imitation in your jurisdiction (unsettled) | Rights and risk differ by tool and place |
| Sameness | Generated images share a smooth, over-lit, over-detailed look that now reads as a tell | Stand out with a real treatment or an illustration system |

**Provenance.** Content Credentials, the C2PA standard, attaches signed metadata to a file that records its origin and edits. The C2PA site links version 2.3 of the specification (page dated January 2026) and lists Adobe, Google, Meta, Microsoft, OpenAI, Sony and TikTok on its steering committee (c2pa.org, fetched December 2026). I did not verify how widely browsers or platforms display credentials; treat display and preservation as inconsistent (unverified): many platforms strip metadata on upload. So: keep credentials on files you publish where your tool supports it, and do not rely on them as the only disclosure.

## 9. Composition, crops and text over images

- **Choose the focal point first,** and store it (x%, y%). It drives every crop. Place it on a third or a deliberate edge, with room for the eye to move into.
- **Leave a safe area for text:** a calm, even-toned region. Brief the photographer or generator for it (section 2, "Text overlay").
- **Crop in CSS with `object-fit: cover` and `object-position`,** set from the focal point, so a portrait crop of a landscape keeps the subject: `object-position: 30% 40%`.
- **Art-direct crops** with `<picture>` and `media` when a different crop (not just a smaller one) is needed on a phone (example below).
- **Text over an image needs contrast you can verify:** 4.5:1 for body text against the worst area under it, 3:1 for large text (WCAG 2.2, SC 1.4.3). Use a scrim, or place the text outside the image. Test with the image at its brightest and when it fails to load.

```css
.sn-hero { position: relative; isolation: isolate; color: #fff; }
.sn-hero img { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; object-fit: cover; object-position: var(--focus-x, 50%) var(--focus-y, 40%); z-index: -2; }
.sn-hero::before {                 /* scrim: darkest where the text sits, clear elsewhere */
  content: ""; position: absolute; inset: 0; z-index: -1;
  background: linear-gradient(in oklab to top, oklch(0.2 0 0 / 0.72), oklch(0.2 0 0 / 0.35) 45%, transparent 80%);
}
```

- **A scrim must be strong enough at the text, and no stronger elsewhere:** a flat 50% black over the whole image deadens it.
- **Do not put text over the subject's face,** or over detail: busy regions defeat any scrim.
- **Keep the focal point inside the frame at every ratio** (section 10); check the smallest and the widest.

## 10. Aspect ratios

Reserve space with the ratio so that the layout does not move (`aspect-ratio`, or the `width` and `height` attributes).

| Ratio | Use | Note |
| --- | --- | --- |
| 1:1 | Avatars, product tiles, icons | Safe in grids |
| 4:5 | Portrait cards, mobile feed images | Tall without pushing content down |
| 3:2 | Photography, article images | The native frame of most cameras; calm |
| 4:3 | Product shots, illustrations | Fills more of a narrow column |
| 16:9 | Video, wide heroes | The video standard |
| 21:9 and wider | Cinematic heroes on wide screens | Crop for phones: show a different frame |
| 9:16 | Vertical video, stories | Full-screen on phones only |
| 1.91:1 | Link-preview images (1200 x 630 px, the Open Graph size platforms document) | [media/social.md](media/social.md) has each platform's current size |

- **One ratio per grid of like items:** a mix of ratios in a grid reads as untidy. Use `object-fit: cover` to normalise.
- **Do not stretch** an image to a ratio; crop it. A stretched image is a visible fault.

## 11. Delivery: formats, sizes, loading

**Formats.** Support from the caniuse data, fetched December 2026, except WebP (from memory):

| Format | Use | Support | Note |
| --- | --- | --- | --- |
| AVIF | Photographs: best compression, wide gamut, HDR-capable | Chrome 85, Firefox 93, Safari 16.4 (16.1 to 16.3 partial, macOS 13 or later only), iOS 16, Edge 121. Widely available since July 2026 (web-features) | Encoding is slower. Firefox 93 and the first Safari 16 builds show stills only, and those Safari builds lack noise synthesis (caniuse) |
| WebP | Photographs and graphics: a safe middle | All current engines (memory) | Good fallback behind AVIF |
| JPEG XL | Photographs; lossless recompression of JPEG; progressive decoding | Chrome 155 and Firefox 158, both October 2026; Safari 17, partial (still images only); no Edge. Not Baseline (web-features) | Newly arrived: serve behind `<picture>` with a fallback |
| JPEG | Universal fallback | All | Use progressive encoding |
| PNG | Screenshots with flat colour, transparency | All | Larger than WebP and AVIF for photographs |
| SVG | Icons, logos, illustrations | All | Compress with a tool; set `viewBox`; inline when styling by CSS |

- **Offer AVIF with a fallback,** and let the browser choose. The first `<source>` it supports wins, so list newer formats first.
- **Provide widths with `srcset` and tell the browser how wide the image will be with `sizes`,** because the browser decides before layout. Without `sizes`, it assumes the full viewport and downloads too much.
- **Always set `width` and `height`** (the intrinsic size) so the browser reserves space from the attributes and layout does not shift (web.dev, CLS). With CSS `height: auto`, the ratio is kept.
- **`loading="lazy"` for images below the first screen;** never lazy-load the LCP image (usually the hero). Mark it `fetchpriority="high"` and do not lazy-load it (web.dev).
- **`decoding="async"`** for non-critical images, so decoding does not block painting.

```html
<picture>
  <source media="(max-width: 640px)" type="image/avif" srcset="roastery-sq-480.avif 480w, roastery-sq-800.avif 800w" sizes="100vw">
  <source media="(max-width: 640px)" type="image/webp" srcset="roastery-sq-480.webp 480w, roastery-sq-800.webp 800w" sizes="100vw">
  <source type="image/avif" srcset="roastery-wide-1200.avif 1200w, roastery-wide-1800.avif 1800w, roastery-wide-2400.avif 2400w" sizes="(min-width: 1200px) 1200px, 100vw">
  <source type="image/webp" srcset="roastery-wide-1200.webp 1200w, roastery-wide-1800.webp 1800w, roastery-wide-2400.webp 2400w" sizes="(min-width: 1200px) 1200px, 100vw">
  <img src="roastery-wide-1200.jpg" width="1200" height="675" fetchpriority="high" decoding="async"
       alt="Two roasters lift a tray of green beans beside the drum, steam rising in window light.">
</picture>
```

The first two sources are a square crop for phones, with a different frame, not a smaller picture. The `<img>` carries the alt text, the dimensions, the priority and the fallback for every case. For below-the-fold images, drop `fetchpriority` and add `loading="lazy"`.

- **Compress to the point of visible loss, then step back.** Quality 60 to 75 for AVIF and 75 to 82 for JPEG and WebP are typical starting points (estimate); judge by eye at the displayed size.
- **Use a 2x width for high-density screens,** rarely 3x: the gain is small and the file grows with the square.
- **Strip metadata** (location, camera) from published images.
- **Serve from a CDN with long cache lifetimes and fingerprinted file names.**

## 12. Placeholders, dark mode and HDR

- **Dominant colour:** a flat background colour from the image (`background-color` on the container) is cheap, instant and calm. It is the default.
- **Blur-up:** a tiny blurred copy (about 20 px wide), scaled and then replaced, avoids a hard pop. Inline it as a data URI to avoid a request.
- **ThumbHash and BlurHash:** compact strings (about 20 to 30 bytes for ThumbHash) that decode to a blurred preview; ThumbHash also preserves the aspect ratio and alpha. Decode on the client to a canvas or a data URI. Use them for lists and galleries where many images arrive at once (both are by Evan Wallace and Dag Ågren respectively; from memory).
- **Fade in** on load, with `opacity` only, and not at all under `prefers-reduced-motion: reduce`.
- **Dark mode variants.** Bright, white-background images glare on dark pages. Options: a separate dark source with `<source media="(prefers-color-scheme: dark)">`, a transparent PNG or SVG on a token background, or a mild `filter: brightness(0.9)` on photographs in dark mode (estimate). Do not invert photographs.
- **Logos and diagrams:** supply a dark variant, or draw with `currentColor`.
- **HDR images.** HDR still images (for example in AVIF or JPEG XL with a gain map) can display brighter highlights on capable screens. The CSS control for it, `dynamic-range-limit`, is Chromium only (Chrome and Edge 136+; web-features, December 2026). Which formats each browser shows in HDR was not checked (unverified): do not depend on it, and keep the standard dynamic range version as the primary.

## 13. Video as content

- **Use video when motion or sound is the content:** a demonstration, a process, a person speaking. A looping decorative clip is a cost, not content.
- **Poster:** set `poster` on every video: it is what loads first and what shows when the file does not.
- **Captions** for all speech and meaningful sound (`<track kind="captions">`), and a transcript for the key content (WCAG 2.2, SC 1.2.2, level A). Audio description or a text alternative for visual-only information (SC 1.2.3 and 1.2.5).
- **No autoplay with sound.** Browsers block it, and it takes control from the person. Start muted only for a short, silent loop, and give a visible pause (WCAG 2.2, SC 2.2.2: moving content that lasts over 5 seconds needs a way to pause).
- **`playsinline`** so a clip plays in place on iOS instead of opening full screen; use `muted` with `autoplay`.
- **`prefers-reduced-motion: reduce`:** show the poster and do not autoplay: `matchMedia('(prefers-reduced-motion: reduce)')`, or set no `autoplay` and add it from script when motion is allowed.
- **The cost of background video:** large downloads, constant decoding, battery use and distraction from the content. Use one short clip of 3 MB or less (estimate), a static poster as the default, and skip it on slow connections and small screens.
- **Formats:** MP4 (H.264) is the universal baseline; offer WebM or newer codecs first with `<source>` where useful. Use `preload="metadata"` for videos below the fold.

```html
<video controls playsinline preload="metadata" poster="demo-poster.avif" width="1280" height="720">
  <source src="demo.webm" type="video/webm">
  <source src="demo.mp4" type="video/mp4">
  <track kind="captions" src="demo.en.vtt" srclang="en" label="English" default>
</video>
```

## 14. 3D and interactive media as content

- **Use 3D when the person needs to turn, open or inspect the thing:** a product, a space, a part, a model. Otherwise a set of photographs loads faster and works everywhere.
- **Give a poster and a static fallback;** do not require WebGL, and do not start a heavy scene until it is near the viewport or asked for.
- **Provide controls and a description:** keyboard operation, a way to stop motion, and a text equivalent (section 15).
- **Budget:** keep a model small (a few MB) and test on a mid-range phone; frame rate and battery matter more than detail.
- **Treat it as an image for accessibility and for layout:** reserve its space, label it, and let the page work without it.

Experience design, scroll-driven scenes and depth are in [immersion.md](immersion.md); libraries and build notes are in [toolkit.md](toolkit.md).

## 15. Alt text and descriptions

Follow the W3C Web Accessibility Initiative decision tree for images (W3C WAI, fetched December 2026). Decide the image's purpose, then write for it:

| Image | `alt` | Example |
| --- | --- | --- |
| Informative (a photo or graphic that adds meaning) | A short description of the meaning in context | `alt="Two roasters lift a tray of green beans beside the drum."` |
| Decorative (adds nothing), and redundant (repeats nearby text) | Empty: `alt=""` (never omit the attribute) | A flourish; a photo whose caption says the same |
| Functional (link or button) | What it does or where it goes, not what it looks like | `alt="Search"`; `alt="Download the 2026 report (PDF)"` |
| Image of text | The same text, unless it is also real text nearby | A logo: `alt="Northfield Coffee"` |
| Complex (chart, diagram, map) | A short alt naming the image and its point, with the full information elsewhere on the page | A caption, a data table, or a long description |

- **Write the point, not the pixels.** Ask what a person who cannot see it needs to understand or do. Do not start with "image of" or "picture of": the reader already hears that it is an image.
- **Be short:** most alt text is one sentence, usually under about 125 characters (convention); long descriptions go in the page text.
- **Context decides:** the same photograph needs different alt text in a news story, a product page and a portfolio.
- **Do not repeat the caption.** If the caption describes it, use `alt=""`, or add what the caption leaves out.
- **For a chart,** state the finding in the alt text and provide the data as a table ([dataviz.md](dataviz.md)).
- **Background images in CSS carry no alt text:** use them only for decoration.
- **Check by reading the page with images off, or with a screen reader.** The text must make sense in order.

## 16. Legal and ethical checks

- **Licences:** record the source, licence and terms of every file; "free to download" is not a licence. Check commercial use, modification, attribution and any limit on number of views.
- **Attribution:** give the credit the licence demands, in the form it demands, where it can be found; keep a credits page for the rest.
- **Model and property releases:** a signed release for recognisable people and for private property or distinctive works in the frame; do not rely on a release for a different use than the one agreed.
- **Trademarks and likeness:** do not show another brand's logo or product in a way that suggests endorsement; do not imitate a real person's likeness, voice or style without permission.
- **Child and sensitive subjects:** extra consent and care; see local law (this file is not legal advice).
- **Generated images:** keep the prompt, tool and terms with the file; disclose where a reader could mistake it for a photograph (section 8).
- **Do not ship an image you could not defend** to the person in it, to the photographer, or to a reader who asks where it came from.

## 17. Checks

- [ ] Every image does one of four jobs (information, evidence, emotion, wayfinding); decorative images were removed or marked `alt=""`.
- [ ] An image brief exists for each image or set, and the treatment (light, grade, crop, perspective) is the same across the set.
- [ ] No stock cliché from section 3 appears; real photographs or a labelled slot are used for the product, the place and the people.
- [ ] Every identifiable person has a release for this use; every file has a recorded licence and the required credit.
- [ ] Icons beside text match its weight and align to its cap height; icon-only controls have an accessible name, and only universal icons appear without labels.
- [ ] Screenshots are real, cropped to the point, legible at the displayed size, and free of personal data and location metadata.
- [ ] Generated images are disclosed where they could pass as photographs, and checked for hands, text and impossible detail.
- [ ] Every `<img>` has `width` and `height` (or a reserved ratio), and below-the-fold images use `loading="lazy"`; the LCP image is not lazy and has `fetchpriority="high"`.
- [ ] `srcset` and `sizes` match the layout; AVIF or WebP sources have a JPEG or PNG fallback; metadata is stripped.
- [ ] Text over images meets 4.5:1 (3:1 for large text) at the worst point under it, with the image loaded and not loaded.
- [ ] Phone crops show the focal point; the `object-position` is set per image.
- [ ] Dark mode was checked: no glaring white images, and logos and diagrams have dark variants.
- [ ] Video has a poster, captions, no autoplay with sound, `playsinline`, and respects `prefers-reduced-motion`.
- [ ] Alt text states the purpose of each informative image, with long descriptions in the page for charts and diagrams.
