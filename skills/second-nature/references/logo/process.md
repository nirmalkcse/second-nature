# From a brief to a chosen mark

*The order of work for a logo: what to find out, how to reach an idea that is not the usual one, what to draw, how to choose, and how to show it.*

Use it with [ideas.md](ideas.md) (moves and fields), [drawing.md](drawing.md) (making it), [lettering.md](lettering.md) (the name), [tests.md](tests.md) (whether it works), [systems.md](systems.md) (the versions) and [delivery.md](delivery.md) (the files). Evidence is graded A to D as in the rest of the library; unmarked advice is studio practice (D).

## Contents

1. The short version
2. What to find out first
3. Turn vague words into requirements
4. Look at the street it will stand in
5. Reach an idea
6. Draw in black
7. Choose
8. Show it
9. When the owner says no
10. Working with an image model
11. What the evidence supports
12. Checks

## 1. The short version

To begin, read this file and [drawing.md](drawing.md). Open the others when you reach them: time spent reading is time not spent drawing.

1. **Copy out every condition in the brief** (smallest size, stencil, one colour, a language, a thing they dislike). Each one applies to every file you hand over, the name as well as the symbol.
2. **Find the idea in what happens here** (section 5), and take the one where two facts become one shape.
3. **Draw it, look at it, and take things away** (section 6).
4. **Go through the conditions again**, file by file, before anything is shown.

```
     write ten ideas of one sentence each, from what happens at this client and nowhere else (section 5)
node scripts/logo.mjs deal <field> --name "<name>" --subject "<true fact>, <true fact>, <true fact>"
node scripts/logo.mjs name "<name>" --words "five, words, from, the, brief"
     draw three or more, in black, each as a file for: logo.mjs draw mark.mjs --out mark.svg
node scripts/logo.mjs test a.svg b.svg c.svg --rivals rivals/
node scripts/logo.mjs sheet a.svg b.svg c.svg --rivals rivals/ --word "<name>" --out sheet.html
     look at the sheet, choose, redraw, test again
node scripts/logo.mjs letters "<name>" --font face.ttf --even 0.5 --out name.svg
node scripts/logo.mjs kit mark.svg name.svg --title "<name>" --out logo/
```

Never show the first drawing. Never show only one, unless the owner asked for one.

## 2. What to find out first

Ask only for what the request does not already answer. Assume the rest, and say what was assumed.

| Ask | Because |
| --- | --- |
| What does it do, how, and what do people get from it? | Three answers in plain words. The mark usually comes from the second |
| Who has to recognise it, and where will they be? | The mark is for them, not for the person paying |
| Where will it be seen smallest, and where most often? | That place decides the kind of mark |
| Who else is on that shelf, street or screen? | It has to be told apart from these, not from all logos |
| What is true of this one and of none of the others? | One odd fact is worth ten adjectives |
| What must stay? | An old mark people know is worth more than a new one they do not |
| Who decides, and what have they already refused? | Saves a round |

**Does it need a symbol at all?** A short, unusual name set well is often enough. A symbol earns its place where the name does not fit: an avatar, an app icon, a stamp, the end of a pen. If none of these matter, draw the name.

## 3. Turn vague words into requirements

"Premium", "modern" and "friendly" cannot be drawn. For each such word ask three things: what should someone understand, what would they see that differs from the neighbours, and where would they meet it?

| Said | Asked | Became |
| --- | --- | --- |
| "Premium" | What do you do that cheap ones skip? "We soak the leather for two days" | Slow, heavy, one unbroken edge |
| "Modern" | Modern against whom? "The others all look like banks" | No shield, no blue, a mark that sits off-centre |
| "Friendly" | Friendly like whom? "Like the caretaker who knows your name" | Plain, sturdy, a small irregularity left in |

Then set the voice, which sets the tone before any shape does: five words this organisation would never say, five it says too often, and one short notice in its voice.

## 4. Look at the street it will stand in

Collect up to twenty marks from the same field and place, in black, without their names. Many sites serve theirs as SVG: save it from the page. Otherwise trace the outline roughly, which is enough to compare. Put them in one folder: `--rivals` measures against them. Five real neighbours beat none. With no way to look, say in the delivery that the street was not checked.

- What do most of them share? A shape, a letter in a tile, a leaf, a blue. That is used up.
- Which could swap names with no one noticing? The new mark must not be one of these.
- What does nobody do? Not always an opening: sometimes there is a reason. Ask what it is.

[ideas.md](ideas.md) lists what is used up in 39 fields. It is a start, not a survey: look at the real neighbours too.

## 5. Reach an idea

An idea fits in one sentence without the word "logo": *a comb whose back is a wave*. If the sentence needs "and also", there are two ideas; draw them apart.

1. **Begin with what happens here.** Write ten sentences about this client that would be false of the next one: what arrives, what is done to it, where, by whom, how it goes home. Turn each into a picture in one sentence. The best make two of them one shape: the handle that winds the clock *is* the hand of the clock. Test it by taking one half away. If a complete picture is left, the two were only put side by side: go back and find where they touch, what they share, or which line could be both.
2. **Empty the obvious.** Write the first ten things anybody would draw for this field. They are now unavailable, unless one can be turned until it is new.
3. **Pair words.** List words from the brief, then things, actions and materials beside each. Take two that are far apart and look for one shape that is honestly both. `logo.mjs name … --words` lists the pairs.
4. **Read the letters, last.** Turn them, mirror them, look at the holes. `logo.mjs name` says what a name offers. A lone initial is the easiest idea to reach and the hardest to own: keep one only if the thing it shows is seen before the letter is.
5. **Look at the real things.** Tools, offcuts, stains, stamps, the back of the building. `deal` names things to look at in each field. Work from photographs of real ones, not from other logos.
6. **Take five that differ.** Different kinds of mark, different moves. The fifth goes further than was asked for.

Ways to get unstuck: draw the wrong one on purpose; draw it with the other hand; draw it from memory an hour later and keep what survived; describe it by telephone to someone who draws it.

Mood boards help to agree on a tone. They do not contain the mark, and a mark built from one looks like the board's other members.

## 6. Draw in black

- **Many, small, fast.** Thirty in an hour, each the size of a stamp. Small drawings cannot hold detail, which is the point.
- **Black on white until the end.** If the idea dies without colour, colour was the idea, and few brands are known by colour alone (C, [tests.md](tests.md)).
- **Shape before detail.** Get the outline right as a solid. Then cut into it.
- **Unclear? Merge or remove, never add.** When someone does not see it, the pull is to add a door, a second hand, a hat. Each part makes the others smaller and the whole more of a cartoon. Give a part two jobs, change its proportions, or take away whatever competes with it.
- **Grid late.** A grid makes a good shape consistent. Started from, it makes every shape alike.
- **Write it, then look at it.** A drawing file is code, so it is easy to believe. Turn it into a picture and look before changing a number.

## 7. Choose

Put the candidates on one sheet in the same conditions: `logo.mjs sheet`. Compare only like with like: every mark at the same size, in the same places, with the same name in the same plain type.

1. Remove those that fail the smallest important place.
2. Remove those that could be swapped with a neighbour. The sheet puts each mark beside three other companies' names with the same first letter: one that looks at home there belongs to nobody, however well it is drawn.
3. Look at each as the person it is for, on a bad day. What does it ask of them, and what does it make them feel? A true picture of the wrong moment is still the wrong picture.
4. Show each to someone who has not heard the idea and ask what they see. If they never reach it, it is your idea and not the mark's.
5. For each one left, say what it does to you before saying why it is right. If nothing comes, remove it.
6. Leave the sheet for a day, or for as long as there is. Then describe each from memory. The ones that cannot be described are gone.
7. Keep three at most: the clear one, the warm one and the stretch.

Passing every measurement is not a reason to choose. In three blind trials (December 2026, one design a side) a designer with this package lost twice to one without it and drew once. The steps above come from those trials:

- A tidy initial that passed every test lost to a pen standing in water that failed two of them. The first was called anonymous; nobody else could easily have used the second. Small faults can be redrawn. An idea that belongs to nobody cannot.
- Both designers then drew a clock tower with a crank. One stood the crank beside the tower and added a door to make it clear. The other made the crank and the clock's hands one line, and bridged the name for the stencil the brief had asked for. Both judges chose the second.
- For adults afraid of water, one drew a face in the water and one a person standing in the shallow end. The judges split: the face was the harder one to copy, and it also showed the learners the moment they dread.

A mark that is only correct has not been finished. A mark that needs its explanation has not been started.

## 8. Show it

- **In place first.** A door, a tab, a parcel, a phone. Then alone on white.
- **Start with what was agreed.** One line of the brief, then the mark, then why it follows. Three sentences.
- **Name the risk.** "It is quieter than the others on the street. That is the point, and it needs the door to be painted."
- **Recommend one.** Say which and why. Showing three with no opinion hands the work back.
- **Ask for reactions in order:** what do you see, how does it feel, what does it get wrong? Not: do you like it?
- `templates/logo/presentation.html` is laid out this way.

Judge it as something people will see for ten years. A mark on its first day means nothing; use fills it. First reactions to well-known marks have been poor before (records, not proof: these are famous survivors picked afterwards). Nike's founder said he did not love the swoosh and thought it would grow on him.

## 9. When the owner says no

| They say | It often means | Do |
| --- | --- | --- |
| "Make it bigger" | It has no weight where they saw it | Check its ink against the text beside it |
| "It's too simple" | They cannot see the idea | Show it in place; if it is still unseen, the idea is not drawn clearly |
| "It looks like …" | It does | Put the two side by side. If they can be confused, stop |
| "Can we combine A and B?" | They like the outline of one and the spirit of the other | Ask which part of each; draw a new one rather than a join |
| "My family preferred C" | C is easier to describe | Take it seriously: that is a real test |
| They choose the one you like least | Often they know their people | Check that it passes, then make it as good as it can be |

## 10. Working with an image model

Useful for a hundred bad ideas in ten minutes, and for seeing what is typical: whatever it gives first is what everyone else will get. Weak at restraint, at knowing the neighbours and at drawing the same thing twice. Use it as a sketchbook, then draw the mark yourself, in vectors, from the idea.

It also matters legally. In the United States a prompt alone does not make the result yours under copyright (official guidance, January 2025); what a person drew or changed can be. Many plain marks fall outside copyright whoever drew them. Trademark protection is a separate question that rests on use. Ask a lawyer.

## 11. What the evidence supports

| Claim | What was found | Grade |
| --- | --- | --- |
| Simple logos are liked more | Not reliably. Across ten countries the more elaborate of 195 marks were liked more in the West and in Asia. Keep it simple because it has to work small, not because people prefer it | B |
| A picture of something real is remembered better | Yes, a little, in all three groups of countries studied | B |
| Design decides whether a logo is remembered | Hardly: 3 to 10% of the difference after one look. Exposure does the rest | B |
| Showing what you sell helps | Yes for unknown brands; little for known ones; it reverses for unpleasant products | B, one team |
| Circles mean trust, triangles mean energy | No fixed meanings. Rounder reads softer and sharper reads harder on average, when the words agree. The preference for curves was not significant for symbols | A for curves, B for logos |
| Asymmetry makes it exciting | It felt more exciting, and helped only brands whose character is exciting | B, one team |
| The golden ratio makes it beautiful | No dependable preference for it | A |
| Colour raises brand recognition by 80% | No brand study behind it could be found. Do not say it | none |

Most single logo studies used invented marks, short looks and one research team. Treat them as hints. Sources: Henderson and Cote 1998; van der Lans and others 2009; Luffarelli and others 2019 (two papers); Jiang and others 2016; Chuquichambi and others 2022; McManus and others 2010. Full entries are in [sources.md](../sources.md).

## 12. Checks

- [ ] The idea fits in one sentence
- [ ] Every condition in the brief was checked against every file, the name included
- [ ] It was looked at from the side of the person it is for
- [ ] Take either half of the idea away and the picture falls apart
- [ ] It would look wrong beside another company's name, and somebody who was not told said what it shows
- [ ] Five starting points differed in kind, and one was a stretch
- [ ] The real neighbours were collected and looked at, with their names removed
- [ ] Everything was decided in black
- [ ] The sheet was looked at, not only the numbers
- [ ] The recommendation names its own risk
- [ ] Nothing was justified by a shape's fixed meaning or by the golden ratio
