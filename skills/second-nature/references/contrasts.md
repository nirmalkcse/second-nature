# Contrasts

*The rules that decide whether an interface looks made or generated, each as a line you can test and a pair you can copy: avoid, prefer.*

Read this once before writing interface code, then build. Reasons and exceptions are in the linked files. Tokens are from `assets/tokens.css`; use the project's own names where it has them. A brief, a brand or an existing system outranks anything here.

## Contents

1. Hierarchy and layout
2. Type
3. Colour, surface and light
4. Components and states
5. Words
6. Motion
7. Defaults to refuse
8. Upgrading what exists
9. Before you say it is done
10. Checks

## 1. Hierarchy and layout

- **Separate with space first, tone second, a hairline third, a box last.** A border and a shadow and a tint on one group is three answers to one question.
- **Space inside a group is at most half the space around it.**
- **Set one thing off the grid, on purpose.** Equal columns all the way down read as a template.
- **Pick a density and keep it**: calm (one idea a screen), working, or dense (tables, panes, command bars).
- **At 1440 × 900 and 390 × 844 the first screen shows what it is, one thing to look at and one thing to do.**
- **Align by eye.** Round and pointed shapes need to overshoot; capitals sit high in a button.

```css
/* avoid */ .group { border: 1px solid #ddd; border-radius: 12px; box-shadow: 0 2px 8px #0002; padding: 24px; margin: 24px 0 }
/* prefer */ .group { padding-block: var(--sn-space-4) } .group + .group { margin-top: var(--sn-space-12); border-top: 1px solid var(--sn-separator) }

/* avoid */ .features { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px }
/* prefer */ .features { display: grid; grid-template-columns: 5fr 2fr; gap: var(--sn-space-12) } /* one large, the rest a plain list beside it */

/* avoid */ .hero { min-height: 100vh; display: grid; place-items: center }
/* prefer */ .hero { padding-block: clamp(3rem, 9vh, 7rem) var(--sn-space-12) } /* the next section shows its edge */

/* avoid */ .play svg { margin: 0 }
/* prefer */ .play svg { translate: 6% 0 } /* a triangle's weight sits left of its box */
```

More: [layout](layout.md) · [geometry](geometry.md) · [simplicity](simplicity.md)

## 2. Type

- **One or two families.** Two only when they differ in structure, and each has a job.
- **Large type is tight, small type is not.** About -0.02 to -0.04em at display size, 0 at body, +0.02 to +0.08em on small capitals.
- **Line height falls as size rises:** 1.5 to 1.6 body, 1.0 to 1.15 display.
- **Lines hold 60 to 70 characters.** `65ch` does not give that: we measured 73 to 86, because `ch` is the width of a zero.
- **Every number that is compared or changes is tabular.**
- **A fallback face is matched, so the page does not jump.**

```css
/* avoid */ p { max-width: 65ch }
/* prefer */ p { max-width: 30em; text-wrap: pretty } h1, h2 { text-wrap: balance }

/* avoid */ h1 { font-size: 64px; line-height: 1.5 }
/* prefer */ h1 { font-size: clamp(2.5rem, 6vw, 5rem); line-height: 1.02; letter-spacing: -0.03em }

/* avoid */ .price { font-weight: 700 }
/* prefer */ .price, td, time { font-variant-numeric: tabular-nums }

/* avoid */ @font-face { font-family: Display; src: url(d.woff2) }
/* prefer */ @font-face { font-family: Display; src: url(d.woff2); font-display: swap }
             @font-face { font-family: "Display fallback"; src: local(Georgia); size-adjust: 96%; ascent-override: 92% } /* measure yours */
```

More: [typography](typography.md) · [typography-color](typography-color.md)

## 3. Colour, surface and light

- **Name colours by job**, never by hue: ground, ink, main, support, accent, danger.
- **Build steps in OKLCH**, so hover is the same distance away in every hue.
- **The accent marks what can be acted on or must be noticed.** It is not used on headings, icons and borders as well.
- **How much colour depends on the piece.** 60-30-10 is a habit from interiors with no research behind it: fair for tools, too timid for a poster or a landing page.
- **Pass 4.5:1 for text and 3:1 for large text and control edges, then check APCA** for muted labels on dark or tinted grounds.
- **One light, from above.** Shadows are tinted by the ground, soft, in two or three layers.
- **On dark, higher means lighter.** Shadows hardly show.

```css
/* avoid */ .btn { background: #6366f1 } .btn:hover { background: #4f46e5 } .tag { color: #6366f1 } h2 { color: #6366f1 }
/* prefer */ .btn { background: var(--sn-accent) } .btn:hover { background: oklch(from var(--sn-accent) calc(l - .04) c h) }

/* avoid */ .muted { opacity: .5 }
/* prefer */ .muted { color: var(--sn-label-2) } /* a checked colour, on every ground it is used on */

/* avoid */ .card { box-shadow: 0 10px 30px rgba(0, 0, 0, .15) }
/* prefer */ .card { box-shadow: 0 1px 1px oklch(.3 .03 60 / .06), 0 6px 16px -6px oklch(.3 .03 60 / .14) }
```

More: [color](color.md) · [color/combining](color/combining.md) · [materials-depth](materials-depth.md)

## 4. Components and states

- **Design eight states:** rest, hover, focus, pressed, disabled, busy, empty, failed. The last three are where products feel unfinished.
- **A skeleton has the size and place of what replaces it**, and appears only after about 300 ms.
- **Empty says what goes here and gives the first action.** Failed says what happened, keeps what was typed and offers the way out.
- **Common controls are visible; rare ones are one step away** in a drawer, a menu or the command bar.
- **44 × 44 px on touch**, even when the drawing is smaller.
- **An overlay takes focus, keeps it, closes on Escape and gives it back.** `<dialog>` opened with `showModal()` does most of this. `popover` closes on Escape but does not keep focus.
- **Test with the longest real string**, the shortest, and none.

```html
<!-- avoid --> <div class="btn" onclick="save()">Save</div>
<!-- prefer --> <button type="submit" aria-busy="true">Saving…</button>

<!-- avoid --> <p>No data</p>
<!-- prefer --> <p>No invoices yet. The first one takes about a minute.</p> <a href="/new">Write an invoice</a>

<!-- avoid --> <p class="error">Something went wrong</p>
<!-- prefer --> <p id="e" role="alert">That card was declined. Nothing was charged. Try another card.</p>
```

```css
/* avoid */ :focus { outline: none }
/* prefer */ :focus-visible { outline: 2px solid var(--sn-focus-ring); outline-offset: 2px }

/* avoid */ .icon-btn { width: 24px; height: 24px }
/* prefer */ .icon-btn { position: relative; width: 24px; height: 24px } .icon-btn::after { content: ""; position: absolute; inset: -10px }

/* avoid */ .name { white-space: nowrap }
/* prefer */ .name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0 } /* and the full name on its page */
```

More: [recasts](recasts.md) for forms that are not the usual one · [components](components.md) · [feedback](feedback.md)

## 5. Words

- **Say what it is, in words a customer would use.** If a competitor could sign the headline, write another.
- **Buttons say what happens:** "Send invoice", not "Submit".
- **No invented facts.** No numbers, quotes, logos or ratings that are not true. Leave a labelled gap.
- **One small label above a heading only when it tells people something the heading does not.**

| Avoid | Prefer |
| --- | --- |
| Elevate your workflow | See who has not paid you yet |
| Trusted by 10,000+ teams | [Customer count: ask the client] |
| Lightning-fast performance | Opens in under a second on a five-year-old phone (only if measured) |
| FEATURES above "Our features" | The heading alone |

More: [writing](writing.md)

## 6. Motion

- **Animate `transform`, `opacity` and `clip-path`.** `filter` rarely; never `width`, `height`, `top` or `margin` on every frame.
- **Things arrive fast and settle; they leave faster than they came.**
- **What a hand moves uses a spring; what appears by itself uses a curve.**
- **One arranged moment per page.** Not every section fading up on scroll.
- **Content is visible before the script runs.**
- **Reduced motion keeps the meaning:** a fade, or an instant change, in place of travel.

```css
/* avoid */ .panel { transition: all .3s ease }
/* prefer */ .panel { transition: transform .32s cubic-bezier(.22, 1, .36, 1), opacity .2s } .panel[data-closing] { transition-duration: .18s }

/* avoid */ .reveal { opacity: 0; transform: translateY(24px) } /* on every section */
/* prefer */ @view-transition { navigation: auto } .product-photo { view-transition-name: photo } /* one object that travels */

/* prefer */ @media (prefers-reduced-motion: reduce) { .panel { transition: opacity .15s } .panel[data-closing] { transform: none } }
```

More: [motion](motion.md) · [motion-recipes](motion-recipes.md) · [performance-recipes](performance-recipes.md)

## 7. Defaults to refuse

Not wrong in themselves. They are what arrives when nobody decided. Keep one only when the subject asks for it, and be able to say why.

| First default | The escape everyone takes | Ask instead |
| --- | --- | --- |
| Purple to blue gradient | Cream, a serif and terracotta | What colour is the real thing? |
| Inter or the system face for everything | A thin high-contrast serif, one word in italic | What lettering already lives in this world? |
| Centred headline, two buttons, floating screenshot | Bento grid | What would they see first if they walked in? |
| Three cards with icons in tinted squares | Tiny mono capitals and hairlines everywhere | Is it a list, a table, a route, a scale? |
| Pill label above the headline | Coordinates and version numbers in the corner | Does the headline already say it? |
| Rows of logos, big round statistics | Film grain and a glow | What proof do we have? |
| Everything fades up on scroll | Smooth-scroll hijacking, a custom cursor | What one change needs showing? |
| Glass panels, 24 px corners on all | Black ground, one neon colour | What is it made of? |

`node scripts/distinct.mjs page.html` finds these on the drawn page and says how typical the whole is. `node scripts/widen.mjs worn` lists the looks.

## 8. Upgrading what exists

1. Read `DESIGN.md` and `.second-nature/lessons.md` if they are there.
2. Keep routes, logic, data bindings, test ids, names, analytics hooks and accessibility attributes exactly as they are.
3. Work in passes, each one a small diff that runs: tokens, then spacing, then type, then hierarchy, then states, then motion.
4. Change shared components, not each use of them.
5. Then ask whether polish is enough. If the structure is the problem, say so and show a sketch ([signature](signature.md)).
6. Run `proof.mjs before after`.

## 9. Before you say it is done

```sh
node scripts/audit.mjs src/              # the code
node scripts/gate.mjs http://localhost:3000/   # the drawn page: contrast, phone width, names, targets, sameness
node scripts/lock.mjs check http://localhost:3000/   # drift from DESIGN.md, if there is one
```

Fix what they name, then run them again. Then look at the page yourself, at both sizes, and fix the weakest part. Say what you could not check.

## 10. Checks

- [ ] Each group is separated by one device, and gaps inside groups are smaller than gaps between
- [ ] The first screen works at 1440 × 900 and 390 × 844
- [ ] One or two families, balanced headings, tabular numbers, lines of 60 to 70 characters
- [ ] Colours come from named jobs; the accent marks only what can be acted on or must be noticed
- [ ] All eight states exist, and empty and failed say what to do next
- [ ] No invented fact, no headline a competitor could sign
- [ ] One arranged moment; everything else answers quickly; reduced motion keeps the meaning
- [ ] Every default from section 7 that is still there has a reason
- [ ] The three commands in section 9 pass
