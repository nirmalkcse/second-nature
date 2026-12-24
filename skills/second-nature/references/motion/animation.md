# Animation craft

*Timing, easing, overshoot, anticipation, overlap, arcs, squash, holds and rhythm as decisions with numbers, for an interface, a brand film and a character.*

[../motion.md](../motion.md) decides whether an interface should move at all, and gives its springs and curves. This file is what an animator adds on top: how a thing moves so that people feel its weight, its material and its intent. Handmade time (twos, holds, boil, paper, rotoscoping) is in [stop-motion.md](stop-motion.md). Film edits, title cards and export are in [../media/motion-graphics.md](../media/motion-graphics.md). The code is `assets/choreo.js`; the demo is `demo/soup.html`.

## Contents

1. Choose the register
2. Timing and spacing
3. Choosing an ease
4. Weight
5. Overshoot and settle
6. Anticipation
7. Follow-through and overlap
8. Arcs
9. Squash, stretch and smears
10. Holds
11. Staging and secondary action
12. Exaggeration
13. Rhythm across a sequence
14. Stagger
15. Motion blur
16. Working method and code
17. What research supports
18. Reduced motion and cost
19. Sources
20. Checks

## 1. Choose the register

The same principle has a different size in each place. Decide the register first, then never mix two in one shot.

| | Interface | Brand film | Character |
| --- | --- | --- | --- |
| The person is | Waiting to act | Watching | Watching someone |
| A main move lasts | 150 to 350 ms | 0.4 to 1.2 s | As long as the thought |
| Overshoot | 0 to 3% (small parts to 8%) | 2 to 10% | 5 to 30% |
| Anticipation | None, or 40 to 80 ms on something the system starts by itself | 80 to 200 ms, 3 to 8% | 160 to 500 ms, 10 to 40% |
| Overlap between parts | 0 to 40 ms | 40 to 120 ms | 40 to 160 ms, more for cloth and hair |
| Squash | None | 2 to 6% at contact | 10 to 35% |
| Holds | The rest of the time | 0.5 s or more after each idea | 4 frames to several seconds |
| Seen | Hundreds of times | A few times | A few times |

All values are (estimate): starting points to tune by eye, consistent with the timings in [../motion.md](../motion.md).

## 2. Timing and spacing

**Timing** is when the poses happen. **Spacing** is how far the thing moves in each frame between them. Two moves with the same timing and different spacing are different acts: even spacing drifts, wide then narrow spacing arrives, narrow then wide spacing drops.

- **Set the poses and their times first,** as still pictures with jumps. If the story does not read as a slide show, easing will not save it.
- **Then set the spacing.** Look at the marks a point leaves on every frame, not at the curve. Bunched marks are slow, wide marks are fast.
- **Work in frames.** At 24 fps one frame is 41.7 ms. A change of two frames in a six-frame move is a third of the move, and people feel it.
- **Three speeds in every sequence:** something quick (3 to 6 frames), something normal (8 to 16) and something slow (24 or more). One tempo throughout is the most common reason a competent piece feels dead (convention).

| Feeling | Frames at 24 fps | In ms |
| --- | --- | --- |
| Snap, slap, blink closing | 1 to 3 | 40 to 125 |
| Flick, a card dealt | 4 to 6 | 165 to 250 |
| A hand reaching, a drawer | 8 to 14 | 330 to 580 |
| Turning to look | 10 to 16 | 415 to 670 |
| Something heavy starting to move | 16 to 30 | 670 to 1250 |

(estimate). A walk is commonly taught as 12 frames a step for a natural pace, 8 for a cartoon walk or slow run, 16 for a stroll (convention, after Williams, *The Animator's Survival Kit*).

**When to leave it out.** A frequent interface action has one timing: as short as it can be and still be read.

## 3. Choosing an ease

Do not start from a name. Ask three questions: what pushes it, what stops it, and has it a mind of its own?

| What happens in the world | Spacing | In code |
| --- | --- | --- |
| It is already moving when we see it, then stops | Fast, then slow | `sCurve(0, 0.9)` |
| A motor or a hand takes it from rest to rest | Slow, fast, slow, with the slow end longer | `sCurve(0.25, 0.8)` |
| It falls | Faster every frame, then a dead stop | `bounce(keep, count)`, or `sCurve(0.75, 0.02)` for one drop |
| It is thrown | Leaves at full speed; steady across, gravity up and down | Even `out` and `in` near 0.1, plus an `arc` |
| It is on a spring or a soft mount | Passes the mark and returns | `overshoot(percent, count)` |
| It decides to go | Back a little, then away | `anticipate(percent)` |
| It eases into place and stays alive | Nearly there early, then a creep | `settle(quick)` |
| It is time itself (a clock, a scroll) | Even | `linear` |

- **The two ends are separate choices.** How a thing leaves depends on what pushes it. How it arrives depends on what stops it. A symmetric ease says nothing about either, which is why it looks like software. `sCurve(leave, arrive)` takes the two as fractions, the same idea as influence handles in motion-graphics tools.
- **Ease between poses is per pose, not per clip.** In `keys()` each pose has its own `out` and `in`. A pose the body goes through without stopping is marked `through`, so speed carries across it.
- **Never ease into a collision.** Something that hits must still be at full speed on the frame of contact. Easing in before impact is the usual reason a landing looks soft.
- **Position, scale and opacity need not share an ease.** Opacity should be done in the first third.

## 4. Weight

**What the viewer feels:** how heavy it is, before they know what it is. **Borrowed from:** inertia. A heavy thing is slow to start, slow to stop, and changes its mind late. Lasseter (1987, "Timing") makes the same point with a giant and a small character.

- **Heavy:** long `out` (0.5 to 0.8), long total time, no overshoot in itself, but everything around it reacts. The floor, the table and the camera do the acting.
- **Light:** short `out`, early top speed, long drifting arrival, arcs that wander.
- **Weight shows at contact.** After a heavy landing: the thing stops dead in one frame, the surface gives by 1 to 3% for one or two frames, loose things nearby hop one or two frames later.
- **Fall times are not a matter of taste.** From rest, t = √(2h ÷ 9.81):

| Height | Seconds | Frames at 24 |
| --- | --- | --- |
| 10 cm | 0.14 | 3.4 |
| 50 cm | 0.32 | 7.7 |
| 1 m | 0.45 | 10.8 |
| 2 m | 0.64 | 15.3 |

- **Speed sets the size of the world.** To make a small thing on screen read as a large one, stretch its fall time by the square root of the scale. A model at one tenth size falls right when slowed about 3.2 times. A card that drops across a phone in 0.14 s reads as 10 cm tall.
- **Bounces:** the share of speed kept is about 0.8 for a lively rubber ball, 0.5 for a wooden block, 0.2 for a bag of flour (estimate). Height goes with the square, so 0.5 keeps a quarter of the height.
- **Lifting:** the effort is before the move. Reach, grip, a held frame, then a slow start and an acceleration.

```js
const drop = bounce(0.45, 3);            // drop.contacts: 0.402, 0.764, 0.927, 1 (tested)
film.add(box, [{ at: 0, y: -400 }, { at: 0.8, y: 0, ease: drop }]);
for (const c of drop.contacts.slice(0, -1)) film.cue(0.8 * c, thud);
```

## 5. Overshoot and settle

**What the viewer feels:** energy that had to go somewhere. **Borrowed from:** anything mounted on something springy. The amount says what it is made of. The count says how well damped it is.

| Material | Percent | Swings | Note |
| --- | --- | --- | --- |
| Stone, concrete, glass | 0 to 1 | 0 to 1 | A stop with no give; let the surface react |
| Wood | 3 | 1 | |
| Metal, thin | 4 | 2 | Quick; add a small, fast ring in rotation |
| Card | 5 | 1 | |
| Paper | 8 | 1 | Corners arrive last |
| Leather, felt | 7 | 1 | |
| Cloth | 14 | 2 | At the free edge only |
| Rubber | 25 | 3 | |
| Jelly | 30 | 4 | Also deform it |

(estimate; the numbers in `MATERIALS`.) Then correct for size: **halve the percentage each time the object doubles in width on screen.** Overshoot is seen as distance, not as a percentage: 5% of a 40 px button is 2 px, 5% of a full-width sheet is 70 px and looks like a mistake.

- **Under 2 px, leave it out.** Nobody sees it and it costs a longer animation.
- **A swing is the same share of the one before.** After a 10% first swing the second is 1%. If you want three visible swings, the first must be 25% or more. `overshoot()` follows this, so its curve is a spring's and not a drawing of one.
- **Overshoot rotation or a loose part, not the whole.** A sign that swings 4° on its nail while its nail stays still looks more real than a sign that slides past and returns.
- **Do not overshoot:** a value people read (a chart bar past its true height says something false), opacity, colour, text while it is being read, anything against a hard edge, anything opened by a tap many times a day.
- **Settle instead of overshoot** for calm brands: `settle(9)` is half way at 19% of the time and still creeping at the end (tested).

As CSS, with no script at run time. This is `cssEase(overshoot(8, 1))` as printed (tested), 24 stops, 328 bytes:

```css
.tag { transition: translate 420ms linear(0, 0.0063 1.67%, 0.0301 3.75%, 0.0683 5.83%, 0.1179 7.92%, 0.176 10%, 0.2401 12.08%, 0.517 20.42%, 0.6223 23.75%, 0.7186 27.08%, 0.8036 30.42%, 0.8679 33.33%, 0.9297 36.67%, 0.9736 39.58%, 1.013 42.92%, 1.0448 46.67%, 1.0653 50.42%, 1.0771 54.58%, 1.0799 58.75%, 1.0704 64.17%, 1.0273 76.25%, 1.0111 82.5%, 1.0019 90%, 1); }
```

## 6. Anticipation

**What the viewer feels:** that is about to go. **Borrowed from:** muscles: to push one way you first load the other. Its real work is to move the eye. Chang and Ungar (1993) used a small contrary movement in the Self interface so that objects which moved by themselves would not surprise people.

- **Size it by the action,** not by the object: 5 to 10% of the distance for an ordinary move, up to 40% for a leap (estimate).
- **Slow in, a hang, then go.** The hang (1 to 3 frames) at the far point is what reads as intent. `anticipate()` comes to a stop there before it turns.
- **The faster the action, the longer the anticipation.** A zip-off that lasts three frames needs half a second of wind-up, because the action itself is too fast to see.
- **Interfaces:** only for things the system starts: a tray about to empty, a card about to be dealt. Never in response to a press. The person already anticipated; a backward move after their tap is delay.
- **Leave it out** for falling, blown or hit things. They do not decide.

```js
const go = anticipate(8, { lead: 0.3, then: overshoot(4) });
film.add(cart, [{ at: 0, x: 0 }, { at: 0.9, x: 520, ease: go }]);
```

## 7. Follow-through and overlap

**What the viewer feels:** that it has parts, and some are loose. **Borrowed from:** ears, sleeves, cables, a lid after the pan has stopped. A thing whose parts all stop on the same frame is one solid block.

- **Find the driver.** One part moves first and the rest are pulled: hip, chest, shoulder, elbow, wrist, fingers. In a logo it is the letter that is hit.
- **Offset by one to three frames for each joint.** Lasseter describes feet leaving one or two frames apart, too quick to see separately and still missed when absent.
- **Drag, then pass, then settle.** While the root moves, the free end trails and points back at where it came from. When the root stops, the end carries on past it.
- **Longer, thinner and heavier-tipped means later.** `follow(chain, { lag, bounce, taper })`: lag 0.03 to 0.05 s for stiff parts, 0.08 to 0.12 for paper, tails and straps, 0.15 or more for cloth and water weed (estimate).
- **Interfaces:** the content of a sheet arriving 20 to 40 ms behind the sheet, a badge that tilts 2° as its row stops. One place, one time. Chains on lists are noise.

```js
const tail = follow(5, { lag: 0.09, bounce: 0.45 });
function frame(dt) { tail.update(body.angle, dt); parts.forEach((p, i) => { p.angle = tail.values[i]; }); }
// To scrub it, work the whole performance out once:
const swing = follow(5).bake((t) => bodyAngle(t), 14, { loop: true });   // swing(t, i)
```

**Cost:** five springs a frame, a few microseconds. Fixed steps of 1/120 s with the root interpolated keep 60, 90 and 120 Hz within 0.6° on a 90° swing (tested in `tests/choreo.test.mjs`).

## 8. Arcs

**What the viewer feels:** a living or thrown thing, not a printer head. **Borrowed from:** limbs turn about joints, and gravity bends every throw.

- **Bow the path** by 10 to 25% of its length for a hand, 5% for something heavy or guided, 0 for a mechanism (estimate). `arc: 0.2` on a pose bows the path into it upward for a move across, and to the right for a move up or down. A negative number bows it the other way.
- **A throw is a parabola:** steady across, gravity up and down. `keys()` bows as a parabola, so with an even ease it is a true one.
- **Track one point** (the nose, a corner, the tip) and look at its marks. A single frame off the curve is seen as a hitch.
- **Straight lines are a statement:** drawers, lifts, robots, precise tools, and most interface moves under 100 px.
- **Rotation makes its own arc.** Turning about a corner is usually better than moving and turning separately.

## 9. Squash, stretch and smears

**What the viewer feels:** softness, and speed. **Borrowed from:** flesh and rubber, and the streak a fast thing leaves on the eye.

- **The area never changes.** Shorter by k means wider by 1 ÷ (1 − k). `squash(0.2)` gives 0.8 and 1.25. In true 3D, spread it over two axes: 1 ÷ √(1 − k).
- **Stretch along the travel, squash on contact.** The order for one landing: stretched on the last frame in the air, round on the frame of contact, squashed on the next, back past round, round. Round on contact keeps the hit sharp.
- **Stretch follows the direction of travel,** not the object's own axis. `stretch(vx, vy)` returns a matrix that does this without turning the picture.
- **Amounts:** clay 18%, rubber 30%, card 2%, metal and glass 0 (estimate). A rigid thing shows impact by rotating, ringing or moving what it hit.
- **Leave it out** of interfaces, precise products, faces of real people, and logos (their proportions are protected).

**Smears.** When a thing moves more than about half its own size between two frames, people see two things, not one moving. Chang and Ungar report this as the cartoonists' rule for when blur must be added. In numbers: a 120 px card at 60 fps needs help above 3,600 px a second; a 500 px one at 24 fps above 6,000.

- One frame, two at most: `smear(points, dx, dy)` returns one outline that covers the jump, with the tail pinched.
- In paper, wood or clay it is a replacement piece. In 3D it is a stretched mesh or real blur (section 15).
- Never leave a smear on a hold. It is only right between two poses.

## 10. Holds

**What the viewer feels:** time to understand. Motion gets the attention, the hold uses it. Beginners fill every frame, and the audience has nowhere to look.

- **Shortest hold that reads:** about 4 frames at 24 fps (reported by several practitioners). A pose with a meaning: 8 to 16. A line of text: long enough to read twice ([../media/motion-graphics.md](../media/motion-graphics.md), section 1).
- **Stop motion can hold dead still,** because the texture and the light keep it alive. **Smooth digital motion cannot:** one frozen part beside moving ones looks like a crash. Use a **moving hold**: reach the pose, then creep another 1 to 3% in the same direction.
- **Hold after the action, not before it.** The strongest place is just after contact.
- **Interfaces:** the hold is the interface. Everything is at rest except what was asked for.

## 11. Staging and secondary action

- **One idea at a time.** If two things move, one is the subject and the other is quieter: smaller, slower, or later by at least 6 frames.
- **Where the eye is, the next thing starts.** End one move where the next begins.
- **Read it in silhouette.** Fill the shapes with black. If the action is not clear, turn it to profile.
- **Secondary action supports the first:** steam bending as the ladle passes, a coat settling as someone sits. Test: remove it. If the story changes, it was not secondary. If nothing is lost, leave it out.
- **Quiet the background for the action.** In the demo the hanging tools swing only when the ladle leaves or returns to the rail.

## 12. Exaggeration

Exaggerate the idea, not every channel. Find the one property that carries it (the lean, the pause, the speed) and push that by half as much again. Then look at it the next day and usually keep it.

- **The test is belief.** A tired walk may sink further than any real spine. It may not sink out of rhythm.
- **Push timing before poses.** A longer pause and a faster action is more, with nothing distorted.
- **Realistic pictures tolerate less.** The closer the rendering is to life, the smaller the push.
- **Interfaces:** at most one exaggerated moment, at a real event (first success, a finished run), skippable.

## 13. Rhythm across a sequence

- **Write it as a line of numbers first,** in frames: `12 move, 4 hold, 3 hit, 10 hold`. Read it aloud. If all the numbers are alike, change them.
- **Repeats accelerate.** Five equal chops are a machine. In the demo the gaps between the chops of the carrot are 6, 5, 5, 4 drawings, then the leek goes at an even 4: a person warming up.
- **Contrast before the event.** A quiet beat of 8 to 12 frames before the largest move makes it larger at no cost.
- **Land on beats, start before them.** With sound, contact falls on the beat and the wind-up runs ahead of it. Within 2 frames is felt as together (estimate).
- **Loops:** hide the join under something that covers the frame, or make the last pose the first with the same speed. In a loop no two cycles of different length should end together at the join.

## 14. Stagger

**What the viewer feels:** a cause passing through a group.

| Order | Says | Code |
| --- | --- | --- |
| By distance from a point | This was the cause: a press, a drop, a hit | `stagger(points, { by: 'distance', from: [x, y], total: 0.2 })` |
| Along a path | A wave, a queue, a cable | `by: 'path', path` |
| Reading order | A list being laid out | `by: 'reading', each: 0.03` |
| From the centre or edges | Opening, closing | `from: 'center'` |
| Seeded | Many separate wills: birds, popcorn, rain | `by: 'seed'` |

- **Limit the total, not the step:** 200 to 300 ms in an interface, 0.5 to 1 s in a film, whatever the count. With 40 items the step becomes a few milliseconds, which is right.
- **Bend it with an ease** so that the first few go alone and the rest in a crowd.
- **It does not help people follow objects.** Chevalier, Dragicevic and Franconeri (2014) found that staggering dots had a negligible or negative effect on tracking: it breaks common motion. Use it for feeling or cause. When people must see what went where (a sort, a filter), move everything together.

## 15. Motion blur

A film camera's shutter is usually open for half of each frame (180 degrees), 1/48 s at 24 fps. Motion without blur strobes; with too much it turns to fog.

- **When:** 24 or 30 fps film, or moves over half the object's size a frame (section 9). At 60 Hz and up, most interface motion needs none.
- **How:** draw several moments across the open shutter and average them. `shutter(canvas, draw, { angle: 180 })` picks one sample for each 2 px of blur, up to 16. Curves blur as curves, and a turning thing blurs more at its tip.
- **Cost:** one draw for each sample. Blur only the part that moves, in a small canvas. On a page, `filter: blur()` in one direction is not motion blur and is slow.
- **Angles:** 90 for hard, nervous action; 180 for normal; 270 to 360 for dreamlike (convention). Stop motion has none, and that is part of its look.

## 16. Working method and code

1. **Say the action in one sentence** with a verb that is not "moves": drops, peels, hesitates, snaps.
2. **Act it out and time it** with a stopwatch or a phone. Your guess will usually be too slow (convention).
3. **Block:** key poses only, held. Show this to someone.
4. **Breakdowns:** the pose between two keys that is not half way. It decides the arc, and which part leads.
5. **Ease and overlap,** pose by pose.
6. **Look at it in three ways:** full speed, frame by frame, and mirrored.

```js
import { timeline, overshoot, sCurve, stagger } from './choreo.js';

const film = timeline({ view: stage, still: 'served' });
film.add(card, [
  { at: 0,    x: 0, y: 0, r: 0, out: 0.6 },
  { at: 0.12, x: -10, r: -2 },                          // winds up
  { at: 0.55, x: 340, y: -20, r: 3, arc: 0.18, in: 0.6 },
  { at: 0.8,  r: 0, ease: overshoot(12, 2) },           // only the angle rings
]).label('served');
film.play();
film.redirect(card, { x: 0 });   // the person grabbed it: it turns round at its present speed
film.rejoin(card);               // and goes back to the film
```

`redirect` and `rejoin` are what make an authored sequence safe in an interface. `film.rate = 0.25` slows it for looking.

## 17. What research supports

| Claim | Grade | Evidence |
| --- | --- | --- |
| Slow in and slow out helps people follow moving points | B | Dragicevic et al. 2011: mean error 0.28 against 0.49 at constant speed and 0.65 for fast in and fast out, 12 people, clouds of dots, moves of 1 s |
| Changing speed and direction together makes a single dot look alive, more so when its long axis points where it goes | A | Tremoulet and Feldman 2000; repeated in later work |
| We read a person from a dozen moving points, and the feet carry much of it | A | Johansson 1973; Troje and Westhoff 2006. So plant the feet: no sliding |
| People can see how heavy a lifted box is from the lifter's motion alone | A | Runeson and Frykholm 1981: judged against real weight, slope 0.87. The length of the lift matters most (2005 follow-up) |
| Contact and reaction must be close in time to look like cause | A for the effect, B for the number | Michotte's launching effect: best up to about 70 ms; thresholds of roughly 100 to 200 ms by method. Keep reactions within 2 frames at 24 fps |
| Stagger helps tracking | D | Chevalier et al. 2014 found the opposite, or nothing |
| Anticipation makes an interface easier to follow | C | Proposed and used by Chang and Ungar 1993; we found no controlled test of it alone |
| Overshoot feels premium | C | Practice. No study found |

Physical realism is not the goal in an interface; being able to follow is (the discussion in Dragicevic et al. says the same).

## 18. Reduced motion and cost

- Under `prefers-reduced-motion`, `timeline().play()` shows its `still` frame and stops. `play({ force: true })` is for a person who pressed play. For interface moves, keep the end state and cross-fade.
- Anything that moves for more than 5 s has a pause (WCAG 2.2.2). Large overshoot, spin and camera moves are what make people ill; remove those first.
- Move `transform` and `opacity`. Everything in this file can be written with those two, except smears and blur, which belong in a canvas.
- **If it stutters,** simplify the picture before you shorten the motion. Uneven frames are worse than fewer frames: at the same average rate, video with even frames was rated higher (Ou et al., as summarised in the related work of Liu et al., CHI 2023; the original was not read).

## 19. Sources

- Frank Thomas and Ollie Johnston, *The Illusion of Life*, 1981; Richard Williams, *The Animator's Survival Kit*, 2001; Harold Whitaker and John Halas, *Timing for Animation*, 1981 (from the books, not re-read for this file; no figure here is quoted from them except where named).
- John Lasseter, "Principles of Traditional Animation Applied to 3D Computer Animation", SIGGRAPH 1987. https://www.ics.uci.edu/~fowlkes/class/ics162/exercises/lasseter.pdf
- Bay-Wei Chang and David Ungar, "Animation: From Cartoons to the User Interface", UIST 1993. https://bibliography.selflanguage.org/_static/animation.pdf
- Dragicevic, Bezerianos, Javed, Elmqvist and Fekete, "Temporal Distortion for Animated Transitions", CHI 2011. https://cs.au.dk/~elm/pdf/timedistort.pdf
- Chevalier, Dragicevic and Franconeri, IEEE TVCG 2014. https://doi.org/10.1109/TVCG.2014.2346424
- Tremoulet and Feldman, *Perception* 29, 2000. https://journals.sagepub.com/doi/10.1068/p3101
- Runeson and Frykholm 1981, and the 2005 study of lifting cues. https://pmc.ncbi.nlm.nih.gov/articles/PMC2637436
- Liu, Claypool, Kuwahara and Scovell, "The Effects of Frame Rate Variation on Game Player Quality of Experience", CHI 2023. https://doi.org/10.1145/3544548.3580665
- Material Components for Android, motion springs: damping 0.9 for things that move and 1 for colour and opacity, stiffness 300 (full screen) to 1400 (small parts). https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md

## 20. Checks

- [ ] The register is chosen and every number comes from its column.
- [ ] The poses read as still pictures, in order, before any easing.
- [ ] Leaving and arriving were decided separately for each main move.
- [ ] Nothing eases into a collision, and what it hits reacts within 2 frames.
- [ ] Overshoot fits the material and was halved for size; no value that people read overshoots.
- [ ] Nothing the person pressed moves backwards first.
- [ ] Loose parts arrive late; parts that are one solid thing do not.
- [ ] Main paths curve, or are straight for a reason.
- [ ] There is a hold after each idea, and three different speeds in the sequence.
- [ ] Stagger is limited in total and not used where people must follow objects.
- [ ] It can be interrupted, paused and reversed, and reduced motion leaves a complete picture.
- [ ] Someone else watched it at full speed and said the verb you chose.
