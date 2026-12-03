# Apple craft

*What Apple documents and says about how its work is made, indexed and turned into things a designer or agent can apply.*

This file sits beside [studio.md](studio.md) (habits and critique method) and [apple-lineage.md](apple-lineage.md) (history and principles). It adds the session index, the documented numbers for type, shape, colour, material and motion, the hardware record, and the myths. Platform code lives in [platforms/apple.md](platforms/apple.md); corner maths in [geometry.md](geometry.md); material rules in [materials-depth.md](materials-depth.md). Nothing here licenses copying Apple's fonts, icons or look: see section 9.

Labels used throughout: **on record** (Apple's documentation, sessions, press material, or named staff speaking), **reported** (books and journalism), **observed** (third-party measurement or inspection), **folklore**. Numbers from the Human Interface Guidelines were read in December 2026 and Apple revises them; the guidelines say colour values in particular may change between releases.

## Contents

1. Index of Apple design sessions
2. Typography as documented
3. Geometry as documented
4. Colour and materials as documented
5. Motion and interaction as documented
6. Product and industrial design on record
7. Web and marketing craft
8. Process details: prototyping, accessibility, localisation
9. What to take and what not to copy
10. Myths and corrections
11. Checks

## 1. Index of Apple design sessions

Every title, year and number below was confirmed against the design topic listing on developer.apple.com in December 2026 (195 entries). Numbers repeat across years (2022, 10158 is a symbols session; 2023, 10158 is the spring session), so cite year and number. The right-hand column paraphrases each session's published description, read in December 2026 on the session page or in a third-party index of Apple's descriptions. Six rows go further, from the transcript on the session page: 2014 223, 2017 802, 2018 803, 2019 810, 2021 10278 and 2023 10158. The column is this library's summary, never Apple's wording: watch the video before quoting.

**Principles and process**

| Year and number | Session | What it covers |
| --- | --- | --- |
| 2014, 223 | Prototyping: Fake It Till You Make It | Try ideas before writing code: make a fake, show it to people on the device, learn, repeat |
| 2015, 802 | Designing for Apple Watch | Lightweight interaction and timely, relevant information that complements the phone app |
| 2016, 805 | Iterative UI Design | Explore many alternatives and refine them, with Keynote for quick, realistic comps and flows |
| 2017, 802 | Essential Design Principles | Named principles (wayfinding, feedback, visibility, consistency, mental model, proximity, grouping, mapping, affordance, progressive disclosure, symmetry) and the point that they pull against each other |
| 2017, 818 | 60-Second Prototyping | Build interactive prototypes quickly with tools you already know |
| 2018, 811 | Presenting Design Work | Present work so its goals are clear and the feedback is useful |
| 2021, 10126 | Discoverable design | Onboarding and explorable interfaces that show quickly what an app can do |
| 2025, 359 | Design foundations from idea to interface | Convey the app's purpose, guide people through content, use components with care |
| 2026, 250 | Principles of great design | The fundamental design principles across Apple platforms (the guidelines' current eight are in [studio.md](studio.md) section 3) |
| 2026, 251 | Communicate your brand identity on iOS | Brand through typography, colour, components and interactions, balancing familiar with distinctive |

**Fluid interfaces, motion, sound, haptics**

| Year and number | Session | What it covers |
| --- | --- | --- |
| 2018, 803 | Designing Fluid Interfaces | Remove latency, track the touch one to one, stay redirectable, project momentum, finish with springs set by damping ratio and response |
| 2023, 10158 | Animate with springs | Springs set by duration and bounce; presets as tunable starting points |
| 2024, 10145 | Enhance your UI animations and transitions | The zoom transition for navigation and presentations; SwiftUI animations driving UIKit views |
| 2023, 10258 | Animate symbols in your app | The Symbols framework: one API for symbol effects in SwiftUI, UIKit and AppKit |
| 2017, 803 | Designing Sound | Sound as part of design: it can make an app more immersive, usable and meaningful |
| 2019, 810 | Designing Audio-Haptic Experiences | Causality, harmony, utility: feedback has an obvious cause, matches what is seen, and is used in moderation |
| 2019, 520 | Introducing Core Haptics | Custom haptic patterns played in sync with audio; creating, playing and sharing them |
| 2021, 10278 | Practice audio haptic design | Sound and haptics designed together around key moments; restates causality, harmony, utility |
| 2023, 10271 | Explore immersive sound design | Soundscapes for visionOS: place audio cues in space, vary repeated sounds |

**Typography, symbols, colour, icons**

| Year and number | Session | What it covers |
| --- | --- | --- |
| 2017, 815 | How to Pick a Custom Font | Judge a typeface by design traits such as proportion and contrast, for function as well as style |
| 2020, 10175 | The details of UI typography | Variable system fonts with optical sizes and weights; Dynamic Type with custom fonts |
| 2022, 110381 | Meet the expanded San Francisco font family | Three widths (Condensed, Compressed, Expanded) and the SF Arabic families |
| 2019, 206 | Introducing SF Symbols | Vector symbols in several weights and sizes that align with text |
| 2017, 821 | Get Started with Display P3 | Colour management and the Display P3 space, with a workflow for wide-colour images and icons |
| 2019, 244 | Visual Design and Accessibility | Large Text, Differentiate Without Colour and Reduce Motion as settings to design for |
| 2020, 10020 | Make your app visually accessible | Colour used with care, readable text, support for visual settings |
| 2017, 822 | App Icon Design | Simple, distinctive, meaningful icons, and ways to test that one is recognised at once |
| 2025, 220 | Say hello to the new look of app icons | The tinted and clear appearances; how translucency and specular highlights affect an icon |
| 2025, 361 | Create icons with Icon Composer | Export layers, add glass properties, preview across platforms and appearances |

**Liquid Glass and the 2025 design system**

| Year and number | Session | What it covers |
| --- | --- | --- |
| 2025, 219 | Meet Liquid Glass | The material's optical and physical properties, and where to use it and why |
| 2025, 356 | Get to know the new design system | Changes to visual style, information architecture and core components; how interface relates to content |
| 2025, 323 | Build a SwiftUI app with the new design | What changes in toolbars, controls and app structure, and the APIs for adopting it |
| 2025, 284 | Build a UIKit app with the new design | The same for UIKit: tab and split views, bars, presentations, search, controls, custom glass |
| 2020, 10104 | Adopt the new look of macOS | Updating a Mac app to the Big Sur design: structure, controls, accent colours, symbols |

**Layout, navigation, widgets, writing, charts**

| Year and number | Session | What it covers |
| --- | --- | --- |
| 2017, 812 | Size Classes and Core Components | Size classes, Dynamic Type and standard UIKit elements let one design scale across devices |
| 2025, 208 | Elevate the design of your iPad app | Layouts for resizable windows, window controls, the menu bar and the pointer |
| 2022, 10001 | Explore navigation design for iOS | Familiar navigation patterns; best practice and pitfalls for tab bars and modality |
| 2020, 10103 | Design great widgets | Glanceable widgets: a strong idea, then content, colour, size, layout and type |
| 2023, 10194 | Design dynamic Live Activities | Layouts that update gracefully on the Lock Screen, in StandBy and in the Dynamic Island |
| 2022, 10037 | Writing for interfaces | Words that are clear, conversational and helpful, in alerts, onboarding and image descriptions |
| 2024, 10140 | Add personality to your app through UX writing | Define the app's voice and vary its tone by moment, from celebration to error |
| 2025, 404 | Make a big impact with small writing changes | Small edits, such as cutting repetition and leading with the benefit |
| 2026, 290 | Craft clear names for features and labels in your app | Names shape how people understand and navigate an app; choose them deliberately |
| 2022, 110340 | Design an effective chart | Focused, approachable, accessible charts: marks, axes, descriptions, interaction, colour |
| 2026, 292 | Design intuitive search experiences | Patterns for adding search across navigation models and platforms |

**Accessibility, inclusion, localisation, voice**

| Year and number | Session | What it covers |
| --- | --- | --- |
| 2021, 10304 and 10275 | The process of inclusive design; The practice of inclusive design | Process: diverse teams, inclusion at every stage. Practice: inclusive choices in interface, language, imagery and marketing |
| 2025, 316 | Principles of inclusive app design | Understanding disability: support several kinds of interaction, offer customisation, adopt accessibility APIs |
| 2021, 10308 | Accessibility by design: An Apple Watch for everyone | Stories from the Watch team on accessible design, iteration and working with the community |
| 2020, 10071 | Evaluate and optimize voice interaction for your app | Choosing among the Siri technologies and building conversational interactions |
| 2017, 819 | Designing for a Global Audience | Simple techniques for avoiding common problems with an international audience |
| 2022, 10034 | Design for Arabic | Right-to-left layout, components and iconography; Arabic script, typography and numerals |

**Spatial and wearable**

| Year and number | Session | What it covers |
| --- | --- | --- |
| 2023, 10072 | Principles of spatial design | Depth, scale, windows and immersion, for comfortable, human-centred experiences |
| 2023, 10073 | Design for spatial input | Interactions for eyes and hands; best practice for each input method |
| 2023, 10078 | Design considerations for vision and motion | Depth cues, contrast, focus and motion kept within the limits of human vision and motion perception |
| 2024, 10086 | Design great visionOS apps | Immersion, eyes and hands, depth, scale and space, shown through example apps |
| 2023, 10138 | Design and build apps for watchOS 10 | Timely information, focused content at a glance, consistent and predictable navigation |
| 2024, 10112 | Say hello to the next generation of CarPlay design system | A design system automakers customise (gauges, layouts, dynamic content) to fit a vehicle's brand |

The listing has 195 entries; this table keeps the ones that carry transferable design decisions. For platform detail, [platforms/emerging.md](platforms/emerging.md) uses several of the spatial and wearable sessions.

## 2. Typography as documented

**On record (Apple HIG, Typography).**

- San Francisco (SF) and New York (NY) ship as variable fonts. Variable format allows interpolation between styles and optical sizing.
- On all platforms the system fonts use dynamic optical sizes: the discrete Text and Display designs merge into one continuous design that adapts per glyph to point size. Use discrete optical sizes only if a design tool cannot read the variable format.
- SF weights run from Ultralight to Black. Since 2022 the family also has three widths: Condensed, Compressed and Expanded (2022, 110381).
- The system adjusts tracking at every size. Apple publishes tracking tables for mockups: for SF Pro at 17 pt, -26 (thousandths of an em), -0.43 pt; at 20 pt, -23, -0.45 pt; at 28 pt, +14, +0.38 pt. Tracking tightens through body sizes and opens again as type grows large, so a single global letter-spacing is wrong at both ends.
- Leading: use loose leading for wide columns and long passages, tight leading in height-limited rows, and avoid tight leading for three or more lines.
- NY is a serif designed to sit with SF. On Apple platforms `Font.Design.serif` gives NY.

**Dynamic Type, iOS and iPadOS Large (default), on record:**

| Style | Size | Leading | Style | Size | Leading |
| --- | --- | --- | --- | --- | --- |
| Large Title | 34 pt | 41 pt | Callout | 16 pt | 21 pt |
| Title 1 | 28 pt | 34 pt | Subhead | 15 pt | 20 pt |
| Title 2 | 22 pt | 28 pt | Footnote | 13 pt | 18 pt |
| Title 3 | 20 pt | 25 pt | Caption 1 | 12 pt | 16 pt |
| Headline | 17 pt semibold | 22 pt | Caption 2 | 11 pt | 13 pt |
| Body | 17 pt | 22 pt | | | |

Default and minimum text sizes (HIG, Accessibility): iOS and iPadOS 17 and 11 pt; macOS 13 and 10 pt; tvOS 29 and 23 pt; visionOS 17 and 12 pt; watchOS 16 and 12 pt. Apple says people should ideally be able to enlarge text by at least 200 percent (140 percent on watchOS).

**What transfers without Apple's fonts.**

| Apple practice | Transfer |
| --- | --- |
| Named styles, not raw sizes | A type scale of roles (title, body, caption) with size and line height paired; see [typography.md](typography.md) |
| Leading about 1.3 times size at body (17 over 22) | Body line height of 1.3 to 1.5 in a web scale (estimate); looser for long measures |
| Tracking varies with size | Tighten large display text slightly in `em`, leave body near zero; use a font with an optical-size axis when available |
| Weight pairs (regular and semibold emphasis) | Two weights carry hierarchy before a third is needed |
| Text scales with the person's setting | Use relative units and test at 200 percent |

The San Francisco downloads are licensed solely for mock-ups of interfaces for software that runs on Apple's platforms; the licence forbids embedding them in software and using them for website content or for other platforms (Apple font licence, read December 2026; section 9). A system font stack (`system-ui`) gives the platform's own face on Apple devices at no licence cost; on the web, `font-optical-sizing: auto` (all current engines, as of December 2026) applies an optical-size axis if the font has one.

## 3. Geometry as documented

**Continuous corners, on record.**

| Framework | Call | Notes |
| --- | --- | --- |
| SwiftUI | `RoundedRectangle(cornerRadius:style: .continuous)`, `.clipShape(.rect(cornerRadius:style:))` | Default style is circular; ask for continuous |
| UIKit | `layer.cornerCurve = .continuous` | `CALayer.cornerCurve`: iOS 13.0, tvOS 13.0, Mac Catalyst 13.1 (Apple documentation) |
| AppKit | The same layer property on a layer-backed view | macOS 10.15 (Apple documentation) |

**2025 concentricity.** Apple's design system asks that nested shapes share a centre of curvature with their container and with the display. In SwiftUI the documented tools (read December 2026) are `ConcentricRectangle`, new in the 26 releases, whose corners can each be `.concentric(minimum:)` or `.fixed(_:)`; `containerShape(_:)`, which sets the container they follow; and the older `ContainerRelativeShape`. The rule in numbers: inner radius equals outer radius minus the padding between them, never below zero ([geometry.md](geometry.md)). UIKit's equivalents were not checked: read the current SDK for their names.

**The app icon, on record (HIG, App icons).**

- Canvas: 1024 by 1024 px for iOS, iPadOS, macOS and visionOS; 1088 by 1088 px for watchOS; 800 by 480 px for tvOS.
- Supply unmasked, square layers. The system applies the mask. Pre-masking spoils highlights and edges.
- iOS, iPadOS and macOS icons have six appearances: default, dark, clear light, clear dark, tinted light, tinted dark. The system generates the ones you do not supply.
- Do not add specular highlights, shadows between layers, bevels, blurs or glows: the system lights the layers.
- Keep primary content centred so masking does not truncate it, and use the production-template grids from Apple Design Resources.
- Icon Composer (included with Xcode) builds layered icons with a background layer and foreground layers, and previews appearances.
- Prefer illustration to photos, no replicas of Apple hardware, text only when essential, no black icon background on watchOS.

**Corner curves, observed.** Measurements of the iOS icon shape show a continuous-curvature outline that no single superellipse matches; the smoothed corner extends about 1.53 times the radius along each edge (Furse, Figma, 2018). This is the library's working number for `squircle.js`, labelled observed and approximate, never as an Apple constant. People who measured exported icon masks often quote the pre-2025 corner radius as about 22 percent of the icon width. That is a third-party measurement (observed), not rechecked here; Apple publishes no such figure, so never print it as an Apple constant.

## 4. Colour and materials as documented

**System colours, on record (HIG, Color).** Each of twelve named hues has four values: light, dark, and an increased-contrast variant of each. Examples (RGB): blue 0,136,255 light and 0,145,255 dark, with increased contrast 30,110,244 and 92,184,255; green 52,199,89 and 48,209,88, with 0,137,50 and 74,217,104; yellow 255,204,0 light and 161,106,0 in light increased contrast. The pattern is the lesson: increased contrast darkens light-mode hues and lightens dark-mode ones, so the same hue holds contrast on both. Apple says the values can change between releases: take them from the API (`Color.blue`, `UIColor.systemBlue`), not hard-coded.

Rules in the same guidance:

- Custom colours need light, dark and increased-contrast variants, the last "significantly" more distinct.
- Do not rely on colour alone to differentiate or to signal interactivity; add a label or shape.
- Consider cultural meaning: the guidance notes that green means a rising price in English-language markets and red in Chinese ones.
- Wide colour: Display P3 at 16 bits per channel, PNG for images; two near P3 colours can look the same on an sRGB display and P3 gradients can clip.
- Contrast: WCAG AA in the accessibility guidance: 4.5:1 up to 17 pt, 3:1 at 18 pt and for bold text.

**Materials and Liquid Glass, on record (HIG, Materials).**

| Rule | Detail |
| --- | --- |
| Layer | Liquid Glass is for the functional layer (tab bars, sidebars, toolbars) floating above content. Do not use it in the content layer; use standard materials there |
| Variants | Regular blurs and adjusts luminosity for legibility and suits text-heavy components. Clear is highly translucent and only for components over rich media |
| Clear over bright content | Add a dark dimming layer at 35 percent opacity |
| Sparing use | Standard components adopt it automatically; for custom controls limit it to the few most important |
| Colour | It has no colour of its own. Tint a primary action's background, not its symbol or text, and not several controls at once |
| Standard material thicknesses (iOS) | ultraThin, thin, regular (default), thick: thicker for contrast, thinner for context |
| Vibrancy | Put vibrant system colours on top of any material |
| Accessibility | Appearance changes with Reduce Transparency, Increase Contrast and the person's chosen glass look; standard components follow automatically |

Choose a material by meaning, not by the colour it happens to produce, because settings change the result. On visionOS the glass is system-defined and cannot be modified.

## 5. Motion and interaction as documented

**Fluid interfaces (2018, 803), on record (transcript read December 2026).** The principles as this library uses them: response is immediate, with delays hunted down everywhere; the element tracks the touch one to one; a release projects the finger's momentum to choose where to land; a gesture can be interrupted and redirected; springs, which the session sets by damping ratio and response, finish the movement. See [motion.md](motion.md) and [gestures.md](gestures.md) for constants. The scroll deceleration rates (`.normal` 0.998, `.fast` 0.99) are documented UIKit values; the rubber-band coefficient and momentum projection come from Apple sample code and teardowns and are treated as widely established, not published constants ([apple-lineage.md](apple-lineage.md) section 7).

**Springs, on record (2023, 10158).** Apple's modern API describes a spring by perceptual duration and bounce, not by stiffness and mass: bounce 0 gives a smooth curve with no overshoot, positive bounce overshoots (at 1 the spring never settles), and negative bounce gives a flatter, overdamped curve. The session advises care above a bounce of about 0.4 for interface elements, and presents presets as tunable starting points; SwiftUI's are `.smooth`, `.snappy` and `.bouncy`. The session's code sample gives the conversion with mass 1: stiffness = (2 pi / duration)^2. Its damping line is printed on the session page without brackets; read as damping = 4 pi (1 - bounce) / duration for bounce of 0 or more, it gives critical damping at bounce 0 and none at bounce 1, which matches the session's description of both cases. That bracketing is this library's reading, and it is what `assets/physics.js` uses.

**There is no single Apple easing curve.** UIKit's built-in timing functions are the standard ease family; modern Apple motion is spring-based and interruptible. Any `cubic-bezier` attributed to "Apple" is someone's approximation (see section 10).

**Reduce Motion, on record (HIG, Accessibility).** When it is on: reduce automatic and repetitive animation, tighten springs to cut bounce, track gestures directly, avoid animating depth along the z axis, replace x, y and z transitions with fades, avoid animating into and out of blurs. Avoid autoplay without controls.

**Haptics and sound.** The documented principles (2019, 810) are causality (the person can tell what caused the feedback), harmony (sound, haptic and visual agree in character and time) and utility (add feedback only where it gives clear value, and in moderation). The accessibility guidance adds: consider pairing an audio cue with a matching haptic for people who cannot hear it or have sound off. Vocabulary and timing: [feedback.md](feedback.md), [sensory.md](sensory.md).

## 6. Product and industrial design on record

Only what can be sourced; manufacturing tolerances quoted online are not.

| Subject | Status | What can be said |
| --- | --- | --- |
| Unibody | On record (Apple press release, 14 October 2008) | The MacBook announcement uses the word for an enclosure made from a single block of aluminium in place of the many parts of earlier notebooks. The lesson for interfaces: fewer containers, structure from one surface |
| Materials | On record (Apple press material) | Apple names aluminium, stainless steel, titanium, glass and ceramic-based glass for its devices and states recycled-content figures in its environmental reports; check the current product page for any figure |
| Mac Pro lattice | On record (Apple product description, 2019) | A spherical array machined into both faces of the housing, serving airflow and rigidity. Claims that it follows an equilateral triangle grid for maximum airflow are not in Apple's description (unverified) |
| Digital Crown | On record (Apple Watch press release, 9 September 2014) | A crown for moving through content without covering the screen, which also acts as the Home button. Haptic clicks came in a later model (from memory, not rechecked). The lesson: give a small display a second input so fingers do not cover it |
| Taptic Engine | On record for the name and date (the same 2014 release, where with a speaker it delivers alerts people can feel) | That it is a linear actuator, and that on iPhone 7 it supplies the click of a fixed home button, are from memory of Apple's material and were not rechecked ([apple-lineage.md](apple-lineage.md)). Feedback can be the mechanism |
| Dieter Rams | On record for the foreword; the rest reported | Ive wrote the foreword to Sophie Lovell's monograph *Dieter Rams: As Little Design as Possible* (Phaidon, 2011; the publisher's listing names him). Reviews say it describes Rams's influence on his own work (reported; the foreword was not read here). Rams's ten principles, ending with "as little design as possible", are the shared reference ([sources.md](sources.md)) |

What this teaches software is in [studio.md](studio.md) section 4. Do not turn it into numbers (tolerances, ratios) that no source gives.

## 7. Web and marketing craft

Everything here is **observed** (from pages and developer write-ups) or **reported**; Apple has not published how its marketing pages are built, and they change.

| Pattern | Status | Transferable principle |
| --- | --- | --- |
| Long single-column scroll with one idea per viewport, product at large scale, much empty space | Observed | One message per screen; space as emphasis ([simplicity.md](simplicity.md), [screens/marketing.md](screens/marketing.md)) |
| Scroll-linked product animation (image sequences or video scrubbed by scroll) | Observed; developers have documented sequences of image frames drawn to a canvas | It is costly: budget weight, support `prefers-reduced-motion`, give a static fallback |
| Large headline in a light weight over a dark or white field, short sentences | Observed | Hierarchy by size and space, not by boxes |
| Product photography on plain, shadowless-edged backgrounds, one soft key light, no clutter, accurate colour | Observed | One subject, controlled light, honest colour ([imagery.md](imagery.md)) |
| Keynote slides: one phrase or number per slide, product alone, large type, dark stage | Observed | A slide is a sign, not a document |
| Packaging as a sequence: box slow to open, parts revealed in order, cables and cards laid in a planned order | Reported (journalism and designers' accounts) | An opening is a designed sequence; the first minute counts ([delight.md](delight.md)) |

Caution for agents: scroll-jacking and heavy canvas sequences are the most copied and most abused of these. Copy the restraint, not the mechanism.

## 8. Process details: prototyping, accessibility, localisation

Beyond [studio.md](studio.md):

- **Prototype to answer one question,** and name it first. The 2014 session (223) argues for a loop of make, show, learn, with fakes shown to people on the real device; the 2017 one (818) for building them in minutes with tools you already know.
- **Communicate between design and engineering.** The 2017 session "Communication Between Designers and Engineers" (809) covers production and specification techniques that build trust between the two. This library's reading: specify behaviour (states, timing, edge cases) as carefully as pixels.
- **Present design work for decisions.** The 2018 session (811) is about presenting so that goals are clear and feedback is useful. A workable form (this library's): state the problem, the options, the choice.
- **Accessibility is a design input from the first sketch.** Apple's inclusive design sessions (2021, 2025) treat inclusion as part of every stage of design and development; the Watch session (2021, 10308) tells how that team iterated with the community. In practice: sketch at the largest text size, with Reduce Motion, in increased contrast, and by voice, before polishing the default state.
- **Localisation changes the layout.** Longer German strings, right-to-left mirroring for Arabic, numerals, name order. Test with pseudo-localised long strings and a right-to-left locale before finalising ([internationalization.md](internationalization.md)).
- **Names are design.** The 2026 session on clear names (290) says names shape how people understand and move through an app. A useful test (this library's): the label should predict what happens next.

## 9. What to take and what not to copy

**Transfers to any brand:**

- The habits in [studio.md](studio.md): many options, decide over demos, finish the unseen parts.
- Springs and interruptibility; respond on the causal frame.
- Semantic, adaptive colour with a high-contrast variant; never colour alone.
- Concentric shapes: inner radius equals outer minus padding.
- Role-based type scales that respond to the person's setting.
- Material only where something moves behind it, and a dimming or opaque fallback.
- Accessibility variants designed, not retrofitted.

**Apple's own, not yours to reuse:**

| Asset | Position |
| --- | --- |
| The Apple name, logo, product names, product renders | Trademarks and copyright; the icon guidance itself says not to use replicas of Apple hardware |
| SF, SF Symbols, New York | On record (Apple font licence, read December 2026): the SF and SF Compact downloads may be used solely for mock-ups of interfaces for software on Apple's platforms, by registered developers; no embedding in software, no website content, no other platforms. Apps on Apple platforms get the system font from the API. The page showed no separate text for New York: read the licence in its download. SF Symbols (Apple HIG): no symbols, or confusingly similar images, in app icons, logos or any trademarked use; symbols that depict Apple products cannot be customised |
| Wallpapers, system icons, sound files | Apple's copyright |
| The Liquid Glass look as a costume | The effect is available through Apple's APIs on Apple platforms. Reproducing its appearance on the web is permissible as your own CSS, but the lesson is the layer rule (controls over content), and a copy with no layer logic is the failure the 2025 refinements corrected ([materials-depth.md](materials-depth.md)) |

Make your own: your own type, icon set, shape language and motion tokens, built on the principles above ([originality.md](originality.md)).

## 10. Myths and corrections

| Myth | Correction |
| --- | --- |
| Apple's grids and logo use the golden ratio | No Apple source says so; the logo's designer says he drew it freehand ([studio.md](studio.md)). The 1.618 figure also is not a measured result |
| The icon is a "quintic superellipse" | Folklore. Apple has published no formula; measurements show a continuous shape no single superellipse matches (observed) |
| Squircles were introduced with iOS 7 icons | Reported and widely repeated; Apple has not dated the construction itself. What is on record is the continuous corner as an API from iOS 13 |
| "Apple easing curve" such as a specific cubic-bezier | No Apple source. UIKit has standard timing functions; modern motion is spring-based. Use springs, or label any bezier as your own tuning |
| Specific tolerances (microns) for gaps and seams | No source. Do not print numbers |
| The Mac Pro lattice follows an equilateral triangle grid | Apple describes a spherical array machined into both faces. The triangle claim is unsourced |
| "Good artists copy, great artists steal" is Picasso, said by Jobs | Jobs did cite it (1988 and in the 1996 series *Triumph of the Nerds*), but Quote Investigator finds no evidence Picasso said it (QI 2013) |
| "Simplicity is the ultimate sophistication" is da Vinci | It was printed on a 1977 Apple II brochure; no evidence ties it to da Vinci (QI 2015) |
| Apple designers never use grids or rulers | Apple publishes layout grids and production templates for icons; the claim is folklore |

When someone offers a quotation from Jobs, search for a dated primary source (interview, keynote, magazine) before using it. "Design is how it works" (*New York Times Magazine*, 2003) has one.

## 11. Checks

- [ ] Every Apple claim in the work is labelled on record, reported, observed or folklore
- [ ] No printed claim uses the golden ratio, "quintic superellipse", or an unsourced tolerance
- [ ] Session references give year and number, not number alone
- [ ] Apple numbers (sizes, tracking, colours) come from current documentation or the API, not copied constants
- [ ] Corner values use a continuous corner and carry an observed label if from measurement
- [ ] Nested shapes satisfy inner radius = outer radius minus padding
- [ ] Liquid Glass-style effects are confined to a controls layer with an opaque or dimmed fallback
- [ ] No Apple font, icon, wallpaper, sound or trademark is reproduced
- [ ] Any named Apple motion curve is replaced by a spring or labelled as the project's own tuning
- [ ] Quotations attributed to Jobs have a dated primary source
- [ ] Type, colour and motion degrade for large text, increased contrast and Reduce Motion
- [ ] Marketing patterns copied from apple.com keep the restraint and drop scroll-jacking
