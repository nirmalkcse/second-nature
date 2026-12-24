---
name: second-nature
description: "Design, redesign, build, check and repair anything visual, and refuse to show weak work: websites, apps, SaaS, desktop software and plugins, logos and whole rebrands, posters, flex banners and signs, packaging, print and PDF, decks, social, ads, email, games, illustration, motion and 3D. Looks at the drawn result, names what is wrong, repairs it one step at a time and judges it blind before anybody sees it. Use when someone asks to design, build, restyle, redesign, rebrand, animate, critique or fix something people will look at; says premium, polished, minimal, unique or on-brand; says something looks cheap, generic, cluttered, templated or AI-made; or asks for a visual result with no quality bar stated. Do not use for backend code, data pipelines, infrastructure or plain prose with nothing to lay out."
---

# Second Nature

Good design is over before anybody notices it: the poster is read in a second, the screen answers before they wonder, the brand is known before the name. This file is the way of working. Everything else is opened by name, when it is needed.

`sn` below is `node <this folder>/scripts/<name>.mjs`, or the `sn` command where the package is installed. If neither runs here, work from the cards in `assets/packs/` and look at the result with whatever you have.

## 1. Start with one command

```
sn start "<the request, in the words it came in>" [--dir <project>]
```

It names the kind of work, the lane, the exact size, what this project has already decided, what to decide now, and what stops the work. That is the reading. Do not open more files to be thorough: people using this skill got no better results from more reading, only slower ones.

**Fit in**: a change to something that has a look. Good means nobody notices. Follow what exists; the project's tokens, components and platform outrank everything here. A small fix gets a small fix.
**Stand out**: a piece with a face of its own. Good means nobody takes it for somebody else's.

Nobody to answer the questions? Answer them yourself and say what you assumed.

## 2. Declare before you draw

Write three things down, and put them in the file:

- What is seen **first, second and last**: `data-stop="1"`, `"2"`, `"3"`. One element each. If two things want to be first, the brief is not settled. Somebody who reads only the first line must have the news, and the wit comes second. Every fact in the brief has its place in that order, none of them tiny.
- **One word** for how it should feel. Check every choice against it.
- **What is true only of this subject**, as something you could point at: its material, its place, the shape of its day, the way its people talk. The idea comes from there, not from the category.

To stand out, name the usual version first and refuse most of it (`sn concept typical page`), then take an idea that a colleague would not have guessed (`sn widen ask concept --subject "…"`). Colour covers as much as the piece can carry. One thing is unmistakably large. One element is memorable and the rest is quiet. If a competitor's name would fit on it, it is not done.

## 3. Make it with real content

Real words, real lengths, real numbers; a missing fact is a labelled gap, never an invention. Exact size from `sn format`. Colour, type and motion from `sn palettes`, `sn type`, `sn motion`, or from the brand file. For screens, the floor in `references/interface.md` always applies. Start from a file in `templates/` when one fits its size and purpose, never because of how it looks.

For a piece with a face, make three small and rough, side by side, that differ in kind and not in colour. Choose one by looking. Finish only that one.

## 4. Look, repair, look again

```
sn look <file or address> --kind <poster, page, app …> --out look.png     what the eye meets first, what is wrong, and the one repair to make now
sn look … --done room,rank                                                 after a repair: the next one
```

Look at the picture yourself, small and then full size, before you read the findings. Then make **the one** repair it names, unless your own eye sees something worse: put the order right, take things away, change size, space, tone, colour, and only then detail. Look again. Decoration never repairs a weak order. Stop after three rounds: if it is still weak, the idea is, so go back to step 2.

Things with rules of their own have a check of their own, named on the card: `sn pdf`, `sn sign`, `sn host`, `sn film`, `sn audit`, `sn gate`, `sn brand check`.

## 5. Let somebody else judge it

You cannot judge what you just made. `sn judge prepare <file> --kind <kind>` makes a blind folder: the work beside other work, shuffled and unnamed. Give it to a person, or to an agent that has not seen this conversation. `sn judge settle` gives a place on a 0 to 100 scale with its width, or a reason to stop.

It may stop weak work. It cannot tell you that good work is great: only people can, and `sn measure plan <kind>` says how to ask them.

**Show only what got through.** Say in one line what was dropped and why.

## 6. Leave it better than you found it

`sn lock write <file>` records the colours, sizes and faces, so that the next piece belongs to this one. `sn learn note corrected "…"` keeps what the person told you, so that nobody has to say it twice. `sn rights <folder>` lists whose each font and picture is. For many pieces at once, `sn run` does the checks side by side and skips what has not changed.

## Whatever the task

- Text can be read: 4.5:1 or better, 3:1 when large. Everything that can be pressed is at least 44 by 44 on a touch screen, has a name, and shows when it has the focus.
- Nothing untrue: no invented figures, reviews, clients or urgency. Nothing says "sent" that was not sent.
- Respect settings: larger text, dark, less movement, more contrast.
- Principles, not costume: do not dress a product up as somebody else's. No trademarks, system fonts or pictures you have no right to.
- A rule here has a reason. Where the two disagree, follow the reason and say so.

## Tell them

What you made and the one idea behind it. What you decided for them. What was measured, with the figure, and what nobody has checked yet: feel on a real device, a proof from the printer, people it is meant for. Never call it smooth, polished or accessible on the strength of having read the code.

## Where the rest is

| | |
| --- | --- |
| A card for any part of design or kind of work | `sn pack list`, then `sn pack <name>`; `--levels` shows what skill looks like |
| Interface floor, everyday decisions, numbers, usual faults | `references/interface.md` |
| A whole app; a flow that can fail | `sn pack system`; `sn states`, `sn chains` |
| A rebrand | `sn brand`, `references/rebrand.md` |
| Improving code that exists | `sn improve <paths> --diff`, then `references/improve.md` |
| Every guide in a line; every tool in a line | `references/INDEX.md`; `references/tools.md` or `sn help` |

Open a file to answer a question you can put into words. At a third file, stop and build.
