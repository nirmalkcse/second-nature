<img src="gallery/bands/standard.webp" width="100%" alt="">

# A standard for finished design work

*Version 1.0, December 2026. Nine requirements that a poster, a page, a panel, a sign or a logo can meet or fail, each with a way to show it. You can use it with any tools, or none. The commands named here are one way.*

Standards tell you whether text has enough contrast and whether a PDF can be read aloud. None says when a piece of design may be shown. So studios argue it out each time, and an agent that makes forty versions has no reason to stop at a good one. This is our proposal for that gap. It borrows every limit that already has an owner and says plainly which limits are ours.

**Must** means the work does not conform without it. **Should** means a written reason is needed to leave it out.

## Three marks

| Mark | Requirements | What may be said |
| --- | --- | --- |
| **Checked** | 1 to 6 | "Nothing measurable is wrong with it." |
| **Judged** | 1 to 8 | "People, or judges who did not make it, prefer it to work of a known level." |
| **Proven** | 1 to 9 | "It did the job it was made for, with this many people, this surely." |

A mark belongs to one version of one piece, on one date. It ends when the piece changes. Do not add the marks up, average them or print them on the work.

## The nine requirements

### 1. It declares its order

The maker **must** name what is seen first, second and last, and one word for how it should feel, before the work is drawn.
*Shown by:* `data-stop="1"`, `"2"`, `"3"` in HTML or SVG, or three boxes in per cent for a picture, and one line of text.
*Why:* a design cannot fail an order that nobody declared.

### 2. The order is what the eye meets

At a glance, half-closed eyes, in grey and at the size of a thumbnail, the first stop **must** be the strongest thing there.
*Shown by:* `sn look`, or by squinting at it from across the room and asking somebody else what they saw first.
*Limit:* ours. The check knows contrast, size and place. It does not know meaning, and it has not been compared with eye-tracking.

### 3. Everybody it is for can read and use it

- Text on screens **must** meet WCAG 2.2 AA: 4.5:1, or 3:1 when large. Print and signs **must** meet the same ratios as inks or materials.
- Controls **must** have a name, a visible focus and a target of at least 24 by 24 px, and **should** have 44 by 44 on a touch screen. They **must** work by keyboard.
- Movement **must** stop for people who ask for less of it. Nothing flashes more than three times a second.
- Letters on a sign **must** be large enough for the distance and speed at which it is met, and for the angle.
- A PDF for the public **must** carry tags, a title, a language and a reading order.

*Shown by:* `sn gate`, `sn audit`, `sn film`, `sn sign check`, `sn pdf check --for access`, and one pass with a keyboard and a screen reader, which no tool replaces.
*Limits:* WCAG 2.2 (W3C, 2023), PDF/UA (ISO 14289), and the 2018 guide of the United States Sign Council for signs. Lighting and glare are estimates.

### 4. It survives where it will live

It **must** be looked at in its real conditions before it is shown: the smallest and largest size, light and dark, the longest words and none at all, one colour, the distance, the program that will hold it, the client that will open the message.
*Shown by:* `sn sign see`, `sn host sheet`, `sn mail`, `sn logo`, a print at full size, a phone in the sun.
Conditions that nobody looked at **must** be named beside the work.

### 5. It is true, and it is yours to use

Every figure, quote, client and claim **must** have a source outside the design. Every font, picture, icon, sound and model **must** have an owner, a licence and a place where the proof is kept. A piece made with a model **must** say so wherever people could take it for a photograph or a person.
*Shown by:* a `RIGHTS.md` (`sn rights <folder>` drafts it).

### 6. It belongs

Colours, type, spacing and marks **must** come from the brand or the project's own system where there is one. Each departure **must** have a reason in writing. Without a brand, the choices **must** be written down once the design is chosen, so that the next piece belongs to this one.
*Shown by:* `sn brand scan`, `sn lock`.

### 7. It is not anybody's

A piece that is meant to stand out **must not** be mistaken for the usual thing in its category, nor for a competitor's. Put another name on it: if it still fits, it fails. Work inside an existing product is exempt. There, being noticed is the fault.
*Shown by:* `sn distinct`, `sn concept typical`, a sheet of six competitors with this one among them.
*Limit:* ours, from counts on a small set of pages. It ages: the figures carry a date.

### 8. Somebody else has judged it

At least two judges who did not make it, and were not told who did, **must** compare it with other work in both orders, and name its faults first. A fault that both see **must** be mended. The result **must** be given with its width. "It cannot be told" is a result.
*Shown by:* `sn judge`, or by people with the ballot that it writes.
*Why in pairs:* people agree far better on which of two is stronger than on a score. When the judges are models, say so: they can be led, and they tend to like what models make.

### 9. It did its job

One measure, one pass line and the number of people **must** be written down before anybody sees the result. The answer **must** be reported with its interval, whichever way it went.
*Shown by:* `sn measure plan <kind>`, then `rate`, `versus`, `prefer` or `times`.
*Examples:* 16 of 20 say what a poster is for after one second. Seven of ten draw the part of a logo that carries the idea, a day later. People find the late van in under five seconds.

## The Design Judgement Scale

For requirement 8. Five places, each a description that can be checked against the picture.

| Place | Name | The sign of it |
| --- | --- | --- |
| 10 | Broken | Cannot be read or used as it stands: cut off, too faint, colliding |
| 30 | Weak | Works, but nobody decided anything: a stock template with the words changed |
| 50 | Competent | A careful professional would deliver it. Nothing a client would name as wrong. Forgotten tomorrow |
| 70 | Strong | One clear idea that belongs to this subject, carried through every part |
| 90 | Outstanding | People who know the field would keep it as a reference |

One level is about the distance at which the better piece is chosen four times in five. Places come from choices between pairs, never from adding up measurements. A place without its width **must not** be quoted. Nobody may give 90 to their own work, and no program may give it at all: it takes people.

The scale is new. The order of our own reference pictures (one brief, made at 10, 30, 50 and 70) was confirmed by two judges who did not know it. They were models, and that is all that has been tested so far.

## Levels of skill

For people, teams and agents, not for pieces. Each of the cards (`sn pack list`) describes four levels for its part of design by what can be seen in the work: borrowed, sound, owned, and work that changes how others do it. A person is at the highest level whose signs are **all** there in three pieces in a row. Use it to choose what to learn next. It was not made for hiring or pay, and has not been tested for either.

## Saying that a piece conforms

Put this beside the work. The template is `templates/docs/design-statement.md`.

```
Piece       Winter timetable poster, A1, version 3, 24 December 2026
Mark        Judged
First seen  the time · then what happened to it · then the boat that sails
Feeling     level-headed
Not looked at   after dark; on the Skerra pier, where the lamp is sodium
Rights      RIGHTS.md, 0 open
Judges      two, blind, both orders, not people: 70 (28 to 92)
Measure     not yet run. Pass line: 16 of 20 name the boat in doubt after one second
```

A statement with an empty line is more use than one without the line.

## What this standard leaves out

It does not say what is beautiful, and conforming work can still be dull. It covers the piece, not whether the thing ought to exist: for that see `references/responsibility/ethics.md`. It has been used by its authors and not yet by anybody else, so expect it to be wrong in places. Changes are listed in the changelog. A limit changes only with a source or a trial, and both are written next to it.

You may copy, translate and adapt this text under the licence of the repository. If you change a **must**, give your version another name.
