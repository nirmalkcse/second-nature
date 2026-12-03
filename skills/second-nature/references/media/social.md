# Social media

*How to design posts, carousels, stories, short vertical video, thumbnails and profile assets that are seen in a moving feed, read at thumbnail size, and kept consistent at volume, with dated specs for ten platforms.*

This file is the format and craft layer for social channels. Art direction, crops, text over images and alt text in general are in [../imagery.md](../imagery.md); the video pipeline, caption tooling and export are in [../video.md](../video.md); motion pieces (title cards, lower thirds, kinetic type, loudness) in [motion-graphics.md](motion-graphics.md); shooting the pictures in [photography.md](photography.md); the brand rules a template system obeys in [brand-guidelines.md](brand-guidelines.md). Paid placements, ad disclosure and the law are in [advertising-email.md](advertising-email.md). Not covered: community management, posting schedules and algorithms.

## Contents

1. How a feed is read
2. The thumb-stopping frame
3. Hierarchy at thumbnail size, and text in images
4. Carousels as sequences
5. Stories and short vertical video
6. Thumbnails
7. Profile and cover assets
8. Templates and series systems
9. Accessibility on social
10. Specs by platform
11. Mistakes
12. Checks

## 1. How a feed is read

A feed is scanned with the thumb moving. The person does not decide to look at a post and then read it; the post has to earn the pause first, and it gets a fraction of a second to do so.

What is measured, and how far to trust it:

- **The gist of a picture arrives almost at once.** People can detect whether a rapidly shown picture matches a described scene at presentation times as short as 13 ms per picture (Potter et al. 2014, *Attention, Perception, & Psychophysics*). Grade **B**: replicated laboratory work, but a lab sequence is not a feed. The design consequence holds: the image is judged before any word is read.
- **Attention per ad impression in feeds is short.** Amplified Intelligence's measurements, reported by Mi3, put average active attention at about 2.4 to 2.8 s per impression across four platforms, with Snapchat at 7.8 s and YouTube just over 6 s in a Snapchat-supported study (reported). Grade **B/C**: vendor-funded measurement with its own method, not independently replicated.
- **A brand cue can register in about 1.5 s of active attention** when the asset is already familiar to the viewer (VCCP Media and Amplified, *Hacking the Attention Economy*, 2025, reported). Grade **C**: a headline finding from a vendor study. Use it as a reason to put a well-known brand cue in the first frame, not as a number to design to.

What follows for the designer:

- **Design the pause, then the read.** The first job is one shape, face or colour field the eye stops on; the second is one line that says why it matters (convention).
- **Assume no sound.** Platforms autoplay muted in many contexts; Meta lists captions as "optional, but recommended" on every video placement (Meta Ads Guide, read 2026-12-03).
- **Assume a small, cropped, overlaid view.** Every feed shows the post smaller than it was made, crops it on the grid or in a preview, and lays interface over full-screen vertical media (section 5).

## 2. The thumb-stopping frame

The frame that stops a scroll is usually simple, not busy. It differs from its neighbours in the feed, and it can be understood in one look.

| Lever | Use it like this | Why |
| --- | --- | --- |
| One subject | One person, one object or one word-shape fills most of the frame | A single figure is found at once; three compete for the same instant |
| Figure and ground | Strong lightness contrast between the subject and the background | Lightness separates at small sizes and in greyscale; hue alone does not ([../color.md](../color.md) section 3) |
| A face, looking | A face at a readable size, ideally with eye contact or a clear gaze direction | Faces draw early fixations in free viewing (Cerf et al. 2008, grade **B**) |
| Contrast with the feed | Colour, scale or composition the surrounding posts do not use | The pause comes from difference; a post that matches the platform's average look blends in (convention) |
| An open question | A visible action half done, an unexpected pairing, a number without its context yet | Curiosity earns the second look (convention, grade **C**) |
| Brand in frame one | The brand's most familiar asset (colour, character, shape) visible in the opening frame | Recognition needs a known cue early (section 1; Romaniuk's distinctive assets, see [advertising-email.md](advertising-email.md) section 4) |

Rules:

- **Decide the subject before the layout,** and store its focal point so every crop keeps it ([../imagery.md](../imagery.md) section 9).
- **Do not borrow the platform's interface look** (fake play buttons, fake notifications, fake system dialogs). It stops the thumb by deceiving it, and the person who taps feels tricked ([../writing.md](../writing.md) section 16).
- **Real over stock.** A generic stock photograph is the image most like everyone else's, so it stops nobody ([../imagery.md](../imagery.md) section 3).

## 3. Hierarchy at thumbnail size, and text in images

A 1080 px wide post is seen at about 375 pt wide on a phone, and smaller still in grids, previews and search results. Design at the upload size; judge at the display size.

- **Preview at real size.** View the artboard at 100% on a phone, and at about 30% for the profile grid. If the subject and the main line do not read there, they do not read (convention).
- **Three levels at most.** Subject, one line, and the brand. A fourth level is a caption, which belongs in the caption field.
- **Text on the image: few words, large.** Aim for one line of up to about seven words on a feed image; set it so its cap height is at least about 4% of the frame height (estimate). The rest belongs in the caption, where it can be read by screen readers, translated and searched.
- **Live text over baked-in text** wherever the platform offers it (captions, alt text, titles), because text inside the pixels cannot be resized, translated or read aloud.
- **Contrast you can measure.** Text over an image needs 4.5:1 against the worst area beneath it, or 3:1 for large text (WCAG 2.2, SC 1.4.3); use a scrim or a solid panel ([../imagery.md](../imagery.md) section 9).
- **The old 20% text rule for Facebook ads is retired** (reported); the reason it existed still holds: small text in a feed image is not read.
- **Export sRGB.** Threads converts non-sRGB images to sRGB (Threads API overview), and other platforms behave similarly in practice; a Display P3 export can shift and dull after conversion (convention).

## 4. Carousels as sequences

A carousel is a short sequence, not a stack of separate posts. It works when each card earns the next swipe.

| Card | Job | Rule |
| --- | --- | --- |
| 1. Hook | Stop the scroll and promise something specific | The claim or question in a few large words; a visual cue that there is more (a shape crossing the edge, a numbered "1/6") |
| 2 to n−1. Body | Deliver one idea per card | One point, one image or diagram, the same grid on every card |
| n. Payoff | Pay off the hook's promise, then ask for one action | The answer, the summary or the result; one call to action; the brand |

Rules:

- **One idea per card.** A card with two points is read for neither; split it (convention).
- **Design the set as one long canvas,** cut into equal panels, so a shape or line crosses each gutter and invites the swipe (convention).
- **Keep one ratio for the whole set.** On Instagram all cards take the ratio of the first (reported). Pinterest carousels take 2 to 5 cards at 1:1 or 2:3; Threads allows 2 to 20 items (platform pages, section 10).
- **Fixed positions.** The title, page count and brand sit in the same place on every card, so the eye only reads what changes.
- **The hook must survive alone.** Most people see only card 1 in the feed and the profile grid.
- **LinkedIn document posts** read like slides on a phone: design pages at 4:5 or 1:1, one idea per page, body text no smaller than about 24 pt on a 1080 px page (convention; LinkedIn's document limits were not confirmed this session). Deck craft is in [presentations.md](presentations.md).

## 5. Stories and short vertical video

Full-screen 9:16 is the shared shape of Instagram Stories and Reels, Facebook Stories, YouTube Shorts, TikTok, Snapchat, Pinterest full-bleed media and WhatsApp Status. Platform interface sits on top of it.

**Safe zones** (what the platforms publish, as of 2026-12-03):

| Platform | Keep text and logos out of | Source |
| --- | --- | --- |
| Instagram Stories and Reels ads | Top 14%, bottom 35%, 6% each side | Meta Ads Guide |
| Pinterest full-bleed 1080 × 1920 | 270 px top, 65 px left, 195 px right, 440 px bottom | Pinterest Help, product specs |
| TikTok in-feed ads | Varies with orientation, caption length and add-ons: use TikTok's downloadable templates | TikTok Ads Help, via search snippet (page refused the fetcher) |
| Snapchat full-screen | 150 px top; bottom figure varies by ad type (330 px is widely reported) | Third-party guides only (unverified); use the Safe Zone toggle in Snap Ads Manager |

- **Lay the platform's overlay template over the artboard first.** Margins differ by platform and by ad type, and they change.
- **One master, built to the strictest zone.** Keep every word inside the intersection of the zones you will publish to, then derive 4:5 and 1:1 from the centre (convention).
- **The first second carries the message.** Subject and claim in frame one; no slow logo build, no black lead-in. Many viewers leave before second two (section 1).
- **Captions by default.** Burn them in for platforms that ignore caption files, and upload a caption file where the platform accepts one ([../video.md](../video.md) section 7). Place captions above the bottom zone, at most two lines, broken at phrase boundaries.
- **Text holds long enough to read twice:** about 0.3 s per word plus 1 s (convention; timing rules in [motion-graphics.md](motion-graphics.md)).
- **Reels also show as a centre crop** in the feed and on the grid, so keep the subject and the words in the middle (convention).
- **Shoot or design vertical first.** A 16:9 master cropped to 9:16 loses the subject or leaves the words in the overlay.

## 6. Thumbnails

A YouTube thumbnail does the same job as a book cover in a shop: it is most of the decision to click.

- **Size:** upload 3840 × 2160 for videos (minimum width 640 px) and 2160 × 3840 for Shorts, JPG or PNG up to 50 MB (YouTube Help 72431, as of 2026-12-03).
- **Vertical video, vertical thumbnail.** On the home, explore and subscription pages, a vertical video whose custom thumbnail is 16:9 shows an auto-generated 4:5 thumbnail instead (YouTube Help 72431), so give vertical videos a 9:16 thumbnail.
- **Read at list size.** One face or one object, three words or fewer, high lightness contrast; check it at about 168 px wide (convention, consistent with [../video.md](../video.md) section 13).
- **Clear bottom right.** The duration badge sits there (convention).
- **The thumbnail must be true to the video.** A frame, face or claim that does not appear in the video costs trust on the first view and the next click (honesty rule; [../writing.md](../writing.md) section 16).
- **A series look.** Same type, same position for the words, same colour treatment across a channel, so the channel is recognised in a mixed list (section 8).

## 7. Profile and cover assets

Profile pictures are seen as small circles beside every post; covers are cropped differently on every screen.

- **Profile mark:** the symbol, not the full lockup with words, centred with clear space so the circular crop does not cut it. YouTube renders the profile picture at 98 × 98 px (YouTube Help 10456525); test at 32 px, the size it is often seen beside a comment (estimate). Mark rules are in [../identity.md](../identity.md) section 4.
- **Covers are crops.** YouTube's banner is 2560 × 1440 but only the centre 1235 × 338 is safe on every device (YouTube Help 10456525). Facebook shows the cover at different ratios on computers and phones (Facebook Help 125379114252045). Put everything that matters in the centre and let the edges be image.
- **The profile photo covers part of the cover.** On X it overlaps the header's lower left (X Help, via search snippet); on LinkedIn it overlaps the profile background (convention: check the live layout). Keep that corner empty.
- **One profile mark across platforms,** so the account is recognised wherever it appears (convention).
- **Covers can work.** A cover can carry the current campaign, a launch date or the posting series, refreshed on a schedule; a stale cover with last year's event says the account is not tended.

## 8. Templates and series systems

A brand that posts daily cannot design every post from scratch, and should not: recognition comes from repetition of a few fixed things. Build a system that a non-designer can fill without breaking it ([../identity.md](../identity.md) section 10; governance in [brand-guidelines.md](brand-guidelines.md)).

| Fixed (every post) | Flexible (per post or per series) |
| --- | --- |
| Type family and two or three sizes, the grid, the brand position, the caption style, one or two signature colours, the photo treatment | The image, the accent colour per series, the layout variant (from a set of four to six), the copy |

Rules:

- **Name the series.** A recurring format ("Tuesday tip", "Case in one card", "Behind the bench") gives people a reason to expect the next one and gives the team a brief (convention).
- **Few templates, many uses.** Four to six layouts cover most posting calendars: quote, single image with line, data point, carousel cover, carousel body, announcement (estimate). More layouts dilute recognition.
- **Lock what must not move.** In the template tool, lock the brand position, margins and type styles; leave only the image and text fields editable.
- **Text fields with limits.** Each text box states its maximum characters, so copy is written to fit rather than shrunk to fit.
- **Test the template with the worst content:** the longest name, a dark photo, a light photo, a translation 30% longer than the English ([../internationalization.md](../internationalization.md)).
- **Check the grid view.** Nine posts in a row on the profile should look like one account; alternating series can make a pattern, but never rely on a grid that splits one image across tiles, since the grid crop changes (reported: Instagram moved its grid to a taller crop in 2025; not confirmed on Instagram's own page).
- **Volume does not excuse dishonest images.** Generated or retouched images in a series follow the disclosure rules in [../imagery.md](../imagery.md) section 8.

## 9. Accessibility on social

Social posts are content: the same rules apply as on the web, and the platforms give the fields to meet them.

- **Alt text on every informative image.** Instagram offers it under Advanced settings, Write alt text (Instagram Help, via search snippet); X allows image descriptions up to 1,000 characters, and none on video (X Help, via search snippet). Write the point, not the pixels, and include any words that appear in the image ([../imagery.md](../imagery.md) section 15).
- **Captions on all video with speech,** checked by hand; automatic captions fail on names, numbers and jargon ([../video.md](../video.md) section 7). WCAG requires captions for prerecorded audio in synchronised media (WCAG 2.2, SC 1.2.2).
- **Camel-case hashtags:** #DesignSystems, not #designsystems, so screen readers can pronounce the words and everyone can read them faster (convention; university accessibility guides such as CUNY and BOIA, grade **C**).
- **Hashtags and mentions at the end,** not mid-sentence, because screen readers read the symbols aloud and break the sentence (convention).
- **No meaning in emoji alone, and few of them.** Each emoji is read out by its name; a row of them is a long interruption (convention).
- **Contrast:** 4.5:1 for text in images, 3:1 for large text (WCAG 2.2, SC 1.4.3); check over the worst part of the image.
- **No flashing** more than three times in any one second in video or animated posts (WCAG 2.2, SC 2.3.1).
- **Plain characters.** Decorative "fancy" Unicode letters are read as maths symbols or skipped by screen readers (convention); use real bold only where the platform supports it.

## 10. Specs by platform

As of 2026-12-03. **Status:** **P** read on the platform's own page that day; **S** seen only in a search-result extract of the platform's own page (the page refused or did not render for the fetcher); **T** third-party guides only, not confirmed (unverified). Platforms change these without notice: open the source before a production run. Ad-only placements (Meta feed ads, Google, IAB) are in [advertising-email.md](advertising-email.md) section 7.

| Platform | Asset | Size (px) and ratio | Limits and safe area | Source | Status |
| --- | --- | --- | --- | --- | --- |
| Instagram | Feed photo, organic | Width 320 to 1080 kept; 1.91:1 to 4:5; upload 1080 × 1350 for 4:5 | Other ratios cropped | Instagram Help 1631821640426723 | S |
| Instagram | Feed photo, 3:4 | 1080 × 1440 | 3:4 profile grid reported since 2025 | Third-party guides | T |
| Instagram | Feed image, ad | 1440 × 1800, 4:5 (range 1.91:1 to 4:5, ±1%) | JPG, PNG; 30 MB; min width 500 | Meta Ads Guide | P |
| Instagram | Stories and Reels | 1440 × 2560, 9:16 | 14% top, 35% bottom, 6% sides; MP4, MOV, 4 GB | Meta Ads Guide | P |
| Facebook | Page cover | 851 × 315 recommended; min 400 × 150 | sRGB JPG under 100 KB loads fastest; crop differs on computer and phone | Facebook Help 125379114252045 | P |
| Facebook | Link preview (`og:image`) | 1200 × 630, about 1.91:1; min 200 × 200 | 8 MB; cached by URL | Meta for Developers, Sharing for webmasters | P |
| Facebook | Stories | 9:16 | Safe zone as Instagram (assumed) | Not read | T |
| LinkedIn | Profile background | 1584 × 396, 4:1 | JPG, PNG; under 8 MB | LinkedIn Help a568217 | S |
| LinkedIn | Company logo and cover | Logo 400 × 400 (min 268); cover 1512 × 256 | PNG, JPEG; 3 MB; keep cover detail off edges and lower right | LinkedIn Help a563309 | P |
| LinkedIn | Link post image | 1200 × 627, 1.91:1 | Under 200 px wide shows as small thumbnail | LinkedIn Help a563309 | P |
| X | Header and profile | Header 1500 × 500; profile 400 × 400 | JPEG, GIF, PNG under 2 MB; header may be cropped; photo overlaps lower left | X Help, profile photo upload | S |
| X | Post image, GIF, video | Video 1280 × 720, 720 × 1280 or 720 × 720; 1:3 to 3:1 | Image 5 MB; GIF 15 MB web; video 0.5 s to 20 min, 8 GB (longer for Premium) | X API media best practices | P |
| X | Alt text | n/a | 1,000 characters per image; none on video | X Help, add image descriptions | S |
| TikTok | In-feed ad | 9:16 recommended; min 540 × 960; 1080 × 1920 widely used (T) | Up to 500 MB; auction in-feed up to 10 min, reservation in-feed 5 to 60 s (9 to 15 s suggested); safe zone from TikTok's templates | TikTok Ads Help | S |
| YouTube | Video thumbnail | 3840 × 2160 (min width 640); Shorts 2160 × 3840 | JPG, PNG; 50 MB; vertical videos need a 9:16 thumbnail | YouTube Help 72431 | P |
| YouTube | Channel banner | 2560 × 1440 (min 2048 × 1152) | Safe 1235 × 338 centre; 6 MB | YouTube Help 10456525 | P |
| YouTube | Profile, watermark | Profile renders 98 × 98; watermark ≥ 150 × 150 | Profile 15 MB, no animated GIF; watermark under 1 MB | YouTube Help 10456525 | P |
| YouTube | Shorts, end screens | Shorts vertical, up to 3 min, max 1080p | End screen in last 5 to 20 s, up to 4 elements | YouTube Help 10059070, 6388789 | P |
| Pinterest | Standard Pin | 1000 × 1500, 2:3 | PNG, JPEG; 20 MB desktop, 32 MB app; taller than 2:3 may be cut | Pinterest Help, product specs | P |
| Pinterest | Full-bleed media | 1080 × 1920, 9:16 | Insets 270 top, 65 left, 195 right, 440 bottom | Pinterest Help, product specs | P |
| Pinterest | Carousel | 1000 × 1000 or 1000 × 1500 | 2 to 5 cards, 20 MB each | Pinterest Help, product specs | P |
| Threads | Image, video, carousel | Image ≥ 320 wide, ratio up to 10:1; video 9:16 recommended, ≤ 1920 wide | Image 8 MB, converted to sRGB; video ≤ 5 min, 1 GB; carousel 2 to 20; text 500 characters | Threads API overview (API limits; the app may differ) | P |
| Snapchat | Full-screen ad | 1080 × 1920, 9:16 | 150 px top clear; bottom 330 px reported; image 5 MB and video 1 GB reported | Third-party guides; Snap page 404 | T |
| WhatsApp | Status | Full-screen vertical (convention) | Video up to 90 s; status disappears after 24 h | WhatsApp Help Center FAQ | S |

Not confirmed this session and left out of the table: Instagram and LinkedIn profile picture upload sizes, LinkedIn document-post limits, TikTok organic and profile sizes, the X link-card crop, and Facebook Stories specifics.

Sources: Potter, Wyble, Hagmann and McCourt (2014); Cerf, Harel, Einhäuser and Koch (2008); Mi3 reports of Amplified Intelligence studies (2020, 2025); Meta Ads Guide and Meta for Developers; Instagram, Facebook, LinkedIn, X, YouTube, Pinterest, Snap and WhatsApp help centres; X API and Threads API documentation; TikTok Ads Help; WCAG 2.2; CUNY and BOIA hashtag guidance.

## 11. Mistakes

| Mistake | Why it fails | Instead |
| --- | --- | --- |
| Designing at 1080 px and never viewing at phone size | Text that looked large is unreadable in the feed | Preview at 100% on a phone and at grid size |
| The claim or logo in the bottom third of a vertical video | Captions, names and buttons cover it | Keep everything inside the platform's safe zone |
| A 16:9 master cropped to 9:16 by the platform | The subject or the words fall out of frame | Build vertical first, derive the rest |
| A paragraph baked into an image | Unreadable, unsearchable, silent to screen readers | One line on the image; the rest in the caption |
| A carousel whose first card says "Thread" or "Swipe" and nothing else | Card 1 is all most people see | A specific promise on card 1 |
| A thumbnail promising what the video does not contain | The click is lost trust, not a viewer | A frame and claim the video delivers |
| Twelve templates for one account | Nothing repeats enough to be recognised | Four to six layouts with fixed type, grid and brand position |
| Lowercase run-together hashtags | Screen readers mispronounce them | Camel case |
| Exporting in Display P3 | Colours shift after the platform's conversion | sRGB |

## 12. Checks

- [ ] The post was viewed at real phone size and at grid size, and the subject and main line read at both.
- [ ] There are at most three levels of hierarchy on the image, with the rest in the caption.
- [ ] Text on the image meets 4.5:1 (3:1 if large) against the worst area beneath it.
- [ ] Vertical video keeps all text and logos inside the platform's published safe zone, checked with its template.
- [ ] The subject and the claim are in the first second; the brand's known cue is in the first frame.
- [ ] Every video with speech has hand-checked captions placed above the bottom interface zone.
- [ ] Carousel card 1 makes a specific promise, each body card holds one idea, and the last card pays it off.
- [ ] Every card in a set shares one ratio, grid and fixed positions for title, count and brand.
- [ ] The YouTube thumbnail reads at about 168 px wide, is 9:16 for a vertical video, and shows only what the video contains.
- [ ] The profile mark survives a circular crop at 32 px, and cover content sits inside the safe centre.
- [ ] Every informative image has alt text, and hashtags are camel case and placed at the end.
- [ ] Each spec used was checked against the platform's page on the day of production, and the date is recorded.
