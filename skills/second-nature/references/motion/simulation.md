# Simulation

*When to let physics move something, which method and which numbers, how to direct the result, and how to ship it as a few kilobytes when it need not be live.*

[animation.md](animation.md) is motion that somebody draws. This file is motion that comes from what a thing is made of. The code is `assets/simulate.js` (types in `types/simulate.d.ts`); the demo is `demo/line.html`, a forecast told by a washing line. Springs for interface parts stay in `assets/physics.js` and [../motion.md](../motion.md). Frame pacing is in [smoothness.md](smoothness.md).

## Contents

1. Simulate, spring or cheat
2. Scale: what a pixel means
3. Integrators, and where they blow up
4. XPBD in small steps
5. Rope, chain and hair
6. Cloth
7. Wind
8. Soft shapes
9. Rigid shapes and grains
10. Flocks and crowds
11. Water
12. Smoke, fire and ink
13. Breaking things
14. Directing a simulation
15. Baking
16. Engines
17. The loop, the hand and rest
18. The same on every device
19. Testing
20. Sources
21. Checks

## 1. Simulate, spring or cheat

Take the first row that fits.

| Situation | Use | Why |
| --- | --- | --- |
| One value goes from here to there | A spring | Closed form, no state to keep, always lands |
| A few parts trail a leader (tag, tail, earring) | A chain of springs, or `rope()` with 6 to 12 points | Overlap for almost nothing |
| Nobody can touch it, and it is the same every time | Simulate offline, bake, play it (section 15) | Best quality, no solver to ship |
| People can grab it, or data drives it | Live simulation | The response is the point |
| It must hit a mark on a frame | Hand-keyed, or simulated and blended to a pose (section 14) | Physics does not take direction |
| It only has to suggest wind, water or fire | A shader or a loop | Nobody will check |

Simulation costs CPU on every frame, needs a designed still, and can surprise you in front of a customer. Pay for that only if the material or the touch is what people will remember. One simulated thing per screen is enough (suggestion).

## 2. Scale: what a pixel means

**Felt:** weight and size. Falling speed is how the eye judges how big a thing is, and wrong scale is the commonest reason for a floaty result. Choose the metres first, then never tune gravity by taste.

- A scene 2 m wide in 800 px has 400 px to the metre, so gravity is 3,924 px/s². `metres(2, 800)` returns both.
- Time to fall: 0.1 m takes 0.14 s, 0.5 m 0.32 s, 1 m 0.45 s, 2 m 0.64 s. Check one of these against your page with a stopwatch.
- On a phone one CSS pixel is about 0.16 mm. True gravity there is some 60,000 px/s²: too fast to see. So stage the scene as a room seen through a window, not as an object on the glass.
- To make a small thing look huge, slow time by the square root of the size ratio: at 1:25, run at one fifth of the speed (Froude scaling, used for miniatures).

| Thing | Value | Mark |
| --- | --- | --- |
| Voile, percale sheet, linen, bath towel, denim | 0.06, 0.10 to 0.13, 0.18, 0.45 to 0.65, 0.40 kg/m² | (convention); sheet and towel from makers' figures |
| Wet cotton after a 1,200 rpm spin | About 50 to 60% heavier than dry | (estimate) |
| Woven cloth at its limit | About 10% longer, less for linen and denim | Provot 1995 |
| Clothes line, 4 mm cotton | 0.012 kg/m; steel chain, 6 mm, 0.8 kg/m | (estimate) |
| Wood, brick, steel, water | 500 to 700, 1,900, 7,850, 1,000 kg/m³ | (convention) |
| Friction: wood on wood, rubber on dry road, steel on ice | 0.3 to 0.5, 0.8 to 1.0, 0.03 | (convention) |
| Bounce kept: super ball, tennis ball, wood block, clay | 0.9, 0.75, 0.4, 0 of the speed | (convention) |
| Fastest fall: rain, snow, confetti | 4 to 9, about 1, 0.5 to 1 m/s | (estimate) |

## 3. Integrators, and where they blow up

A spring with stiffness k and mass m has a frequency ω = √(k/m). What decides the outcome is ω times the step. Measured here on one undamped spring over 1,000 steps (tested):

| Method | ω·dt 0.1 | 0.5 | 1.9 | 2.01 | Use |
| --- | --- | --- | --- | --- | --- |
| Explicit Euler | Grows 129 times | Explodes | Explodes | Explodes | Never |
| Semi-implicit Euler | Holds | Holds | Holds, 3 times too wide | Explodes | Particles, soft springs, rigid bodies |
| Verlet | The same as above: it is the same method with the speed left implied | | | | Ropes and cloth, small and simple |
| Implicit Euler | Dies slowly | Dies fast | Dies at once | Dies at once | Offline, when dull is safe |

- Semi-implicit is explicit with two lines swapped: speed first, then position from the *new* speed. Swap them before you try anything else.
- **The limit is 2; stay below 0.5.** At 60 steps a second that allows a spring of about 5 Hz. For mass points joined by springs, the worst case is ω = 2√(k/m) for a chain and about 2.8√(k/m) for a grid.
- A percale sheet on a 6 cm grid has points of 0.45 g and threads of about 1,200 N/m, so ω is about 4,600 and an explicit step must stay under 0.4 ms. That is why cloth is not made of plain springs.
- Implicit Euler hides trouble as damping. A 1 Hz swing at 60 steps a second loses 48% of its energy in one second, and 8% with 8 substeps (tested). If cloth looks as if it hangs in oil, this is the reason.

## 4. XPBD in small steps

Position-based dynamics moves points until lengths are right, then takes the speed from the move. It cannot explode, and Jakobsen used it for ragdolls and cloth in 2001 with very few passes. Its flaw is that stiffness depends on the frame rate and the number of passes. XPBD (Macklin, Müller and Chentanez 2016) cures that with a compliance α in metres per newton:

```js
// one length constraint, inside a substep of h seconds
const c = distance - rest, a = compliance / (h * h);
const s = -c / (wa + wb + a);      // w is one over the mass
// move a by  s * wa * direction,  b by  -s * wb * direction
```

**Spend your time on substeps, not passes.** Macklin et al. 2019 compare the two at equal cost. On a chain with a mass ratio of 1 to 100,000 the error is 322 m with 100 passes and 3.2 m with 100 substeps. Measured here: a 2.2 × 1.9 m percale sheet, 1,216 points, hanging by its top edge, one pass per substep, true stretch 0.10% (tested, Node 26 on a Ryzen 5 3600XT):

| Substeps in 1/60 s | 1 | 2 | 4 | 8 | 16 | 32 |
| --- | --- | --- | --- | --- | --- | --- |
| Stretch | 35% | 10.6% | 3.1% | 1.0% | 0.34% | 0.16% |
| Time | 0.3 ms | 0.4 ms | 0.6 ms | 1.3 ms | 2.5 ms | 4.7 ms |

Twice the steps gives about a third to a quarter of the error. Eight is the default in `createWorld()`. Under 4, cloth looks like rubber.

- **Material in real units.** Compliance is length ÷ stiffness: `d / EA` for a rope link, `(dy/dx) / k` for a thread in a cloth. Then a change of grid does not change the cloth.
- **Add damping on purpose.** Small steps remove the damping you used to get free. Take a little from bending speed (`rub`), not from everything, or the fall slows too.
- **Find contacts once a frame, solve them in every substep,** with a margin for what may arrive. The same paper does this.
- **Turn the order round on every other substep.** Always starting from the same corner makes round things creep sideways (tested).

## 5. Rope, chain and hair

**Felt:** slack, tension, a late tail. **From:** washing lines, cables, plaits. **Not for** a line that must be read as data. **Fallback:** the settled curve as an SVG path.

- Count: 10 to 20 points for a cord, 40 to 80 for a long line that carries things.
- A rope passes corrections along slowly, so a long one sags like elastic. Solve the whole chain at once as a tridiagonal system: one forward and one backward sweep, same cost as a pass, exact lengths. `rope()` does this. A 71-point line kept its length to 0.01% and its sag to within 2 mm of the true catenary (tested).
- Slack is a design choice: 0.2% looks tight, 1% used, 5% forgotten. For small sag, sag ≈ span × √(3 × slack / 8).
- **Hair:** simulate 30 to 150 guide strands of 8 to 16 points, draw the rest between them, and pull each strand toward its groomed shape. Real hair hardly stretches and always remembers its style. Bake it unless someone can touch it.

```js
const world = createWorld({ substeps: 16 });
const line = world.rope({ from: [0, 2, 0], to: [6, 2, 0], count: 60, weight: 0.05, slack: 0.01 });
const lamp = world.rope({ from: [3, 1.96, 0], to: [3, 1.6, 0], count: 6, weight: 1, pinned: 'none' });
world.link(lamp.first, line.first + 30, { strength: 40, onBreak: () => say('It fell.') });
```

## 6. Cloth

**Felt:** softness, weight, air. **From:** sheets on a line, a curtain, a flag. **Cost:** about 1 ms for 1,200 points at 8 substeps, 1.5 ms with self-collision (tested). **Not for** anything with small text to read. **Fallback:** one settled frame, drawn or as an image.

- **Threads.** Structural along and across, shear on the diagonals, bending over two steps. Stretch 700 to 3,000 N/m, shear 5 to 160, bending 3e-5 to 3e-3 N·m. `FABRICS` holds six.
- **Shear is the drape.** Low shear falls in soft diagonal folds. High shear hangs like card. Tune it before bending.
- **Let threads go slack.** Real cloth buckles when pushed, so make compression softer than tension (`squash`, 4 or 5 times). Otherwise folds look inflated.
- **Peg with ease.** Hang 2.16 m of sheet over 2.0 m of line. Without that extra, a cloth pinned at its corners is a drumhead with no folds.
- **Grid.** 25 to 40 points across a sheet, about 6 cm apart. Folds smaller than two cells cannot exist, so draw through a cubic B-spline: `clothMesh(world, cloth, { refine: 3 })` gives smooth normals from few points. Put finer creases in a normal map.
- **Cloth on cloth.** Set `thickness` to 0.75 to 0.95 of the grid spacing. At half the spacing, one sheet fell straight through another (tested).
- **Tearing.** `tear: 0.15` breaks a thread at 15% strain. Draw frayed ends, or it reads as a bug.
- **Light does half the work.** Three things made our sheet read as cotton: light through it from behind (brighter where single, darker at hems and patches), the shadow of what stands behind it, and a visible weave. The physics was right long before the picture was.

```js
const sheet = world.cloth({ cols: 35, rows: 27, width: 2.16, height: 1.62, from: [0, 2, 0], fabric: 'percale' });
for (const u of [0, 0.25, 0.5, 0.75, 1]) world.pin(sheet.at(u, 0));
sheet.soak(0.08);                                   // wet: kg of water per m²
world.wind = createWind({ speed: 2.4, heading: [0, 0, 1], seed: 11 });
```

## 7. Wind

A sine wave looks like a machine. Real wind is a slow swell with faster, smaller flutter on top, and it *arrives*.

- **Spectrum.** Kaimal et al. 1972 measured energy falling with frequency to the power 5/3. `createWind()` sums sines of those sizes with random phases, once, into a table measured in metres of air.
- **Travel.** Slide that table past the scene at the mean speed (Taylor's frozen turbulence). A gust then reaches the grass, the sheet, then the socks. This one step does more than any amount of noise.
- **Height.** A forecast is for 10 m up. At 2 m, use about 0.7 of it over open grass and 0.5 among houses; behind a wall, 0.3 to 0.4 (from the logarithmic wind profile; the wall figure is an estimate).
- **Gustiness**, the standard deviation over the mean: 0.1 over open sea, 0.2 to 0.3 in a garden, 0.4 in a street (convention). A mean of 5 m/s at 0.25 gave a range of 0 to 10.7 m/s in 1,000 s, crossing its mean once a second (tested).
- **Force.** Per patch: ½ × 1.225 × area × speed² × 1.1 against the face, using the wind *minus the cloth's own speed*. That difference is what stops flapping from growing for ever.
- **Check.** In steady wind a hinged sheet leans until weight × sin θ = push × cos² θ. Ours was within 0.03 m of that on a 1 m sheet at 1.5, 2.5 and 4 m/s, wet and dry (tested). Extra lift on top (`lift`) makes cloth fly too high: we first used 0.5, and everything stood out flat in a light breeze. 0.2 to 0.3 looks right.

| Wind | m/s | What moves |
| --- | --- | --- |
| Light air | 0.3 to 1.5 | Smoke leans; cloth barely breathes |
| Light breeze | 1.6 to 3.3 | Leaves rustle; a sheet swings |
| Gentle breeze | 3.4 to 5.4 | A light flag stands out |
| Moderate | 5.5 to 7.9 | Paper flies, small branches move |
| Fresh | 8 to 10.7 | Small trees sway; bring the washing in |

## 8. Soft shapes

**Felt:** jelly, dough, a full bag. **From:** fruit, cushions, water balloons. **Cost:** tiny: 24 points an outline. **Not for** controls people must hit exactly: keep the hit area still. **Fallback:** the shape at rest.

- Two forces do it: keep the **area**, and pull toward the **own shape** wherever it has turned (shape matching, Müller et al. 2005).
- `firmness` 0.005 is a water bag, 0.02 jelly, 0.1 rubber, 1 rigid. `pressure` 1.2 looks blown up.
- The wobble must die in 2 to 4 swings. Longer reads as a cartoon (suggestion).
- For squash on one object, use the volume rule in [animation.md](animation.md) section 9. It costs nothing.

## 9. Rigid shapes and grains

**Felt:** knock, weight, a pile that settles. **From:** blocks, coins, letters in a tray. **Cost:** 1.2 ms for 150 shapes (tested). **Not for** hiding content that must be found. **Fallback:** the settled pile, baked.

- Contact is a short stiff spring with heavy damping, solved in substeps, with a second pass that takes out the speed the spring added (Catto's "soft step", 2024). Without that pass, stacks swell and slide.
- **Substeps decide stacks.** With 2, a stack of 5 stands and 10 falls. With 4, 10 stands and 15 falls. With 8, 20 stand (tested).
- Remember last frame's push at each contact and start from it. That is most of what makes a pile calm.
- Bounce only above about 0.6 m/s. Otherwise a heap buzzes for ever.
- **Sleep in groups.** Things that lean on each other fall asleep together, after half a second under 0.04 m/s.
- **Grains.** Over a few hundred, do not simulate contacts live. Use a height-field that slides where it is steeper than 32 to 35 degrees (dry sand), with a few hundred loose particles on top. Vellum or Blender, baked, for a hero shot.

## 10. Flocks and crowds

**Felt:** many minds. **From:** starlings, commuters. **Cost:** 0.3 ms for 600 (tested). **Not for** a background nobody asked for. **Fallback:** one good arrangement.

- Reynolds 1987: keep apart, match the direction, stay together. Reynolds 1999 gives the steering form: wanted speed minus present speed, limited to a force.
- **Watch seven neighbours, not a radius.** Starlings react to six or seven, however far away they are (Ballerini et al. 2008). It also caps the cost.
- Find neighbours with a grid of cells as wide as the sight distance.
- People are not birds. Walking pace is about 1.3 m/s, slower in a crowd; they stop, queue and keep to groups. Drive them along drawn paths, steer only to avoid each other, and never start two walk cycles together.

## 11. Water

**Felt:** a surface that remembers a touch. **From:** a pond, a glass. **Cost:** 0.12 ms for 128 × 96 cells (tested). **Not for** splashes or pouring. **Fallback:** flat water with one ripple drawn.

- A grid of heights, each pulled toward its neighbours: `createWater()`. It cannot fold, break or pour.
- **It explodes if a wave crosses more than about 0.7 of a cell in a step.** `createWater()` divides its step to stay under 0.6.
- Speed comes from size: ripples 1 cm long run at 0.25 m/s, 10 cm at 0.40, 1 m at 1.25 (gravity and surface tension, deep water). The slowest possible is 0.23 m/s. Slow large waves look like oil.
- Add as much water as you remove, or the level climbs.
- Draw the slope, not the height: reflection and the bright lines on the floor carry it.
- Splashes and pouring need particles and a grid together (FLIP, Bridson's book). Bake them.

## 12. Smoke, fire and ink

`simulate.js` has none, on purpose: a grid good enough to look at needs the GPU. Choose:

| Want | Do | Cost |
| --- | --- | --- |
| Steam, haze, breath | 8 to 20 soft sprites that grow, turn slowly and rise | Tiny |
| Ink in water, a trail behind the pointer | A fluid grid in a shader: 128² for speed, 512² for colour, 20 to 40 pressure passes | 1 to 3 ms of GPU (estimate) |
| Hero smoke or an explosion | Houdini or Blender, baked to a flip-book or video with alpha | Download only |
| A candle or campfire | A drawn flame shape pushed by rising noise, and a flickering light | Tiny |

- **Smoke** rises because it is warm and sinks because it is heavy; both are linear forces. Trace no further than five cells in a step (Bridson et al. 2006, after Foster and Fedkiw 2001). Coarse grids eat the curls, and vorticity confinement puts some back (Fedkiw, Stam and Jensen 2001).
- **Fire** puffs at about 1.5 / √width per second, width in metres: a candle some 10 to 15 times, a half-metre campfire twice (from the literature on pool fires, not re-read). Get that rate right and the shape matters less. Light the room with it: people see the flicker on things first.
- Never flash more than three times in a second (WCAG 2.3.1).

## 13. Breaking things

**Felt:** consequence. **From:** plates, ice, walls. **Not for** a person's own work or data. **Fallback:** a cut from whole to broken.

- Break it before the shot. Cut the object into cells in advance, denser where it will be hit. Show it whole; swap on the frame of impact.
- Sizes should be very uneven: a few large pieces, many small ones, dust. Equal pieces look like tiles.
- Pieces keep the speed they had, plus a push away from the hit that fades with distance. Dust leaves first and stays longest.
- Pieces need thickness and a rougher inner face.
- Hold for 60 to 100 ms at the moment of the hit. Live, 40 to 80 pieces are enough. Otherwise bake.

## 14. Directing a simulation

Physics gives you a take, not the shot. In order of preference:

1. **Change the start,** not the forces. Same seed, nudge one angle, keep the best of twenty runs.
2. **Change the world.** A little wind, a hidden slope, an unseen ball. People accept a gust and doubt a glide.
3. **Lead it.** `grab()` a few points and move them along a drawn path with a soft hold (compliance 1e-4 to 1e-3). The rest follows honestly. The demo carries a sheet to its basket this way.
4. **Blend to a pose.** Over the last 0.3 to 0.6 s mix the simulated points toward the drawn ones with an ease, and mix their speeds too. This is how a falling pile lands as a word.
5. **Run it backwards** from the end you need. It works for gathering and assembling, not for anything with friction in plain sight.

Keep `simulate → adjust → draw` as separate stages. Look at stills at 0, 25, 50, 75 and 100%: a good take has a good silhouette in each.

```js
const take = bake(world, { seconds: 4, before(f) { if (f === 24) hold.release(); } });
```

## 15. Baking

If nobody can touch it, ship the recording.

| Format | Good for | Size | Watch for |
| --- | --- | --- | --- |
| `bakedKeyframes()` | Up to about 60 rigid parts, as DOM or SVG, played by the browser off the main thread | 20 boxes for 4 s: 14 KB gzipped (tested) | Set `transform-origin` to the centre |
| `packBake()` | Cloth and rope drawn by your own code, no solver | 224 points, 6 s at 24 a second: 85 KB gzipped, from 315 KB raw (tested) | Bake at 24 to 30 and blend between |
| `bakedPaths()` | A cloth or blob outline in SVG | About 1 KB a frame for 80 points, before gzip (estimate) | Same number of points in each frame |
| Vertex animation texture | Thousands of points, or many copies | Points × frames × 8 bytes: 2,000 × 120 is 1.9 MB before compression | See below |
| glTF morph targets | Few poses, many points | Grows with each pose | Fine to 10 or 20 poses |
| glTF bones | Rigid pieces, ropes, near-stiff cloth | Smallest in 3D | One bone a piece |
| Video or flip-book | Smoke, fire, splashes | By the second | Fixed camera and light |

- **Houdini to the web.** Labs Vertex Animation Textures 4.0 needs Houdini 22; use 3.1 on Houdini 21. Modes: soft body, rigid body, changing mesh, sprites and bones. A frame can hold up to texture width × 1,980 points in the first two. SideFX says the node moves into Houdini itself in version 23. We found no official three.js shader, so expect to write the reading side.
- **Reading one.** Sample with `texelFetch` by vertex number, at two frames, and mix. Never let the texture filter between neighbours. Store positions as 16-bit floats, or 8-bit pairs inside a known box. Carry normals too, or light will not follow the folds.
- **Alembic** holds full geometry for every frame and no browser reads it. Convert it to a texture or to bones in Houdini or Blender. `/* untested here */`
- **Loops.** `bake(world, { loop: 1 })` runs one second longer and blends the end into the start. It needs a steady state such as wind. A fall cannot loop.

## 16. Engines

Use `simulate.js` up to about 200 flat rigid shapes or 3,000 cloth points. Beyond that, or for solid 3D bodies, take an engine. Sizes are the main files gzipped, measured on 22 December 2026 from the npm packages.

| Engine | Size | Take it for | Know that |
| --- | --- | --- | --- |
| Matter 0.20 | 26 KB | Toys and headers in 2D | Last release June 2024; tall stacks are soft |
| Planck 1.5 | 55 KB | Box2D behaviour in plain JavaScript | 2D only |
| cannon-es 0.20 | 75 KB unminified | Small 3D scenes with no WebAssembly | Last release August 2022 |
| Rapier 0.21, 2D or 3D | 0.9 or 1.2 MB | The usual choice: joints, character control, snapshots | Load it after first paint. The `-compat` builds are larger |
| Havok 1.3, through Babylon | 0.66 MB | Babylon scenes with many bodies | Needs WebAssembly SIMD, so iOS 16.4 or later; MIT licence |
| Jolt 1.1 | 0.9 MB | Vehicles, soft bodies, large worlds | You free its memory by hand |

A megabyte for eleven tumbling letters is a bad trade: bake them. It is a fair one when physics is the product.

## 17. The loop, the hand and rest

- **Fixed steps, blended pictures.** Add up real time, take whole steps of 1/60 s, draw the remainder as a mix of the last two states (Fiedler 2004). The motion is then the same at 60, 90 and 120 Hz. `play()` does this.
- **Drop time after a gap.** Cap a frame at 0.1 s and 5 steps. Otherwise a slow frame causes more work, which causes a slower frame.
- **Hold with a soft spring,** at the point that was touched, with a pinch of 5 to 10 cm for cloth. Keep the offset so it does not jump to the pointer. On release keep the speed.
- **Keyboard and pointer are equal.** `grabbable()` moves a ring with the arrows, holds with Space, lets go with Escape. For anything that matters, also give a plain button: "Take in".
- **Stop.** At rest, off screen, in a hidden tab. Anything that moves for over 5 s by itself has a pause (WCAG 2.2.2).
- **Reduced motion.** Settle it unseen, draw it once. What is held may follow the hand; when let go, show where it lands. The demo keeps the light, the folds and the answer, and drops the wind.
- **Warm up in slices.** Three or four seconds of settling is 200 steps: do 6 at a time between tasks, before the canvas fades in.

## 18. The same on every device

- JavaScript must round + − × ÷ and `Math.sqrt` the same way everywhere. `Math.sin`, `exp`, `pow` and `hypot` are allowed to differ, and one last digit becomes a different pile after a few seconds.
- So use a polynomial sine (`wave()`), a seeded random, fixed steps, and a stable order of bodies and pairs. Never `Math.random`, a clock, or a variable step.
- Rapier promises the same result across platforms, given the same version, the same order of building and inputs without `Math.sin`. Jolt can too, only when compiled for it: the prebuilt package is not (reported).
- A shader is not repeatable between makes of GPU. Never let it decide where things end.
- If two people must see the same result, send the recording or the result, not the seed.

## 19. Testing

1. **Against the answer you can work out:** sag of a rope, stretch under its own weight (ρgL²/2EA), a 1 m drop in 0.45 s, a block that slides past tan θ, a sheet that leans.
2. **Against itself:** run twice, compare a hash of the positions.
3. **To destruction:** pull a corner 5 m in one frame, wind at 30 m/s, a 0.5 s gap. Look for not-a-number and for points that left the room.
4. **At rest:** it must fall asleep. If it never does, something is pumping energy.
5. **By eye:** film the real thing with a phone, play both side by side at quarter speed. Measure frames on a mid laptop on battery, not on your desk machine.

When it looks wrong: rubbery, add substeps. Floaty, check the metres. Oily, remove global damping. Buzzing, raise the bounce threshold. Inflated folds, let threads go slack. Drumhead, give more cloth than line.

## 20. Sources

Read for this file:
- Macklin, Müller and Chentanez, "XPBD", 2016. https://matthias-research.github.io/pages/publications/XPBD.pdf
- Macklin et al., "Small Steps in Physics Simulation", 2019. https://mmacklin.com/smallsteps.pdf
- Jakobsen, "Advanced Character Physics", GDC 2001. https://edelkas.github.io/n/files/bib/jakobsen.pdf
- Provot, "Deformation Constraints in a Mass-Spring Model", Graphics Interface 1995. https://graphicsinterface.org/wp-content/uploads/gi1995-17.pdf
- Bridson, Müller-Fischer and Guendelman, *Fluid Simulation*, SIGGRAPH course notes, 2006, equation 3.10 (the ground of Bridson's *Fluid Simulation for Computer Graphics*). https://www.cs.ubc.ca/~rbridson/fluidsimulation/2006/fluids_notes.pdf
- Reynolds, "Steering Behaviors for Autonomous Characters", GDC 1999. https://www.red3d.com/cwr/steer/gdc99/
- Fiedler, "Fix Your Timestep!", 2004. https://gafferongames.com/post/fix_your_timestep/
- Catto, "Solver2D", 2024. https://box2d.org/posts/2024/02/solver2d/
- Rapier on determinism. https://rapier.rs/docs/user_guides/javascript/determinism
- SideFX, Labs Vertex Animation Textures 4.0. https://www.sidefx.com/docs/houdini/nodes/out/labs--vertex_animation_textures-4.0.html
- Babylon, Havok plugin. https://doc.babylonjs.com/features/featuresDeepDive/physics/havokPlugin

Used for their maths or a known result, only the abstract or a summary read: Reynolds, "Flocks, Herds and Schools", 1987; Müller et al., "Meshless Deformations Based on Shape Matching", 2005; Bergou et al., "A Quadratic Bending Model", 2006; Kaimal et al., "Spectral Characteristics of Surface-Layer Turbulence", 1972; Ballerini et al., 2008, https://pmc.ncbi.nlm.nih.gov/articles/PMC2234121; Fedkiw, Stam and Jensen, "Visual Simulation of Smoke", 2001; Catto, "Soft Constraints", GDC 2011.

## 21. Checks

- [ ] Someone can touch it or data drives it; otherwise it is baked.
- [ ] The scene has a size in metres, and a 1 m drop takes 0.45 s.
- [ ] Steps are fixed, pictures are blended, and long gaps are dropped.
- [ ] Cloth has 8 substeps, stretches under 2%, and has more cloth than line.
- [ ] Wind comes in gusts that travel, and is lower than the forecast at this height.
- [ ] Piles and cloth fall asleep, and the loop stops with them.
- [ ] The first frame is settled and worth printing.
- [ ] Reduced motion, no WebGL and a lost GPU each leave a complete picture.
- [ ] The keyboard can do what the pointer can, and a plain button does what matters.
- [ ] The same seed gives the same hash twice.
- [ ] Script stays under 4 ms a frame on a mid laptop, measured, with the machine named.
