<img src="../../docs/gallery/bands/twelve.webp" width="100%" alt="">

# One circle, twelve trades

Each design here is 1600 by 800, and each holds a circle 352 across, in the middle. It never moves. Everything else is a decision: what it is, who reads it, from how far, in what light, and what should be seen first.

All are drawn by code, in this folder. Four were lit with the framework's own path tracer, [`trace.js`](../../skills/second-nature/assets/trace.js). The clients, the novel, the game and the towns are invented. The facts of the eclipse and the daylight are real.

`sn look` stopped four of them at first. What it said is noted below.

## Poster

<img src="../../docs/gallery/round/eclipse.webp" width="100%" alt="The black Moon in front of the Sun, its pale streamers reaching across a dark sky. Six minutes of night. Luxor, 2 August 2027. Totality 6 min 23 s">

**Decided:** the longest thing about this eclipse is its darkness, so the title is about night and not about the Sun. Streamers run along the Sun's equator and plumes stand at its poles, as they do in photographs. The bright bead is the last sunlight through a valley on the Moon.<br>
**Stopped, then mended:** it had not said what is seen first, and its title was only twice the size of its small print. Now it is four times. `sn pack poster` · [source](eclipse.html)

## Packaging

<img src="../../docs/gallery/round/soap.webp" width="100%" alt="Three round soaps on pink, wrapped in striped pleated paper: fig and mint in green, rose and clay in red, marigold oil in yellow">

**Decided:** striped paper, because folding it round a circle turns the stripes into a pinwheel for nothing. Colour and word change together between kinds, and nothing else does, so people find the one they had. `sn pack packaging` · [source](soap.html)

## App

<img src="../../docs/gallery/round/app.webp" width="100%" alt="A white screen with one red stop button, a voice as black bars running up to it, and the words: First the tamarind. Then the pepper, crushed, never powdered">

**Decided:** the button is as large as the moment is important. What was said runs into it from the left, and the time still empty waits on the right.<br>
**Stopped, then mended:** the older line of words was too faint, at 2.8 to 1. `sn pack app` · [source](app.html)

## Record

<img src="../../docs/gallery/round/record.webp" width="100%" alt="A record on a pale green deck, its label half red and half peach: Slack Water, Low Tide Radio">

**Decided:** the tide divides the label in two, and the name with it. A real record shines in two wedges because its grooves are rings, so this one does as well.<br>
**Stopped, then mended:** white on that red reached only 3.1 to 1, so the red went darker. `sn pack surface` · [source](record.html)

## Book

<img src="../../docs/gallery/round/well.webp" width="100%" alt="Looking up from the bottom of a stone well to a disc of blue sky, where somebody leans over the edge. Ines Adair, The Well">

**Decided:** the reader is put at the bottom. Is the person above help, or not? The title stands in the shade, where it can be read. `sn pack book` · [source](well.html)

## Map

<img src="../../docs/gallery/round/map.webp" width="100%" alt="Five coloured lines meet at a large station called Five Ways. Change here">

**Decided:** somebody standing in a crowd needs one answer: change here. It is drawn at the size of that need, and every line keeps to level, upright or 45 degrees. `sn pack sign` · [source](map.html)

## Stamp

<img src="../../docs/gallery/round/stamp.webp" width="100%" alt="An engraved stamp in dark green: a striped balloon with two people in its basket, on an orange envelope with a postmark">

**Decided:** one ink. Every shade is a line that swells or thins, as a steel engraver would cut it. The two passengers are tiny, because the air is the subject. `sn pack print` · [source](stamp.html)

## Chart

<img src="../../docs/gallery/round/daylight.webp" width="100%" alt="365 rays round a yellow circle marked Reykjavík, each as long as that day's light: 21 h 9 min on 21 June, 4 h 7 min on 22 December">

**Decided:** what should people say after looking? "The summer is enormous." So each day is a ray, as long as its light. Nothing is typed in: the page works out every day of 2027 from the latitude and the height of the Sun. `sn pack charts` · [source](daylight.html)

## Game

<img src="../../docs/gallery/round/game.webp" width="100%" alt="Moonlet: a small pink pixel moon with a flag on top and a ship flying round it. Press any key">

**Decided:** six colours for the moon, mixed by a four by four screen, the way small machines once had to. The scores wait at the bottom, because the middle belongs to play. `sn pack game` · [source](game.html)

## Product

<img src="../../docs/gallery/round/camera.webp" width="100%" alt="A silver and black camera on lavender, with an orange ring round its lens">

**Decided:** one lamp, up on the left, and one orange ring to say where to put your hand. Behind the front glass are more glasses, and each gives back its own small coloured picture of the lamp. `sn pack 3d` · [source](camera.html)

## Banner

<img src="../../docs/gallery/round/banner.webp" width="100%" alt="A golden dosa on a banana leaf. In Tamil: dosai, 40 rupees, six to eleven in the morning">

**Decided:** what, how much and when, for somebody going past on a motorbike. The leaf is the plate it comes on.<br>
**Stopped, then mended:** it had not said whether the food or the word comes first. The food does. No native reader has checked the Tamil yet. `sn pack banner` · [source](banner.html)

## Textile

<img src="../../docs/gallery/round/cloth.webp" width="100%" alt="Indigo cloth with one large ring of white in the middle and rows of small tied dots">

**Decided:** nothing here is drawn as a ring. Cloth is gathered and bound, thread keeps the dye out, and dye creeps under it. The page works that out for each point, so no two dots agree. `sn pattern` · [source](cloth.html)

## Make them again

```bash
node demo/round/round.mjs stills        # every picture; needs Chrome or Edge, and ffmpeg
node demo/round/round.mjs film          # the opening film of the front page
```

---

[The front page](../../README.md) · [Kestle, one client on every surface](../kestle/) · [Things to play with](../)
