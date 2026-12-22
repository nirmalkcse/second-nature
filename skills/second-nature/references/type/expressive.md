# Expressive type

*For making a title act out its meaning on a poster, cover, hero, pack or opening slide, with type standing still.*

Every move is shown as a finished composition in [../../templates/type/expressive.html](../../templates/type/expressive.html), where a button copies its full CSS. The snippets here are the part that does the work. For moving type see [../media/motion-graphics.md](../media/motion-graphics.md) section 3.

**Marks.** (Lupton, p. 104) credits an idea or example in Ellen Lupton, *Thinking with Type*, first edition, 2004. The wording, code and advice are ours. (suggestion) is ours with no source.

## Contents

1. Choose from the subject
2. The frame and the split word
3. Weight and pressure
4. Movement
5. Absence
6. Voice
7. Order, broken once
8. Scale
9. Repetition and time
10. Meeting
11. Built from a rule
12. One move, quiet setting
13. Print and phone
14. Checks

## 1. Choose from the subject

Write one plain sentence about the subject. Underline its verb. The verb picks the move (suggestion).

| The subject | Moves to try |
| --- | --- |
| runs out, fills up, weighs down | Squeeze, Sink |
| travels, returns, descends, follows | Leave and return, Drift, Staircase, Two directions, Follow the line |
| lacks, hides, keeps quiet | Hold the hole, Black out, Small in a big room |
| speaks, argues, announces | Two voices, Hang the name, Loud and quiet |
| slips, refuses, breaks | Trip one letter, One line slides out, Slice |
| is huge, plentiful, changes state | Too big for the page, Fill every line, Cross the edge |
| waits, rings, multiplies | Refrain, Echo outward, One letter multiplies |
| joins, faces, takes turns | Seam, Bridge, Checkerboard |
| is made, sorted, wrapped | Module letters, Letter as pattern |

- **The swap test.** Put a rival subject's name in the same layout. If it works as well, the move is decoration (suggestion).
- **No verb, no move.** A plain title in a good face beats an unearned effect.
- **Short words carry moves.** Use one to three words, or one short sentence.

## 2. The frame and the split word

Each move sits in a frame that clips and measures. `cqi` is 1% of the frame's width, so the composition scales whole.

```css
.m { position: relative; container-type: inline-size; overflow: clip; aspect-ratio: 4 / 5; font-synthesis: none; }
.m .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.m .note { font: 500 max(13px, 2.5cqi)/1.35 system-ui, sans-serif; }
```

**Avoid:** letters in separate elements as the only text. A screen reader may spell them out.

```html
<h1><i>C</i><i>L</i><i>O</i><i>S</i><i>I</i><i>N</i><i>G</i></h1>
```

**Prefer:** the whole word once, then the drawing of it, hidden from assistive technology.

```html
<h1><span class="sr">Closing</span><span class="word" aria-hidden="true"><i>C</i><i>L</i><i>O</i>…</span></h1>
```

- **Repeats are drawing.** Give every extra copy of a word `aria-hidden="true"`.
- **Facts stay plain.** Date, place, price and link sit in `.note`, at 4.5:1 or better.
- **Any font must survive.** Fit a line by measuring it, never by stretching it. The template's script sets each `data-fit` line in `cqi` once.

## 3. Weight and pressure

### Squeeze
- **Means it** when room or time runs out: last trains, deadlines, full houses. **Decoration** when only the logo is under pressure.
- **Readable:** close the gaps in one direction only. **Goes wrong** when the gaps are uneven: it looks like bad kerning. (Lupton, p. 104)
```css
/* <p class="word"><i style="--g:9">C</i><i style="--g:5">L</i><i style="--g:2">O</i><i>S</i><i>I</i><i>N</i><i>G</i></p> */
.word { position: absolute; inset: auto 0 5cqi 4cqi; display: flex; font: 900 20cqi/.8 Impact, sans-serif; }
.word i { flex-grow: var(--g, 0); } /* spare width is shared 9, 5, 2, so any font closes up */
```
### Sink
- **Means it** for burden, sleep, ballast, Mondays. **Decoration** when the subject is light.
- **Readable:** the top half identifies most Latin words, so cut below the middle. **Goes wrong** when the cut is shallow and looks like a trimming error. (suggestion)
```css
/* <p class="word">Monday</p> */
.word { position: absolute; left: 0; bottom: 0; font: 900 24cqi/1 "Arial Black", sans-serif; transform: translateY(23%); }
```

## 4. Movement

### Leave and return
- **Means it** for cycles: tides, seasons, shifts, subscriptions. **Decoration** when nothing comes back.
- **Readable:** keep one copy nearly whole. **Goes wrong** when the two parts do not add up to one letter: offset by exactly one frame. (Lupton, p. 104)
```css
/* <p class="word">tide</p><p class="word" aria-hidden="true">tide</p> */
.word { position: absolute; left: 27cqi; top: 0; font: 700 46cqi/1 Didot, Georgia, serif; }
.word + .word { left: -73cqi; } /* 27 - 100 */
```
### Drift
- **Means it** when something leaves for good: seeds, birds, letting go. **Decoration** when letters scatter with no path.
- **Readable:** let the first half of the word stand still. **Goes wrong** with random angles: gaps and turns should both grow along the way. (Lupton, p. 105)
```css
/* <p class="word">dande<i style="--n:1">l</i><i style="--n:2">i</i><i style="--n:3">o</i><i style="--n:4">n</i></p> */
.word { position: absolute; left: 5cqi; bottom: 9cqi; font: 400 14cqi/1 Palatino, Georgia, serif; }
.word i { display: inline-block; transform: translate(calc(var(--n) * .25em), calc(var(--n) * var(--n) * -.2em)) rotate(calc(var(--n) * 9deg)); }
```
### Staircase
- **Means it** for steps, descent, a process in order. **Decoration** when the lines are not a sequence.
- **Readable:** keep one step size and flush-left lines. **Goes wrong** when the last line leaves the frame. (suggestion, from stepped layouts in Lupton, pp. 154 to 155)
```css
/* <p class="word"><i style="--i:0">down</i><i style="--i:1">down</i><i style="--i:2">to the</i><i style="--i:3">river</i></p> */
.word { padding: 6cqi; font: 800 19cqi/1.02 Futura, "Century Gothic", sans-serif; }
.word i { display: block; margin-left: calc(var(--i) * 10cqi); }
```
### Two directions
- **Means it** for there and back, two languages, trade, opposed views. **Decoration** when both words point the same way.
- **Readable:** two short words, very large, turned as whole lines. **Goes wrong** when letters are stacked upright instead of turned. (Lupton, pp. 90 to 93)
```css
/* <p class="word up">there</p><p class="word down">back</p> */
.word { position: absolute; writing-mode: vertical-rl; font: 900 48cqw/.8 Impact, sans-serif; } /* cqw: on vertical text cqi is the other axis */
.up { left: 3cqw; bottom: 3cqw; transform: rotate(180deg); } .down { right: 3cqw; top: 3cqw; }
```
### Follow the line
- **Means it** when the words trace the thing: a groove, a route, a seam, a limb. **Decoration** when the curve belongs to nothing.
- **Readable:** give the SVG `role="img"` and a short label, and repeat the facts in plain type. **Goes wrong** on tight curves, where letter tops collide. (Lupton, p. 109)
```css
/* <svg viewBox="0 0 100 100"><path id="ring" fill="none" d="M50 10a40 40 0 1 1-.1 0"/><text><textPath href="#ring">Put the needle down and stay for the whole side</textPath></text></svg> */
svg text { font: 600 8px Futura, "Century Gothic", sans-serif; letter-spacing: .2px; }
```

## 5. Absence

### Hold the hole
- **Means it** for a vacancy, a loss, something saved or used up. **Decoration** when any letter could go.
- **Readable:** remove one inner letter from a word people know. **Goes wrong** when the gap closes: the empty space is the message. (Lupton, p. 105)
```css
/* <p class="word">te<span class="gone">a</span>m</p> */
.word { position: absolute; left: 3cqi; bottom: 3cqi; font: 900 33cqi/.8 "Arial Black", sans-serif; }
.gone { visibility: hidden; } /* keeps its width; display: none would not */
```
### Black out
- **Means it** for secrets, archives, censorship, finding a line in a crowd. **Decoration** when nothing was ever hidden.
- **Readable:** the words left must form one true sentence in order. **Goes wrong** if real confidential words sit under the bars: leave the bars empty. (suggestion)
```css
/* <p class="line"><i style="--w:3"></i>we <i style="--w:5"></i></p><p class="line">left <i></i></p><p class="line"><i></i>a light on</p> */
.line { display: flex; gap: .35em; margin: 5cqi; font: 700 7cqi/1 Rockwell, "Courier New", monospace; }
.line i { flex: var(--w, 1); height: 1em; background: currentColor; }
```
### Small in a big room
- **Means it** for quiet, intimacy, confidence, one rare thing. **Decoration** when the reader needs facts fast.
- **Readable:** 13 px or more, strong contrast, a line of 12 to 20 characters. **Goes wrong** when the text sits dead centre or another item shares the space. (suggestion)
```css
/* <p class="note">The smallest cinema in town. Nine seats.</p> */
.note { position: absolute; left: 50%; top: 62%; max-width: 13em; text-wrap: balance; }
```

## 6. Voice

### Two voices
- **Means it** for thought under speech, translation, question and answer. **Decoration** when both texts say the same thing.
- **Readable:** each voice must make sense alone, and the source order must make sense read aloud. **Goes wrong** when the voices differ by colour only. (Lupton, p. 82)
```css
/* <p class="said">How was school?</p><p class="meant">I ate alone</p><p class="said">Fine.</p><p class="meant">by the bins</p> */
.said { margin: 7cqi 7cqi 0; font: 600 4cqi/1.2 system-ui, sans-serif; }
.meant { margin: 3cqi 0 0 14cqi; font: italic 400 14cqi/.95 Didot, Georgia, serif; }
```
### Hang the name
- **Means it** when it matters who speaks: interviews, scripts, team pages. **Decoration** for one unnamed speaker.
- **Readable:** a `<dl>` keeps each name with its words. **Goes wrong** when a long name wraps: size the first column to the longest. (Lupton, p. 29)
```css
/* <dl><dt>Rosa:</dt><dd>I came for one summer.</dd><dt>Sam:</dt><dd>She still says she is leaving.</dd></dl> */
dl { display: grid; grid-template-columns: max-content 1fr; gap: 5cqi 2cqi; padding: 6cqi; font: 400 7.6cqi/1.06 Palatino, Georgia, serif; }
dt { text-align: right; } dd { margin: 0; }
```
### Loud and quiet
- **Means it** for public notices and claims. **Decoration** when the big words are only the longest ones.
- **Readable:** the big words read alone must still be true. "Every child swims free" survives as "child swims free". **Goes wrong** when a small "from" or "not" carries the truth. (Lupton, p. 60)
```css
/* <p class="stack"><span>Every</span> <b>child</b> <span>under eleven</span> <b>swims</b> <b>free</b></p> */
.stack { display: grid; gap: 2cqi; padding: 5cqi; font: 500 5cqi/1 system-ui, sans-serif; }
.stack b { font: 900 32cqi/.86 Impact, sans-serif; text-transform: uppercase; }
```

## 7. Order, broken once

### Trip one letter
- **Means it** for wit, imperfection, a small accident. **Decoration** when two letters trip.
- **Readable:** turn 10 to 20 degrees and keep the letter touching its neighbours. **Goes wrong** at 3 degrees, which looks like a bug. (Lupton, p. 104)
```css
/* <p class="word">WO<i>N</i>KY</p> */
.word { position: absolute; left: 4cqi; bottom: 9cqi; font: 900 21cqi/.8 "Arial Black", sans-serif; }
.word i { display: inline-block; transform: translate(.02em, .1em) rotate(17deg); }
```
### One line slides out
- **Means it** for freedom, dissent, the exception. **Decoration** when the line that moves says nothing special.
- **Readable:** lines of equal length make the block, and the moved line stays in reading order. **Goes wrong** on ragged text, where nobody sees the slip. (Lupton, p. 107)
```css
/* <p class="block"><span>Keep off the grass</span><span>Keep hold of hands</span><span class="out">Let the string run</span><span>Keep clear of dogs</span></p> */
.block { padding: 5cqi; font: 700 6.6cqi/1.25 Menlo, Consolas, monospace; text-transform: uppercase; }
.block span { display: block; } .block .out { transform: translateX(16cqi); }
```
### Slice
- **Means it** for rupture, faults, a split decision. **Decoration** on a calm subject.
- **Readable:** shift by less than one stem and cut near the middle. **Goes wrong** when a pale line shows between the halves: give both cuts the same points. (suggestion, from cut letters in Lupton, p. 59)
```css
/* <p class="word">fault</p><p class="word" aria-hidden="true">fault</p> */
.word { position: absolute; left: 3cqi; top: 20cqi; font: 900 42cqi/1 Impact, sans-serif; clip-path: polygon(-9% 0, 109% 0, 109% 44%, -9% 60%); }
.word + .word { translate: 6cqi 2cqi; clip-path: polygon(-9% 60%, 109% 44%, 109% 100%, -9% 100%); }
```

## 8. Scale

### Too big for the page
- **Means it** for awe, nerve, a very large thing on a small sheet. **Decoration** when the subject is modest.
- **Readable:** break a short word in two and crop the outsides only. **Goes wrong** when the crop turns one letter into another. (Lupton, pp. 38 to 39)
```css
/* <p class="word">wh<br>ale</p> */
.word { position: absolute; left: -4cqi; top: -9cqi; font: 900 66cqi/.76 "Arial Black", sans-serif; letter-spacing: -.09em; }
```
### Fill every line
- **Means it** for plenty, noise, markets, gigs. **Decoration** for a single short claim.
- **Readable:** order lines by reading, not by length. **Goes wrong** when a minor word becomes the largest: rewrite the line. (Lupton, p. 23)

**Avoid** `transform: scaleX(1.4)`, which bends the strokes. **Prefer** size, or a real width axis:
```css
/* <p class="stack"><b style="--s:23">Saturday</b><b style="--s:55">flea</b><b style="--s:28">market</b></p> */
.stack { padding: 5cqi; } .stack b { display: block; font: 900 calc(var(--s) * 1cqi)/.9 Impact, sans-serif; text-transform: uppercase; }
.wide { font-stretch: 125%; } /* needs a font with a wdth axis */
```
### Cross the edge
- **Means it** at a threshold: day and night, inside and outside, before and after. **Decoration** when the shape means nothing.
- **Readable:** check contrast on both grounds. **Goes wrong** when the two copies drift apart: same box, same font, one clip. (Lupton, p. 86, for text leaving a picture; the colour change is a suggestion)
```css
/* <i class="disc"></i><p class="word">eclipse</p><p class="word in" aria-hidden="true">eclipse</p> */
.m { --at: circle(31cqi at 62cqi 44cqi); } .disc, .word { position: absolute; inset: 0; margin: 0; }
.word { padding: 30cqi 0 0 4cqi; font: 800 22cqi/1 Futura, "Century Gothic", sans-serif; color: #07101d; }
.disc { background: #07101d; clip-path: var(--at); } .in { color: #ff735f; clip-path: var(--at); }
```

## 9. Repetition and time

### Refrain
- **Means it** for waiting, habit, insistence, a joke with a turn. **Decoration** when nothing changes at the end.
- **Readable:** same setting for each line, one change. Use a real list. **Goes wrong** when the turn is styled in three ways: colour is enough. (Lupton, p. 44)
```css
/* <ol><li>not yet</li><li>not yet</li><li>not yet</li><li class="now">now</li><li>too late</li></ol> */
ol { list-style: none; margin: 0; padding: 6cqi; font: 800 20cqi/1 Futura, "Century Gothic", sans-serif; color: #4c5426; }
.now { color: #7c2a00; }
```
### Echo outward
- **Means it** for sound, reach, growth. **Decoration** when the copies only fill space.
- **Readable:** widen each copy by more than the last, and keep the word to four or five letters. **Goes wrong** off centre: `letter-spacing` adds a gap after the last letter too. (Lupton, p. 105)
```css
/* <p class="rings"><i>ding</i><i style="--s:.4em">ding</i><i style="--s:.9em">ding</i><i style="--s:1.6em">ding</i></p> */
.rings { font: 700 10cqi/1.05 Rockwell, Georgia, serif; text-align: center; white-space: nowrap; }
.rings i { display: block; letter-spacing: var(--s, 0em); margin-right: calc(var(--s, 0em) * -1); }
```
### One letter multiplies
- **Means it** for making, popping, habits, crowds. **Decoration** when the letter's shape does not look like the thing.
- **Readable:** the whole word stays put and the copies are extra. **Goes wrong** when the copies are all one size. (Lupton, p. 105)
```css
/* <p class="word">popcorn</p><p aria-hidden="true"><i style="--x:70cqi;--y:20cqi;--z:40cqi">o</i><i style="--x:44cqi;--y:44cqi;--z:18cqi">o</i><i style="--x:18cqi;--y:30cqi;--z:12cqi">o</i></p> */
.word { position: absolute; left: 5cqi; bottom: 6cqi; font: 900 17cqi/.8 "Arial Black", sans-serif; }
[aria-hidden] i { position: absolute; left: var(--x); top: var(--y); font: 900 var(--z)/.7 "Arial Black", sans-serif; }
```

## 10. Meeting

### Seam
- **Means it** for two people, two sides, before and after, credits. **Decoration** when the halves do not pair.
- **Readable:** each row reads across as one phrase. **Goes wrong** when the gap is a full word space or more: the seam falls apart. (Lupton, pp. 72 and 106)
```css
/* <p class="pairs"><span>come early</span> <span>stay late</span> <span>bring cake</span> <span>or a song</span></p> */
.pairs { display: grid; grid-template-columns: 1fr 1fr; gap: 0 1.6cqi; font: 400 9cqi/1.12 Didot, Georgia, serif; white-space: nowrap; }
.pairs :nth-child(odd) { text-align: right; font-style: italic; }
```
### Bridge
- **Means it** for a crossing, an opening, a turning point. **Decoration** when the long line is only a pull quote.
- **Readable:** the line runs edge to edge and the columns stay short. **Goes wrong** when a column touches it: leave the space of one line. (Lupton, p. 106)
```css
/* <p class="note">North bank. Boatyard, late bus home.</p><p class="span">a hundred and twelve steps across</p><p class="note">South bank. Bakery, morning sun.</p> */
.span { margin: 12cqi 0; text-align: center; font: italic 400 5.8cqi/1 Palatino, Georgia, serif; white-space: nowrap; }
.note { width: 30cqi; margin: 5cqi; } .span + .note { margin-left: auto; }
```
### Checkerboard
- **Means it** for games, turns, short poems, opening hours. **Decoration** when the words are not separate beats.
- **Readable:** row by row, in source order, one or two words to a square. **Goes wrong** when people read down: keep the rhythm of rows strict. (Lupton, p. 107)
```css
/* <ul><li>Chess</li><li>club</li><li>Wed.</li><li>7 pm</li></ul> */
ul { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(4, 1fr); font: 700 5.3cqi/1 Didot, Georgia, serif; }
li { aspect-ratio: 1; padding: .5em; box-sizing: border-box; background: #2f241c; color: #f2e6d5; }
li:nth-child(4n+1) { grid-column: 1 } li:nth-child(4n+2) { grid-column: 3 } li:nth-child(4n+3) { grid-column: 2 } li:nth-child(4n) { grid-column: 4 }
```

## 11. Built from a rule

### Module letters
- **Means it** for makers, tiles, machines, early computing. **Decoration** as a general sign of technology.
- **Readable:** two to six letters. Fix stroke, gap and counter first. **Goes wrong** when curves are faked with stair-steps: choose square forms. (Lupton, pp. 24 and 58 to 59)
```css
/* <svg viewBox="0 0 9 5" role="img" aria-label="Til"><path d="M0 0h3v1h-1v4h-1v-4h-1zM4 0h1v1h-1zM4 2h1v3h-1zM6 0h1v4h2v1h-3z"/></svg> */
svg { width: 90cqi; margin: 5cqi; fill: currentColor; shape-rendering: crispEdges; }
```
### Letter as pattern
- **Means it** for a pack, a lining, a shop bag, one strong initial. **Decoration** when the glyph is not in the name.
- **Readable:** the name sits on a plain label, never on the pattern. **Goes wrong** when the pattern is as strong as the label. (Lupton, p. 124)
```css
/* <svg viewBox="0 0 100 100" aria-hidden="true"><pattern id="p" width="25" height="25" patternUnits="userSpaceOnUse"><text x="12.5" y="21">&amp;</text></pattern><rect width="100" height="100" fill="url(#p)"/></svg> */
svg text { font: 700 27px Didot, Georgia, serif; text-anchor: middle; fill: currentColor; }
```

## 12. One move, quiet setting

- **One move for each piece.** Two moves compete and the reader decodes neither (suggestion). A series may share one move, or give each piece its own inside one fixed setting.
- **The rest is calm:** one text size, one text face, one margin, two or three colours. [../originality.md](../originality.md) section 5 says where to spend.
- **Keep the move off** controls, navigation, prices, warnings and body text.
- **Leave space for it.** Half the frame empty is normal: Sink and Hold the hole need it to work.
- **Repeat visits wear it out.** Use moves on openers, not on a screen people see every day (suggestion).

## 13. Print and phone

- **Cropped moves need bleed:** 3 mm, or 0.125 in in the US. Cut a clear part of the letter. A cut under about 2 mm looks like a trimming fault (suggestion).
- **Keep facts 5 mm or more inside the trim.** See [../media/posters-outdoor.md](../media/posters-outdoor.md) section 4.
- **Embed the fonts.** A system stack changes the picture on another machine. For print or a fixed image, ship one licensed font and check the exported file.
- **On a phone,** change the frame's shape, not the move. A wide Squeeze works at 5:3; a hero may need 4:5.
- **`cqi` does not grow with zoom.** Facts take `rem` or a `max()` floor, and must reflow at 320 px (WCAG 2.2, SC 1.4.4 and 1.4.10).
- **A square social crop** can remove the part that carries the meaning. Set each ratio by hand.

## 14. Checks

- [ ] The subject's verb names the move, and the swap test fails for a rival.
- [ ] There is one move, and everything around it is quiet.
- [ ] A person who has not seen it reads the word aloud correctly in two seconds.
- [ ] The full word is in the markup once, and split or repeated letters are `aria-hidden`.
- [ ] Facts are live text, 13 px or more, 4.5:1 or better on every ground they touch.
- [ ] No letter is stretched, and `node scripts/typecheck.mjs <file>` reports nothing.
- [ ] It holds at 390 px, at 1400 px, and with the first font in each stack removed.
- [ ] The crop, slip or gap is large enough to be meant.
- [ ] Print: bleed is set, facts are inside the safe area, and fonts are embedded.
