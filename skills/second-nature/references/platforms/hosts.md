# Inside another program: panels, plug-ins, windows and the tray

*Designing what lives in somebody else's window: browser extensions, plug-ins, task panes, and the frame of a desktop program.*

A panel is a guest. The host owns the colour, the type, the focus and the frame, and it was there first. The person did not open your product; they were busy with something else and needed one thing. So the measure of a good panel is the opposite of a good website's: nobody should notice where the host stops and you begin.

**Goes further:** [platforms/cross-platform](cross-platform.md) (Windows and web shells in general) · [platforms/apple](apple.md) (macOS) · [components/overlays](../components/overlays.md) (side panels you own yourself) · [writing](../writing.md) (short words).

Sizes, variables, icons and store rules for 17 hosts are data, each with its source and the day it was read: `assets/hosts.json`. Print one with `sn host <name>`. This guide holds what a table cannot.

## Contents

1. Decide first
2. What the host owns
3. Colour from the host
4. Narrow layouts
5. States
6. Starting and checking
7. The store listing
8. Desktop windows
9. Tray and menu bar
10. Checks

## 1. Decide first

Answer these before drawing. Each one can end the project early, which is cheaper than a review that refuses it.

| Question | Why it comes first |
| --- | --- |
| Does the host already have a part for this? | A tree view, a menu item, a command or a setting is faster, matches every theme, and is maintained by somebody else. Draw your own panel only for what none of them can show |
| What is the person in the middle of? | The panel should already know: the selected cell, the open file, the page. If it must ask, it is a form, not a panel |
| What is the one line they came for? | It goes at the top, in the largest type. Everything else is a reason to scroll |
| Does it stay open or come and go? | A popup dies when the person clicks elsewhere, and loses what was typed unless you kept it. Work that lasts over a minute belongs in a side panel or a tab (convention) |
| What may it read? | Ask for the least, at the moment it is needed. Every permission is a line in the warning people see before installing |

## 2. What the host owns

- **The frame.** Title, close button, resize edge. Do not draw a second title bar under the first. One line with your mark and the one control that changes everything is enough.
- **The width.** In most hosts the person drags it or the host fixes it. Design at the smallest width first, then look at the largest: a panel stretched to 640 px with full-width buttons looks like a mistake.
- **The type.** The host's face at the host's size. Your brand typeface beside a menu in another face reads as an advertisement.
- **The main button.** Take the host's button colour. A purple button in a blue program is a question the person has to answer every time.
- **The keyboard.** Escape, Ctrl+S and the function keys may belong to the host. Take none without checking its list.

**The brand gets one moment.** The mark, small, once, in the host's ink, with at most one colour of your own. The store listing is where the brand may speak; there it is judged next to others. (Convention, and written into several stores' review rules.)

The exception is a browser extension. The browser gives you no colours at all, so the neutral greys are yours to choose, and the main button may carry your accent.

## 3. Colour from the host

Hosts pass their theme in four ways, and each has its own trap.

| Way | Hosts | Trap |
| --- | --- | --- |
| CSS variables | VS Code, Figma, Adobe | A theme somebody made at home may leave any of them out. Always give a fallback, and make it a system colour (`Canvas`, `CanvasText`), not your own hex |
| A script object | Office | Four colours only. Mix the rest from ink and ground |
| The name of a theme | Teams | You carry the palettes. Put the name in the address too, or the first paint is white in a dark room |
| Nothing | Browser popups, Google, Shopify | Follow the computer's setting in a browser; stay light where the host stays light |

Rules that hold in all of them:

- **One file maps the host's names to yours.** The panel itself uses only your names. Moving to a second host is then one more map.
- **The computer's dark setting is not the host's.** `prefers-color-scheme` says what the computer is set to. VS Code can be dark on a light computer. Use the host's class or name, not the media query.
- **Use pairs that belong together.** Ink on ground, button ink on button. Mixing a colour from one pair with another is how a panel passes in the default theme and fails in the next.
- **Even the host's own pairs can be too faint.** Measured against the published values, December 2026 (A): Figma's secondary text is 4.0 to 1, white on its blue 3.0; the error red of VS Code's light theme on the sidebar 3.2; the red in Google's add-on stylesheet 4.1. So put a status colour on a mark, and leave the words in the ink.
- **High contrast is a third theme, not a darker one.** Lines must be drawn where a tint did the work before, because tints vanish. Transparent borders on buttons cost nothing and become the edge. The mechanics are in [accessibility](../accessibility.md#9-visual-contrast-spacing-zoom-modes).

## 4. Narrow layouts

Most trouble starts with a wide design made small. Draw the 300 px one first.

- **One column, one idea in a row.** Time, then state. A second column appears only when there is room for two that can each stand alone, about 600 px (estimate).
- **No tables under 400 px.** Each row becomes a label and a value, or a line with a second quieter line. A panel that scrolls sideways hides half of itself without saying so.
- **The main action stays in sight.** A bar at the bottom that does not scroll, with the middle scrolling above it. Under 260 px of height let it scroll too: a pinned bar would leave no room to read.
- **Full-width buttons while narrow, word-width when wide.**
- **Labels above fields, never beside them.**
- **Long words break.** German and Finnish will find your weakest row. Set `overflow-wrap: anywhere` and the right `lang`, and try a sentence 40% longer than yours.
- **Room for the host's own things.** Office puts a menu over your top right corner; window buttons sit in a bar you draw yourself.
- **Test short, not only narrow.** Excel on a small laptop leaves 378 px. A browser popup at 150% zoom has 400, though it may ask for 600.

## 5. States

A panel meets states a website seldom does. Draw all of these; each is one glance, one sentence and one action.

| State | What it must do |
| --- | --- |
| First run | Ask the one thing you need and start. No tour: there is no room for one, and the person is at work |
| Working | Keep the height of what is coming. Say what is being fetched. Stay still: a shimmer at the edge of the eye is a tap on the shoulder |
| Empty | Say what is true and when it will change. "No more sailings today. The first tomorrow is at 07:05." |
| Error | Say what is no longer known, what was last known, and offer the retry |
| Offline | Show the last good answer with its time. An old answer marked old beats none |
| Not allowed | Say what you want to read, what for, and what you will not do. "Carry on without" has to work |
| Nothing selected | Hosts with a selection need it: say what to select |
| Long text | Not a state people see on purpose, so nobody tests it. Test it |

Keep what was typed when the panel closes, since closing is often an accident. When the host turns dark while you are open, change with it.

## 6. Starting and checking

```
sn host list                                  sizes, and who sets the width
sn host start vscode my-panel                 manifest, panel, colour map, icons
sn host check my-panel                        every size and theme, worst fault first
sn host sheet my-panel --out look.png         one picture of all of them
sn host sheet my-panel --states --out all.png every state in light and dark
```

The shell in `templates/host/panel/` holds from 170 to 800 px and has the states above. `data-states` on `html` names them, and the check opens each one. Its words, figures and mark are a sample for an invented ferry line.

The check stands in for the host: its colours, classes and script objects are put in place in an ordinary browser, and the network is shut. It cannot tell you how the real program behaves. Load the panel there before you ship it, once in light and once in dark.

A panel is not scored for looking different. That test is for pages with a brand of their own ([originality](../originality.md)); here sameness is the point.

## 7. The store listing

- **Shown small first.** Design each picture at the size the store shows, not the size it asks for. Chrome shows a 440 px tile at half that in lists; words on it cannot be read, so leave them out.
- **The first picture is the only one most people see.** It shows the panel inside the host, doing its one thing, with real content. Not a slogan, not the panel alone on a gradient.
- **Name it for what it does.** No host's name in yours, no "add-in", no "for Word": several stores refuse it.
- **Icons are drawn per size.** Redraw at 16 rather than shrinking; see [logo/tests](../logo/tests.md#5-sizes-that-matter). Test on a dark and a light toolbar: a navy mark on clear is gone on the first.
- **Say what you read and what you keep**, in the same words as the permission panel.

Sizes, safe areas and formats are the `art` rows in `assets/hosts.json`.

## 8. Desktop windows

General rules for web shells are in [platforms/cross-platform](cross-platform.md#6-electron-tauri-and-other-desktop-web-shells). These are about the frame.

- **The window buttons stay the system's.** Extend your content under them and keep that corner free. In a web shell `env(titlebar-area-x)` and `env(titlebar-area-width)` say where they are not. Drawn copies lose the snap menu on Windows and the hover on a Mac.
- **Every empty part of the bar drags the window.** Controls in it do not. A bar filled with tabs and fields leaves nothing to hold: keep about 60 px clear (convention).
- **An inactive window fades its bar.** With three windows open this is how a person knows where the typing goes.
- **It must work at half a screen.** On Windows that is 500 px wide. The sidebar goes behind a button; it does not shrink to icons nobody has learnt.
- **Selectable or not.** What a person may want to copy can be selected. Labels, buttons and the sidebar cannot.
- **Rows follow the system.** About 28 px on a Mac, 36 on Windows, 40 on GNOME (estimate, from each system's own lists). One token, not three layouts.
- **Take the person's accent colour**, and choose black or white on it by measuring.
- **Come back where you were.** Size and place, but only if that screen is still connected.
- **More contrast is a separate wish.** macOS and GNOME ask through `prefers-contrast: more` and repaint nothing themselves. Full ink for small print, and draw the edges.

The shell in `templates/host/window/` has a colour map for each system. `sn host start windows my-app` writes one with an Electron opener, which has not been run by the tests here (unverified).

## 9. Tray and menu bar

- **Never the only way in.** Windows hides new icons in the overflow; macOS hides them behind the notch when room runs out.
- **It earns its place by showing a state.** Something is running, waiting or wrong. If it never changes, it is an advertisement, and people remove it.
- **Two or three states, told apart by shape.** The systems paint these icons in one colour. A dot, a slash, a filled half. No numbers under 16 px.
- **A click opens a menu**, with the state in words on the first line, then the one or two actions, then open, settings and quit. Quit must quit.
- **Ship light and dark on Windows**, because the taskbar can be dark while programs are light. On a Mac ship one black-and-clear template picture and let the system colour it.
- **Say it once when closing the window leaves it running.** Then stop saying it.

## 10. Checks

- [ ] The host has no part of its own that would do this.
- [ ] The answer the person came for is the first and largest thing.
- [ ] `sn host check` has nothing to fix, with every state named in `data-states`.
- [ ] You have looked at the sheet, not only read the list.
- [ ] Face, size, ground, ink, button and focus are the host's. The brand appears once.
- [ ] Every host variable has a fallback, and it is a system colour.
- [ ] Changing the host's theme while the panel is open changes the panel.
- [ ] The smallest size works in the longest language you ship.
- [ ] Offline, not allowed and nothing selected each say one true sentence and offer one action.
- [ ] The first store picture shows the panel in the host, and reads at half size.
- [ ] A window holds at half a screen, fades when inactive and can always be dragged.
- [ ] Nothing depends on the tray icon being seen.
- [ ] It has been opened in the real program, in light and in dark.
