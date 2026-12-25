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

It reads the folder, names the kind of work and the lane, and says what people want from this trade, what its usual look is, what to take as given and the steps in order. That is the reading. More reading gave no better results, only slower ones.

**Fit in**: a small change to something that has a look. Follow what exists; it outranks everything here.
**Renew**: "make this better". Words, data and what works stay. Ask nothing: show it.
**Stand out**: a piece with a face of its own. Good means nobody takes it for somebody else's.

One line is enough to begin. Ask at most one question and do not wait for the answer. Say what you took as given, each with its other choice, so that one word changes it. What only they know is a gap the page asks for (`assets/fill.js`): an example at full size, marked so, never a fact.

## 2. Declare before you draw

Write three things down, and put them in the file:

- What is seen **first, second and last**: `data-stop="1"`, `"2"`, `"3"`. One element each. If two want to be first, the brief is not settled. Whoever reads only the first line must have the news; the wit comes second.
- **One word** for how it should feel. Check every choice against it.
- **What is true only of this subject**, as something you could point at: its material, its place, the shape of its day. The idea comes from there, not from the category.

To stand out, refuse most of the usual version and take an idea a colleague would not have guessed (`sn widen ask concept --subject "…"`). Colour covers as much as the piece can carry. One thing is unmistakably large. One element is memorable and the rest is quiet. If a competitor's name would fit on it, it is not done.

## 3. Make it with real content

Real words, real lengths, real numbers. Exact size from `sn format`; colour, type and motion from `sn palettes`, `sn type`, `sn motion`, or from the brand file. For screens, the floor in `references/interface.md` always applies.

For a piece with a face, make three small and rough, side by side (`sn concept board`), each from another idea and not another colour. Choose one by looking. Finish only that one. If you drew a figure, cover the words and ask somebody fresh what it is.

## 4. After every change, one command

```
sn next <file or address> --kind <page, app, tool, poster …>
```

It uses the page like an impatient person (every control, state and width, the keyboard, each form sent to a server that fails), looks at it from across the room, and says **the one thing to do now**: what does not work, then what cannot be read, then what is seen first, then the finish. Look at its pictures yourself before you believe it, and overrule it when your eye sees something worse.

It keeps every version. Later is not better: when it says a change made things worse, `--back` returns the best one. When it says that three changes gained nothing, the idea is weak: go back to step 2. A button that does nothing is not a detail. Never report as working what it calls dead.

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
| Everything here for one need; every guide; every tool | `sn map <need>`; `references/INDEX.md`; `references/tools.md` |

Open a file to answer a question you can put into words. At a third file, stop and build.
