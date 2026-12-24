# Characters and rigs

*How to build a figure or a mechanism that moves as if it has weight and attention, in a page or in a game engine file: bones, solvers, skin, faces, recorded motion, states, and what to hand over.*

The code is `assets/rig.js`; the demo is `demo/heron.html`. Timing, holds and overshoot are in [animation.md](animation.md). Whether an interface should move at all is in [../motion.md](../motion.md). The list of pieces to pick from is in [inventory.md](inventory.md).

## Contents

1. Decide what you are making
2. The order of work
3. Bones
4. FK or IK
5. Solvers with numbers
6. Control rigs
7. Skin and its faults
8. Blend shapes and correctives
9. Recorded motion and retargeting
10. Steps and planted feet
11. States and crossing over
12. Secondary motion
13. Breath, blinks and gaze
14. The uncanny valley
15. A mascot in a product
16. Two rigs that run
17. Tools, files and licences
18. Hand over
19. Cost, less motion, and pause
20. Sources
21. Checks

Marks: A to D grade research evidence. (convention) is common practice, (suggestion) and (estimate) are ours, (reported) comes from a source we could not read in full, (tested) was run here on a Ryzen 5 3600XT.

## 1. Decide what you are making

| You need | Make | Not |
| --- | --- | --- |
| A figure that reacts to a page | 3 to 8 bones in SVG, a state machine, breath and gaze | a looping video |
| A figure that walks somewhere | the above, two-bone legs, a gait with planted feet | a walk cycle slid along the floor |
| A face that speaks | 8 to 15 mouth shapes, a jaw bone, gaze | 52 shapes for a 60 px head |
| A realistic person in 3D | glTF with up to 4 weights per vertex, recorded motion, correctives | hand-made keys for every move |
| A mechanism: lamp, crane, clock | bones as rigid parts, IK, limits | skin |

A rig pays for itself at about three moves of the same figure (estimate). Below that, draw the moves with [animation.md](animation.md).

## 2. The order of work

1. Write three verbs the figure must do. Draw each as one still pose. If the still does not read as a black outline, no rig will save it.
2. Mark the joints on the drawing. Give a joint only to what bends in those poses.
3. Build bones, then solvers, then controls. Test the three poses with stick lines before any skin.
4. Add skin or attach rigid parts. Fix the worst pose first.
5. Add states and crossing over. Then breath, blinks, gaze. Then loose parts.
6. Watch it doing nothing for a full minute. That is what most visitors will see.

## 3. Bones

A bone is a place and a turn, measured from its parent. Moving a parent moves everything after it: this is forward kinematics, FK.

- Name by part and side: `thighL`, `thighR`. Left is the figure's left (convention). Put the root at the hips, not the feet. Keep a second root on the ground for travel if the file goes to a game engine (convention).
- Put each joint where the real one turns. A shoulder is inside the body, not at its edge. A bird's "backward knee" is its ankle.
- Leave a slight bend in every knee and elbow at rest, so a solver knows which way it folds.
- For a rotation in 3D store a quaternion. Angles about three axes lock when two axes line up.

## 4. FK or IK

| | FK: turn each joint | IK: place the end, solve the joints |
| --- | --- | --- |
| The viewer feels | arcs, follow-through, ease | contact, weight, purpose |
| Borrowed from | a swinging arm, a whip | a foot on a floor, a hand on a rail |
| Use for | gestures, tails, waving, air | feet, hands on things, a head that stays still |
| Fails as | feet that skate | straight paths, robot arms |

Switch by contact. The moment a hand touches something, it belongs to that thing. Blend over 0.15 to 0.3 s (suggestion) and blend by turning the bones (`blendChain`), not by mixing the joint positions: mixed positions make the limb shrink half way. Do not run IK on a limb that touches nothing: it takes away the arcs.

## 5. Solvers with numbers

**Two bones, exact** (`twoBone`). Arms and legs. The law of cosines gives the bend; a pole point says which way the knee looks. Put the pole at least one limb length away, or the knee swings when the foot passes it (suggestion).

**Soft reach.** The viewer feels a leg that lands instead of snapping. Near full length a small move of the foot needs a huge turn of the knee. In our test of a limb of 1 + 1 pulled straight, the knee peaked at 126 radians per unit of travel with no softness, 3.6 with the default 4% (tested). The price: at exactly full reach the foot is 1.5% of the leg short (tested). `twoBone` returns that gap. Lower the hips by it, or lift the heel.

**FABRIK** for longer chains: necks, tails, tentacles, cables (`fabrik`). It walks the chain from the end to the root and back, putting each joint at its length along the line it is already on. Aristidou and Lasenby (2011) report 15.4 passes on average for a free chain with a target in reach against 26 for cyclic coordinate descent (B, one lab, their own test chains).

- Start each frame from a good pose, not from the last answer. The result keeps the shape of the start: an S goes in, an S comes out. The heron's neck works this way.
- Limits go on every pass, not at the end. Limits cost: nine links took 12 µs free and 45 µs with limits (tested). A target out of reach never converges: cap the passes at about 12, or pull it in with `reach`.

**Look** (`createLook`). Eyes go first, then the head takes over and the eyes come back to centre, then the chest. Give the eyes about 0.09 s, the head 0.45 s, the chest 0.9 s (suggestion). Limits for a person: eyes rarely leave 15° from centre in natural glances (reported); let the head take the rest.

**Hold** (`createHold`). The head stays at one point in space while the body walks under it, then moves to the next point in one go. Hens, pigeons and herons do this. Katzir and others (2001) measured herons keeping their heads still while their perch moved, mostly below 1 Hz (B, abstract read). It is the cheapest way to make a bird look real. The fallback for all of these is the solved rest pose, drawn once.

## 6. Control rigs

Move a few named handles, not bones. The viewer feels a whole body acting at once, as with a puppet's crossbar. A handle drives many channels through keys. Riggers call it a set-driven key.

```js
const body = Rig.createControls({
  crouch: { drives: { hip: [[0, 0], [1, -40]], knee: [[0, 0.1], [0.5, 0.9], [1, 2]] } },
  breath: { min: -1, drives: { chest: [[-1, -0.02], [1, 0.03]] } },
});
```

- 5 to 9 handles for a mascot, named after what they mean: `crouch`, `attention`, `fluff` (suggestion).
- Every handle must look right at both ends and in the middle. Test all pairs of extremes: that is where rigs break.
- Handles add up: breath on a crouch needs no special case. Curves must not run past a key; `driven` keeps to that.

## 7. Skin and its faults

Skin moves each point with several bones by weight. The weights of a point add up to 1.

| Fault | Looks like | Cause | Fix |
| --- | --- | --- | --- |
| Candy wrapper | the wrist pinches when it twists | averaging matrices | dual quaternions, or 1 or 2 extra twist bones |
| Collapsed elbow | the inside of a bend loses volume | the same | a corrective shape, or a helper bone at half the turn |
| Bulge at the joint | the outside of a bend swells | dual quaternions | mix the two methods, or a corrective |
| Tearing | a point left behind | weights that do not add up to 1, or a fifth bone dropped | limit to 4 and normalise again |
| Sudden flip | skin turns inside out near 180° | the two turns take opposite ways round | keep each joint under 180° from rest |

At a twist, points weighted half and half keep this much of their distance from the bone (tested with `skin`):

| Twist | 45° | 90° | 120° | 150° | 180° |
| --- | --- | --- | --- | --- | --- |
| Linear | 92% | 71% | 50% | 26% | 0 |
| Dual quaternion | 100% | 100% | 100% | 100% | 100% |

So: linear is fine up to about 45° between neighbours. Past 90°, add a twist bone or change the method. Kavan and others (2008) describe the dual method and its two limits: no scale or shear without a second pass, and a jump when a joint passes 180°.

Painting weights: start with `autoWeights`, bend to the worst pose, and only then paint. Spread an elbow over about one limb width, a spine over two links, a jaw line over very little (suggestion). For a flat drawing, `skin` with `stride: 2` bends the outline itself; put a point on the outline at the joint and one each side.

Cost: 5,000 points with 4 weights took 2.4 to 2.8 ms in script (tested). Over about 3,000 points (estimate), skin on the graphics card: three.js does it with `SkinnedMesh`, and `bindThree` passes our pose to its bones.

## 8. Blend shapes and correctives

A shape is the whole face or outline as it should be at full strength. The weight says how much. The viewer feels muscle, not hinges.

- Same points, same order, in every shape. For SVG, draw the neutral path once and move its points; never let the drawing tool add one. `pathValues` and `pathString` do the reading and writing.
- **Correctives.** Smile plus open jaw is not smile added to jaw: corners tear or fold. Draw how the pair should look and let it come in only when both are on: `{ shape, when: { smile: 1, jaw: 1 } }`. The idea of storing fixes at poses is from Lewis, Cordner and Fong (2000).
- **In-betweens.** An eyelid travels over a ball, not along a straight line. Give it a shape at half way: `when: { blink: 0.5 }`.
- **Limits.** `{ of: ['smile', 'frown'], max: 1 }` stops opposites piling up. Layer speech, then emotion, then blink on top.

**The common vocabulary for faces** is Apple's ARKit list: 52 named coefficients from 0 to 1. By area, from knowledge of the list (check the page): eyes 14, jaw 4, mouth 23, brows 5, cheeks 3, nose 2, tongue 1. Trackers, avatar tools and speech tools often speak it, so use its names even if you draw only some.

| Reach of the character | Draw first |
| --- | --- |
| Under 80 px on screen | blink, brow up, brow down, mouth open, smile |
| A mascot at 200 to 400 px | add frown, eye wide, squint, and 6 mouth shapes: closed, open, wide, round, teeth on lip, tongue up |
| A close-up | the 52, plus correctives for jaw with smile, jaw with pucker, blink with look down |

glTF: the 2.0 specification sets no limit on morph targets, but asks viewers to support only eight morphed attributes at least. That is 8 shapes with positions alone, 4 with normals too. Test in your real viewer with all shapes on.

## 9. Recorded motion and retargeting

The viewer feels a real body's hesitation and weight, borrowed from an actor. The pipeline:

1. **Record or pick.** Film the feet and hands as reference whatever you use.
2. **Clean.** Remove spikes, then fix contacts by hand: mark each frame where a foot is down. Smooth air, never contacts.
3. **Match rest poses.** T-pose, A-pose and arms-down files do not mix. Copy how far each bone has turned from its own rest pose, in the world, not its raw angle.
4. **Scale the travel** by the height of the hips, ours over theirs. Without this a small figure skates and a tall one minces. **Plant the feet again** by IK where the source had them, scaled.
5. **Push it.** Recorded motion on a drawn figure looks weak. Exaggerate the hips and the holds by 10 to 30% (suggestion).

`createRetarget(theirs, ours, { map, root, legs })` does steps 3 and 4: write their pose, call `update()`, then `apply()`.

**Root motion.** Either the clip moves the figure (true steps, hard to steer) or code does (steers well, slides if the clip disagrees). For a page, let code lead and plant the feet by a gait. For a set action, such as sitting down, let the clip lead.

When not to: a stylised or non-human figure with other proportions. Key poses will be quicker than the repair.

## 10. Steps and planted feet

Sliding feet are the first thing people notice in a cheap walk (convention). A planted foot is a fixed point in the world; the body moves over it.

| Figure | Duty: share of a cycle on the ground | Cycle | Notes |
| --- | --- | --- | --- |
| Calm walk, two legs | 0.6 to 0.65 | 1 to 1.2 s | hips highest in mid stance, twice a cycle |
| Run | 0.3 to 0.4 | 0.6 to 0.7 s | hips lowest in mid stance |
| Four legs, walk | 0.65 to 0.75 | 1 to 1.6 s | left hind, left fore, right hind, right fore |
| Four legs, trot | 0.45 to 0.55 | 0.5 to 0.7 s | diagonal pairs |
| A stalking bird | 0.8 and over | 2 s and over | the foot folds in the air, opens before it lands |

Working ranges (suggestion): film your subject and count frames.

- Choose each landing point for where the body will be in the middle of the next stance, not where it is now.
- The foot goes up first, then over, then down. `swingPath` does this; a plain arc scuffs.
- If the figure is redirected with a foot in the air, move the target smoothly; if the foot is down, leave it. Shift the hips over the planted foot before the other lifts. `support` gives the place. Lift with no shift reads as weightless.
- Stopping: feet left behind step home one at a time, never slid together. `createGait` does all of these. The heron's planted feet moved by 0 in 150 s of random leading (tested).

**Motion matching**, in one paragraph. Instead of a graph of clips, keep a long recording. Several times a second, find the frame whose pose, speed and coming path best fit what is wanted now, and jump to it with a cross-over. Clavet showed it at GDC 2016. It gives the most natural walking there is, needs minutes of good recording and tens of megabytes, and the learned version by Holden and others (2020) exists to cut that memory. It is a tool for games, not for a page.

## 11. States and crossing over

States are what it is doing: idle, notices, walks, waits. Draw them as a map with an arrow for every allowed change.

- Each state has a pose for its own clock, a way out, and a length for the cross-over into it.
- **Do not cross-fade.** A cross-fade plays two moves at half strength, so feet slide and energy drops, and a change in the middle of a change jumps or queues.
- **Inertialise.** Switch at once. Measure how far the old pose is from the new one and how fast that gap is changing, and let the gap die out along a curve that starts at that speed. Bollo showed this in 2017 and at GDC 2018, and reports the transition work falling from 30 to 12 µs because only one state is evaluated. Holden's "Dead Blending" is a cousin that needs only the old pose and its speed.
- Lengths (suggestion): startled 0.1 s, a decision 0.3 s, settling 0.6 to 1.6 s. Give important states a minimum stay, so a nervous pointer does not make a nervous figure.

`createMachine` works on any list of numbers. One machine can hold joint angles, a head height and shape weights together.

## 12. Secondary motion

Hair, ears, tails, feathers, coat hems. The viewer feels mass. It borrows from anything tied at one end.

- Use a chain that follows the pose and lags behind it (`createStrand`), after the main motion is finished, never as a cover for it.
- `stiffness` 0.05 to 0.1 for cloth and long hair, 0.15 to 0.3 for feathers and ears, 0.4 and up for a leather strap (suggestion).
- Limit the `swing` to 0.3 to 0.6 radians a link, so a crest stays a crest when the head strikes (suggestion).
- Vary length and stiffness by 10 to 30% between neighbours, or they move as one plate. Add slow, uneven wind (suggestion).
- Cost: a chain of 10 points takes about 2.4 µs a frame at 60 Hz (tested).

## 13. Breath, blinks and gaze

A figure doing nothing needs three clocks that never line up.

| Clock | Person at rest | Evidence |
| --- | --- | --- |
| Blinks | 17 a minute at rest, 26 in conversation, 4.5 when reading; gaps are log-normal | B: Bentivoglio and others 1997, 150 people, abstract read |
| Length of a blink | 0.1 to 0.4 s; closing is faster than opening | C (reported) |
| Breath | 12 to 18 a minute; in is quicker than out | C (reported) |
| Glances | 20 to 30 ms plus about 2.2 ms for each degree; mostly under 15° | B: figures of Lee, Badler and Badler 2002 (reported) |

- Never use a fixed interval: a blink every 4 seconds is a lighthouse. Blink with a big turn of the head, and as attention changes. Concentration slows blinks: `life.out.alert = 1` took ours from 18 to 4 a minute (tested).
- Eyes jump and stop. They glide only when they follow something that moves. The upper lid goes down with the eye.
- Look first, then turn, then act: that order reads as intention. For a person, hold eye contact for about 3 seconds, then look away for a moment (suggestion). A stare with no break feels like a threat.
- Breath raises the chest by 1 to 2% of height (suggestion). If you notice it, halve it.

## 14. The uncanny valley

The story: as a figure nears human, liking rises, then drops, then recovers.

- A meta-analysis by Diel, Weigelt and MacDorman (2022) pooled 72 studies and 247 effects and found a large effect, g = 1.01 [0.80, 1.22]. (B: many studies, mixed methods.)
- Kätsyri and others (2015) reviewed the evidence and found little steady support for a dip caused by nearness to human alone, and little for the claim that movement deepens it. The better supported route is **mismatch**: real skin with drawn eyes, a human face with stiff motion. (B)

What to do with that:

1. Pick one level of realism and hold every part to it: shape, shading, sound and motion. If the motion is simple, simplify the drawing.
2. The eyes must not be the least finished part. Dead eyes are usually a missing highlight, missing small glances, or two eyes aimed at different points.
3. For a product, stop well short of human. An animal, an object with a posture, or a clear drawing avoids the problem. Never present a made figure as a real person.

## 15. A mascot in a product

It must help or be quiet. Give it one job: showing state, marking a success, keeping company in a wait.

- It reacts within 100 ms, but never blocks anything. After the third time, make the reaction smaller; after the tenth, only the eyes (suggestion).
- It looks at what needs attention. It looks away while a password is typed, and shows nothing about its content.
- When things fail, it is concerned, never sad at the person and never funny about their loss.
- Give it an off switch, and remember it. Hide it from screen readers if it repeats the text; if it carries meaning, say that in text. See [../accessibility.md](../accessibility.md).

When not to: serious tasks such as medical results, debt or grief, and tools people use all day.

## 16. Two rigs that run

A walk that never slides. Bones, gait, legs. It ran for 600 steps in Node (tested).

```js
import * as Rig from './rig.js';
const limb = (side, z) => [{ name: `thigh${side}`, parent: 'hips', at: [0, 0, z] }, { name: `shin${side}`, parent: `thigh${side}`, at: [50, 0, 0] }];
const s = Rig.createSkeleton([{ name: 'hips', at: [0, 96, 0] }, ...limb('L', -7), ...limb('R', 7)]);
const gait = Rig.createGait({ legs: Rig.GAITS.biped.map((offset, i) => ({ home: [0, i ? 7 : -7], offset })), stride: 120, lift: 14, duty: 0.62, reach: 46 });
const body = { x: 0, z: 0, heading: 0, speed: 0 }, pace = [0, 0], weight = [0, 0], leg = new Float64Array(6), knee = [0, 0, 0];
export let wanted = 110; // units a second; change it whenever you like
export function step(dt) {
  Rig.springStep(pace, 0, wanted, dt, 0.6);              // speed has weight too
  body.speed = pace[0]; body.x += pace[0] * dt;
  const feet = gait.step(dt, body);
  gait.support(weight);
  s.pos[0] = body.x; s.pos[2] = weight[1] * 0.35;        // the hips lean over the foot that carries
  s.pos[1] = 90 + 2.5 * Math.cos(gait.phase * 4 * Math.PI); // highest in mid stance, twice a cycle
  s.update();
  for (const [i, side] of ['L', 'R'].entries()) {
    const hip = s.index(`thigh${side}`) * 3, at = s.worldPos.subarray(hip, hip + 3), f = feet[i];
    knee[0] = at[0] + 200; knee[1] = at[1]; knee[2] = at[2];
    Rig.twoBone(leg, at, [f.x, f.y, f.z], 50, 50, knee);
    s.aim(`thigh${side}`, leg[0], leg[1], leg[2]).aim(`shin${side}`, leg[3], leg[4], leg[5]);
  }
}
```

An owl that attends to a form. SVG, three states, breath and glances. It ran in Chrome and changed state with the focus (tested). It needs `#owl` with groups `data-bone="body"` and `data-bone="head"`, groups `#eyes` and `#pupils`, and `#form`. Draw each group with its joint at 0, 0. Add a pause control: it breathes for longer than 5 seconds.

```js
import * as Rig from './rig.js';
const owl = document.querySelector('#owl'), eyes = owl.querySelector('#eyes'), pupils = owl.querySelector('#pupils'), form = document.querySelector('#form');
const s = Rig.createSkeleton([{ name: 'body', at: [0, -20, 0] }, { name: 'head', parent: 'body', at: [0, -34, 0] }]);
const bound = Rig.bindSVG(s, { body: owl.querySelector('[data-bone=body]'), head: owl.querySelector('[data-bone=head]') });
const life = Rig.createLife({ seed: 7 });
const look = Rig.createLook({ parts: [{ limit: 0.35, duration: 0.09 }, { limit: 0.5, duration: 0.45 }] }); // eyes, head
const context = { mood: 'idle' }, next = () => context.mood;
const hold = (...v) => (out) => { for (let i = 0; i < v.length; i++) out[i] = v[i]; };
const machine = Rig.createMachine({ // channels: lean, head tilt, where to look, lids
  channels: 4, initial: 'idle', context, blend: 0.4, states: {
    idle: { next, pose: hold(0, 0, 0, 0) },
    listen: { next, pose: hold(0.1, 0.12, 0.5, 0) },
    private: { next, blend: 0.25, pose: hold(-0.06, -0.1, -0.7, 0.9) }, // a password: it turns away and shuts its eyes
  },
});
const feel = (mood) => { context.mood = mood; loop.wake(); };
form.addEventListener('focusin', (e) => feel(e.target.type === 'password' ? 'private' : 'listen'));
form.addEventListener('focusout', () => feel('idle'));
function step(dt) {
  const [lean, tilt, side, lids] = machine.step(dt), alive = life.step(dt), [eye, head] = look.step(dt, side);
  s.pos[1] = -20 - alive.breath * 0.8;
  s.turn('body', lean).turn('head', tilt + head * 0.25).update();
  eyes.setAttribute('transform', `translate(0 -14) scale(1 ${Math.max(0.06, 1 - Math.max(lids, alive.blink))}) translate(0 14)`);
  pupils.setAttribute('transform', `translate(${eye * 9 + alive.gaze[0] * 0.12} ${alive.gaze[1] * 0.12})`);
  pupils.setAttribute('opacity', Math.max(lids, alive.blink) > 0.5 ? 0 : 1);
}
const loop = Rig.runRig(owl, { hz: 0, step, draw: () => bound.update(), still() { for (let i = 0; i < 90; i++) step(1 / 60); bound.update(); } });
```

## 17. Tools, files and licences

Licences change. Read the page before you ship; these were read in December 2026.

| Tool | Good for | Limits to know |
| --- | --- | --- |
| **Rive** | vector figures with a state machine, small files, web and apps | The web runtime is MIT (licence file read). Exports on the free plan show a splash screen; the first paid plan is $17 a seat a month, or $108 a seat for a year (pricing page read) |
| **Spine** | 2D skeletons with mesh skin, games | Using the runtimes needs a valid Spine Editor licence. The Professional licence is for companies under $500,000 a year in revenue; above that, Enterprise (licence page read) |
| **Blender** | 3D rigs, shapes, export to glTF | Free, and what you make is yours. Your control rig does not export: bake it. See the list below |
| **Mixamo** | quick recorded moves for two-legged figures | Free with an Adobe account; use in products allowed, sharing the raw files not (reported: the official page could not be read) |
| **VRM 1.0** | human avatars that move between apps | Needs a set of human bones: hips, spine, head, arms, legs, hands, feet. Its own licence fields default to strict: only the author may perform it, personal and non-profit use, no redistribution, no changes. Read those fields before you use someone's avatar |
| `rig.js` | figures that respond to the page, no dependency | No editor. Under 16 KB gzipped |

**glTF from Blender**, in order:

1. Apply scale, use real units, face +Z in glTF. Limit weights to 4 for each point and normalise; many viewers ignore the extra sets.
2. Export deform bones only and sample the animation. Constraints, drivers and control bones are baked into keys this way. Shape keys run by drivers are baked only if the mesh is a direct child of the armature (Blender manual).
3. One named clip for each action. Loops end on the frame before the first.
4. Open it in a second viewer and play every clip at the worst pose.

In three.js use one `AnimationMixer` for each figure. Its `crossFadeTo` is a plain cross-fade. For better changes, evaluate one clip and carry the gap with `inertia` and `inertiaAt`.

## 18. Hand over

- A sheet with the neutral pose, three key poses and the outline test. The still for reduced motion, and the text alternative.
- Bones: name, parent, rest position, limits, which ones deform. Controls: name, range, what each end looks like, forbidden pairs.
- Shapes, with ARKit names where they match, and correctives. State map: allowed changes, length of each cross-over, minimum stay. Clips: name, length, loops or not, contact frames, who leads the root.
- Licences of every model, clip and font, with the date you read them. Seeds, so a bug can be seen twice.
- Budget: points, bones, shapes, textures, ms a frame on a named machine.

## 19. Cost, less motion, and pause

Measured in script on a Ryzen 5 3600XT, Node (tested): two-bone solve 0.3 µs, 30 bones 1.2 µs, four legs of gait 1.2 µs. The heron page, with drawing and reflection at 1440 × 900 and 2x, took 0.9 ms a frame at the median and 2 ms at the 95th percentile in Chrome on a GTX 1660 (tested). In 2D the drawing costs more than the rig.

- Stop the loop off screen, in a hidden tab, and when it is asleep. `runRig` does this. In a crowd, solve far figures on every third frame.
- **Less motion asked for:** show the result of each state as a still. No breath, no idle, no travel. `still()` is called for that.
- **Pause:** anything that moves by itself for more than 5 seconds next to other content needs a way to pause, stop or hide it (WCAG 2.2, 2.2.2).
- If the script fails, the first pose must already be in the page as a drawing.

## 20. Sources

Read in full or in the part used:

- Aristidou and Lasenby, "FABRIK: A fast, iterative solver for the Inverse Kinematics problem", *Graphical Models* 73(5), 2011, 243 to 260.
- Bollo, "High performance animation in Gears of War 4", SIGGRAPH Talks 2017. https://doi.org/10.1145/3084363.3085069
- Holden, "Dead Blending" and "Spring-It-On: The Game Developer's Spring-Roll-Call". https://theorangeduck.com/page/dead-blending and https://theorangeduck.com/page/spring-roll-call
- Kavan, Collins, Žára and O'Sullivan, "Geometric Skinning with Approximate Dual Quaternion Blending", *ACM TOG* 27(4), 2008. https://doi.org/10.1145/1409625.1409627
- Khronos, glTF 2.0 Specification, sections on skins and morph targets. https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html Blender Manual, glTF add-on. https://docs.blender.org/manual/en/latest/addons/import_export/scene_gltf2.html
- VRM 1.0 specification. https://github.com/vrm-c/vrm-specification Spine Editor licence. https://esotericsoftware.com/spine-editor-license
- Kätsyri, Förger, Mäkäräinen and Takala, *Frontiers in Psychology* 6, 2015. https://pmc.ncbi.nlm.nih.gov/articles/PMC4392592/
- W3C, WCAG 2.2, 2.2.2 Pause, Stop, Hide. https://www.w3.org/TR/WCAG22/#pause-stop-hide

Abstract, talk page or second-hand only:

- Bollo, "Inertialization", GDC 2018. https://gdcvault.com/play/1025165 and Clavet, "Motion Matching and The Road to Next-Gen Animation", GDC 2016. https://gdcvault.com/play/1022985
- Holden, Kanoun, Perepichka and Popa, "Learned Motion Matching", *ACM TOG* 39(4), 2020. https://doi.org/10.1145/3386569.3392440
- Lewis, Cordner and Fong, "Pose Space Deformation", SIGGRAPH 2000. https://doi.org/10.1145/344779.344862
- Bentivoglio and others, *Movement Disorders* 12(6), 1997. https://doi.org/10.1002/mds.870120629
- Lee, Badler and Badler, "Eyes Alive", *ACM TOG* 21(3), 2002, through a later paper that quotes it.
- Diel, Weigelt and MacDorman, "A Meta-analysis of the Uncanny Valley's Independent and Dependent Variables", *ACM THRI* 11(1), 2022.
- Katzir and others, "Head stabilization in herons", *J. Comp. Physiol. A* 187, 2001. https://doi.org/10.1007/s003590100210
- Apple, ARKit `ARFaceAnchor.BlendShapeLocation`. https://developer.apple.com/documentation/arkit/arfaceanchor/blendshapelocation (list from knowledge)

Books to own, not re-read here: Osipa, *Stop Staring*, for faces; O'Hailey, *Rig it Right!*, for control rigs; Parent, *Computer Animation*, for the maths; Goldfinger, *Animal Anatomy for Artists*, for where joints are.

## 21. Checks

- [ ] Three poses read as black outlines. Controls were tested at every pair of extremes.
- [ ] No planted foot or hand moves, checked in numbers and by eye.
- [ ] The knee does not snap at full reach. Twists over 90° have a twist bone or dual quaternions; elbows keep their volume.
- [ ] Every change of state was interrupted half way and stayed smooth. Eyes lead, the head follows, the body acts. Blinks, breath and glances never line up over a full minute.
- [ ] One level of realism holds from the eyes to the shadow. Loose parts lag by different amounts and stay in shape in the fastest move.
- [ ] It can be paused, it works by keyboard, and its meaning is also in text. With less motion asked for, it is a complete picture.
- [ ] Each model, clip and tool has a licence you have read, with the date.
