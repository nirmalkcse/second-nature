# Stories told by scrolling

*How to plan, build and test a page where scrolling moves a story on: one sentence, scenes, holds, words, phones, loading, and the many cases where an article is better.*

The mechanics are elsewhere and are not repeated here: never taking the scroll and sticky scenes in [../immersion.md](../immersion.md), smooth scrolling in [../scrolling.md](../scrolling.md), frame budgets in [smoothness.md](smoothness.md). Shots and cuts are in [film.md](film.md). The code is `assets/story.js`. The demo is `demo/letter.html`: a letter crosses Ireland in one night, in eleven scenes, as a scroll and as a film.

Grades: **A** several controlled studies agree. **B** one good study, or a few that partly agree. **C** practice written down by people who do it. **D** opinion. Other marks: (convention), (estimate), (tested) in the demo.

## Contents

1. When to use it, and when not
2. What research says
3. One sentence, then beats
4. Holds: stops that are real
5. Pace: how much scrolling for one idea
6. The storyboard
7. Words and pictures
8. What the reader controls
9. Getting out, coming back
10. Phones first
11. The follower
12. Segues for a scroll
13. Layers, and pages of a flip-book
14. Loading order
15. Performance
16. Access
17. The same story as a film
18. Code
19. Testing
20. Sources
21. Checks

## 1. When to use it, and when not

| Use it when | Use an article, a page of charts or a film when |
| --- | --- |
| Order matters: each step only makes sense after the last | People come to look something up |
| One picture changes, and the change is the point | Each picture stands alone: stack them |
| There is a journey, a process, a before and after, a zoom from large to small | The movement would only decorate |
| People will read it once, with time | They come back daily, or are in the middle of a task |
| You can afford to make every scene well | You have good material for two scenes and need eight |

The Pudding gives the same test for phones: keep the scrolling only if the transitions carry meaning, such as time or place, otherwise stack the pictures (C, Samora 2017).

**The strongest reason against it is cost.** One scene of this kind takes as long as a page of an ordinary site. Six good scenes beat fourteen thin ones.

## 2. What research says

The honest summary: scrolling stories please people and keep them; they are not reliably shown to teach better than plain text with good pictures.

| Finding | Study | Grade |
| --- | --- | --- |
| Pictures that change with the story, and feedback about where you are, raised engagement. Whether people clicked through steps or scrolled made no clear difference | McKenna et al. 2017: 80 stories analysed, then 240 people | B |
| A slideshow was understood better than one long vertical page, and links between text and chart raised engagement | Zhi, Ottley, Metoyer 2019, 180 people | B |
| A scrolling story and a video were remembered better than audio and, in part, than text. Text gave most for the time spent | Schneiders 2020, 381 people | B |
| A privacy policy told this way felt clearer and more engaging than plain text, with less effort; understanding about the same | Méndez and Such 2026, 454 people | B |
| Long scrolling text hurt understanding, most for people with less working memory | Sanchez and Wiley 2009 | B |
| Readers take the picture's movement as an interruption when it surprises them while they read | Bostock 2014 | C |

What to take from it:

- **Tie words to pictures** (point at the thing, name it, colour it). That is the best supported part.
- **Give clear steps.** The slideshow's advantage is probably its clean pieces, and holds give a scroll the same (inference, D).
- **Do not promise better learning.** Promise a better hour.
- **Offer the text.** It is the fastest way through for those who want only that.

## 3. One sentence, then beats

Write the sentence first: *who* wants *what*, what is in the way, how it ends. If you cannot, the page has a topic and no story, and scrolling will not help.

> A father's letter must reach his daughter before her boat sails at twenty to nine.

That sentence decides everything after it. It has a clock, so time is always on the screen. It has a place to reach, so the line of stops is a journey. It has an end that is not certain.

Then the beats. A beat is one change in what the reader knows. Test each one with three questions:

1. What do they know after it that they did not before?
2. What is the one thing to look at?
3. If it is cut, is anything lost? If not, cut it.

**The shape** (convention): a scene that sets the question; a run of short scenes that move; one wide, slow one in the middle where people breathe; the ending, longer than feels right. In the demo the last scene is a page of handwriting that stands still, and it gets the longest time.

**What the reader feels** should be named for each scene in one word, and no two neighbours should share it: *quiet, small, wide, enclosed, free, exact, huge, ordinary, near, open, close*. If four in a row are "impressive", the page is a showreel.

## 4. Holds: stops that are real

**Feels like:** being allowed to look. **Borrowed from:** a guide who stops walking before speaking.

A scene that moves with every pixel of scroll has no moment when it is finished. People stop anywhere, mostly between two good pictures. So give each scene three parts:

| Part | What happens | Share of the scene |
| --- | --- | --- |
| Arrive | The picture gets to its best place and slows to nothing | 30 to 40% |
| Hold | The page scrolls, the picture stands, the words are read | 40 to 50% |
| Leave | It begins to move towards the next thing | 15 to 25% |

(estimate; tune by hand.) The moves on both sides must end at rest, or the edge of the hold feels like a bump. `pace()` does this.

- Links, arrow steps and stills all land on the hold. Its picture is the one you would print.
- During a hold something small may stay alive if scrolling drives it: steam, a clock hand. It tells people the page has not stuck.
- **Snap** onto a hold only from close by, only after the page has come to rest, and drop it at the first touch. Off by default. It helps on trackpads with a slide-like story, and annoys everywhere else (D).

## 5. Pace: how much scrolling for one idea

There is no agreed number, and no study that sets one. These are starting points in heights of the window (estimate, tuned in the demo).

| Scene | Screens |
| --- | --- |
| One picture, one line of text | 0.8 to 1.2 |
| A picture that must change in view | 1.2 to 2 |
| A segue | 0.4 to 0.7 |
| A chart with a new mark to learn | 1.5 to 2.5, in two holds |
| The whole | 8 to 20. Past that, chapters |

- One notch of a common mouse wheel is about 100 to 120 px, so a screen of 900 px is eight notches. A caption that stands for half a screen gets four.
- A flick on a phone crosses one to three screens. **Every scene must be readable after a flick lands in it**, and nothing may need to have been seen on the way.
- Reading: `readingTime()` gives half a second for the glance and 200 words a minute. Fifteen words need 5 s. Captions over 30 words belong in an article.
- Even pace is dull. Give the slow scene twice the scroll of the quick one. The demo runs from 0.8 screens (a date stamp) to 1.7 (the train).
- The Pudding says short: a few steps, then move on (C).

## 6. The storyboard

Make it on paper before any code. One row for each scene. If a cell is empty the scene is not ready.

| | Example from the demo |
| --- | --- |
| Name and address | `#delivery` |
| The reader learns | It is morning and the letter is in the bag |
| Feels | Ordinary |
| Look at | The front wheel, then the man |
| Picture at the hold | Side view, whole bicycle, one lit window |
| Moves | Camera draws back from the wheel |
| Words | "Dún Laoghaire, first delivery." (3 words) |
| Comes from | The moon, by shape |
| Goes to | The fanlight over a door, by shape |
| Screens, seconds | 1.35, 10 |
| On a phone | Same, further back, wheel in the lower half |
| As a still | The hold |

Then make a **rough of all scenes in grey boxes** and scroll it on a phone. Most stories lose a third of their scenes at this point, and it costs an afternoon rather than a month.

## 7. Words and pictures

- **One place for words.** Captions that jump around make the eye search each time. Hold one spot per screen size, and let one caption leave before the next arrives. (B for guided attention, [../perception.md](../perception.md).)
- **Picture first, words after,** by a tenth of the scene. A caption that arrives with a moving picture is not read.
- **Say what cannot be seen.** Not "a van on a road" but "the last van for Cork goes with it".
- **Darken under the words in the picture itself,** as a lighting choice, instead of putting a box there. Then measure contrast on the brightest frame of the scene.
- **Real text.** It must be found by find in page, selected, translated and read aloud. Text in a canvas is a drawing.
- Name the unit, the place and the time in the same way each time.

## 8. What the reader controls

| Gesture | Must do |
| --- | --- |
| Scroll, any device | Move the page by the native amount. The story reads the position and never sets it |
| Scroll back | Run the story backwards to the same pictures |
| Stop | Stop. A page that goes on moving after the hand has left is a film they did not ask for |
| Space, Page Down, arrows, Home, End | What they always do |
| A dot, a chapter name | Cut to that scene's hold, with no ride through what lies between |
| Play | Run as a film; any touch takes it back |

Bostock's rule is still the best: fast, in small steps, and reversible (C). Steppers and swipes that replace scrolling hide content and break habits (C, The Pudding), though people understand clear steps well (section 2). Holds give both.

## 9. Getting out, coming back

- **The footer and the site's own menu stay reachable** at any point. A story is not a tunnel.
- **An address for each scene** (`#pier`), changed with `replaceState` so the back button leaves the story in one press. A click on a scene link is a real link and does make a step in the history.
- **A link lands on the hold,** even before any script has run: set `scroll-margin-top` in the page, as story.js does.
- **Coming back** restores the scroll, so the scene is drawn from the position alone. Never from "what played before".
- **Show how long it is.** A line with stops tells people what they are in for.

## 10. Phones first

- Compose the tall picture first. Things in a wide picture stand side by side; in a tall one they stand above each other. **Move the camera per shape of screen**; do not crop. In the demo each scene has two camera positions and blends between them by the ratio of the window.
- Heights: `svh` for lengths and for anything that must be seen, `lvh` for the picture behind. The address bar then slides away and nothing changes size. Avoid plain `vh` in measurements (C, The Pudding, same reason).
- Captions in the lower third, above the thumb and above the home bar.
- No hover, no tooltips. Assume nobody finds them (C, Tse, *New York Times*, 2016).
- Turning the phone keeps the same scene in view.
- Fewer layers, fewer pixels. See [smoothness.md](smoothness.md).

## 11. The follower

Wheels move in jumps. Drawn straight, the picture jumps too. A damped follower smooths it: the picture closes half of the gap every 0.07 s, on top of native scrolling.

| Half-time | Feels |
| --- | --- |
| 0 | Exact, rough with a wheel. Right for sliders and data |
| 0.05 to 0.08 s | Solid with a little weight. The default |
| 0.12 to 0.2 s | A heavy camera. Lag is visible on a trackpad |
| Over 0.25 s | Broken |

The usual `x += (goal - x) * 0.1` gives a different feel at 60 and 120 Hz. `chase()` solves the motion exactly, so 30, 60, 120 and 240 frames a second give the same place (tested, `tests/story.test.mjs`). It carries speed as well, so it neither starts nor stops with a jerk. It ends: when the picture has arrived the loop stops.

## 12. Segues for a scroll

A cut on a page happens where the reader puts it, sometimes slowly and sometimes backwards. So a segue must look right at *every* point, at rest, in both directions.

| Segue | Feels | Scroll it when | Cost |
| --- | --- | --- | --- |
| `match` | Of course | Two scenes share a shape. The best one there is | Two scenes ready at once |
| `pass` | Travelling | Something can cross close by: a wall, a tree, steam | One clip |
| `hole` | Going in | A door, a window, an eye | Large layers |
| `whip` | Meanwhile | The next thing happens at the same time | Needs streaks |
| `blinds`, `doors`, `iris` | A stage, a wink | The story is playful or period | One clip |
| `light` | Time has passed | Evening, waking, memory | Almost nothing |
| `cut` | New sentence | Always allowed | Nothing |

**How a match works.** Each scene has one shape with a middle, a size and a turn. Take a shape S that travels from the one to the other, slow at both ends. Move the outgoing picture so that its shape lies on S; halfway, show the incoming picture with *its* shape on S. At the join the shape has the same place, size and speed, so the eye stays on it. Growth goes by equal ratios.

Rules found by making ten of them (tested):

- **Same direction of growth.** A lamp that is large in A and small in B makes the camera seem to back off. Match glow to glow, so the sizes are close.
- **Same place in the frame,** within about a quarter of its width, or the movement is a lunge.
- **Something else must differ a great deal**: light, distance, warmth. A match between two similar pictures looks like a fault.
- **No words in the middle.** Take captions out before the shape moves.
- **One kind of segue per story,** with at most one exception that means something. The demo goes through steam once, where the train leaves the hill.

Fallback: a plain cut. Reduced motion always gets it.

## 13. Layers, and pages of a flip-book

**True parallax.** A layer four times as far away moves a quarter as much, and barely grows when you come closer. `parallax(camera, depth)` gives both. Two rules: only one or two layers nearer than the subject, and no layer may move against the scroll. Feels like depth from a train window. Skip it when the subject is flat, such as a map or a page. In one study two of the 43 people given a page with parallax had motion sickness (Frederick et al. 2015, B).

**Flip-book.** `flip(p, count, holds)` picks one of a row of pictures. For drawn change, 8 to 24 pages, with key pages held for several turns. Feels made by hand. Cost: every page decoded before the scene, so keep them small.

## 14. Loading order

1. The words, the first still and the frame of the page. It must read as an article now.
2. The code for the story, and the first scene only.
3. The scene after it. Then the rest, one at a time, in gaps.
4. Sound, only if asked for.

- **Measure the first picture**, not the loader. In the demo it is drawn about 1.1 s after opening on a loaded desktop machine; shapes are made in a worker so that scrolling answers meanwhile (tested).
- No loading screen with a percentage. If something is late, the still stands in.
- Never let heights depend on what is loading. All lengths are known from the plan.
- `loading="lazy"` for stills that only print or fallback will use.

## 15. Performance

- Draw only when the scroll or the film moved. **At rest nothing runs.**
- Read sizes on resize, never inside a frame. Write once a frame.
- A scene that is not in view costs nothing: `visibility: hidden` with `content-visibility: hidden` for DOM scenes, no draw calls for canvas scenes.
- Warm up: compile shaders, decode images and upload textures before the scene that needs them ([smoothness.md](smoothness.md), section 7).
- Limit the canvas to about 3.5 million pixels (estimate). Texture hides the difference better than people expect.
- CSS scroll timelines take a progress bar off the main thread. Use them for single simple things, with a script fallback.

## 16. Access

- **Without script** the page is an article with a picture for each scene. Write the markup that way and build on it.
- **Reduced motion is a designed version**: one still for each scene at its hold, plain cuts, all captions of the scene at once, and nothing plays by itself.
- **Screen readers** get headings or times, captions in reading order, and one description for each picture. The canvas has a name and is not read out frame by frame. Do not announce scene changes; reading order already does it.
- **Keyboard:** the scene list is a list of links. Arrow keys step inside it. Focus on a link inside a scene brings that scene into view.
- **Film mode** has a visible pause (WCAG 2.2.2) and is never started by the page.
- **Flashes:** no cut pattern faster than three a second (WCAG 2.3.1).
- **Print** gives the stills and all the words.

## 17. The same story as a film

If every picture depends only on a number of seconds, the story can be played, scrubbed, linked and exported. So plan both lengths for each beat: screens *and* seconds. `plan()` keeps them on one line, so pausing the film leaves the page exactly where it is.

It also gives a film for people who cannot scroll for long, a poster for sharing, and one source for both ([film.md](film.md), section 16).

## 18. Code

```html
<main id="tale">
  <div data-stage><canvas role="img" aria-label="The scenes, drawn"></canvas><nav></nav></div>
  <section data-scene id="dusk"><div data-frame>
    <img data-still src="dusk.webp" alt="A van on a wet road at sunset">
    <p data-words="0.1 0.8"><time>7.27 pm</time> The last van goes.</p>
  </div></section>
  <!-- more sections -->
</main>
```

```js
import { story, between, align } from './story.js';

const film = story(document.querySelector('#tale'), {
  scenes: [
    { id: 'dusk', name: 'Dusk', segue: { kind: 'match', screens: 0.5, seconds: 1.3 },
      beats: [{ to: 0.6, screens: 0.5, seconds: 4 }, { screens: 0.4, seconds: 3 }, { to: 1, screens: 0.2, seconds: 1 }] },
    { id: 'night', name: 'Night' },
  ],
  list: document.querySelector('nav'),
  onFrame({ index, p, cut, q, seconds }) { draw(index, seconds, cut, q); },
});
playButton.onclick = () => film.toggle();
```

With pictures in the page instead of one canvas, put a `[data-picture]` in each scene and name the shapes by selector: `segue: { kind: 'match', from: '.sun', to: '.clock' }`. Everything else is done for you.

## 19. Testing

1. **Scroll it badly**: one flick to the end, back up, stop in the middle of every segue, drag the scrollbar.
2. **Stop at ten random places.** Would you print at least seven of them?
3. **Give it to three people on their own phones** and say nothing. Watch the thumb. Where it stops and goes back, they missed something. Where it speeds up, cut.
4. Ask each to tell you the story in a sentence. Compare with yours.
5. Reload halfway, share a link to scene five, press back, turn the phone, search the page for a word, print.
6. `node scripts/film.mjs page.html` for late frames, rest and pause.
7. A contact sheet of every hold and both sides of every cut, at 1440 and 390 px, looked at together. This finds more than an hour of scrolling (tested).

## 20. Sources

McKenna, Henry Riche, Lee, Boy, Meyer, "Visual Narrative Flow", *Computer Graphics Forum* 36(3), 2017, doi 10.1111/cgf.13195 · Zhi, Ottley, Metoyer, "Linking and Layout", *Computer Graphics Forum* 38(3), 2019, doi 10.1111/cgf.13719 (the paper, read December 2026: 180 people) · Schneiders, *Media and Communication* 8(1), 2020 · Méndez, Such, "Scrollytelling as an Alternative Format for Privacy Policies", CHI 2026, doi 10.1145/3772318.3790704 (abstract read) · Sanchez, Wiley, "To Scroll or Not to Scroll", *Human Factors* 51(5), 2009 · Frederick, Mohler, Vorvoreanu, Glotzbach, "The Effects of Parallax Scrolling on User Experience in Web Design", *Journal of Usability Studies* 10(2), 2015 · Bostock, "How to Scroll", 2014, bost.ocks.org/mike/scroll · Samora, "Responsive scrollytelling best practices", The Pudding, 2017, pudding.cool/process/responsive-scrollytelling · Tse, "Why we are doing fewer interactives", 2016 (talk, slides read) · NN/g, "Scrolljacking 101", 2023 · WCAG 2.2, 2.2.2 and 2.3.1.

## 21. Checks

- [ ] The story fits in one sentence, and the page has the clock or the goal from that sentence in view
- [ ] Every scene has a hold, and its picture is worth printing
- [ ] No scene shares its feeling with its neighbour
- [ ] Native scrolling, back and forth, with nothing moved by the page unasked
- [ ] Words stand in one place, are real text, and are gone before a cut
- [ ] Every cut was looked at just before, at and just after the join, on a desk and a phone
- [ ] Links, back, reload, find, print and turning the phone all work
- [ ] It reads as an article without script, and as stills with reduced motion
- [ ] Nothing runs at rest
- [ ] Three people told the story back
