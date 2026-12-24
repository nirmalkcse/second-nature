# Snippets: the hard parts, worked out

*Small parts of pages and apps that are easy to draw and hard to get right, each one running, with its keyboard, its states and its bad day, ready to be pasted and dressed.*

The other guides in this folder say how a part should behave. A snippet is one that does. Take it when the part is on the list; read the guide when yours has to differ.

## Contents

1. What it is, and what it is not
2. Getting one
3. Dressing it
4. After pasting
5. Which one
6. What is proved, and what is not
7. Adding one
8. Checks

## 1. What it is, and what it is not

- **It is the mechanics.** Structure, names, keyboard, focus, states, right-to-left, large text, less motion, print.
- **It is not a look.** It is dressed as plainly as it can be. If a page looks like the snippet, the page has not been designed yet: start with a direction ([directions.md](../directions.md)), then put the snippet in its clothes.
- **It is not a component library.** There is nothing to install or import. What you paste is yours, and you change it.
- **It is not for everything.** Buttons, fields, switches and the other everyday parts are in [kit.css](../../assets/kit.css). `find` says so when the library already has the thing.

## 2. Getting one

```bash
sn snippet list --group app            # what there is: web, app, mail, print
sn snippet find "paste a code"         # in your words; says why, and admits when nothing fits
sn snippet code                        # what it needs, its states, two mistakes, and the parts to paste
sn snippet code --part js              # one part: head, html, css, js or text
sn snippet code --to src/parts         # as files; never over one that is there
```

Without the `sn` command: `node scripts/snippet.mjs code`. Each snippet is also a page in [assets/snippets](../../assets/snippets/) that opens from disk.

## 3. Dressing it

Everything that can be seen comes from the block of variables at the top: colour, text size, face, distance, corner, speed. Each one looks for this library's token first and falls back to a quiet value.

| Your project has | Do this |
| --- | --- |
| Tokens from this library (`--sn-*`) | Nothing. It takes them |
| Its own variables | Point at them once: `--set "act=var(--brand),corner=var(--radius)"`, or edit the block |
| No variables | Give it values: `--set "act=#0a5c44,gap=20px"` |
| Its own button and field | Drop the shared part, and use your classes in the markup |

Values with commas in brackets are fine; separate variables with a comma outside them. The block and the shared part are the same in every snippet, so a page with five of them needs them once. A mail comes out with its values written in, because mail programs drop variables.

Change more than the colours. Spacing, the size of the text, the words, the order and what is left out make it part of the page (convention).

## 4. After pasting

1. **Replace every `STAND-IN`.** It marks where your server answers. Keep the failures: offline, refused, slow.
2. **Rewrite the words.** The names in it are invented. The tone of the messages is yours.
3. **Read the two mistakes.** They are what usually goes wrong when a snippet is shortened.
4. **Try it with the keyboard**, then at 320 px, then with text at twice the size.
5. **In a framework**, keep the markup and the order of focus. Move the script into your component, and take its listeners away when the component leaves.

## 5. Which one

| Id | For | What is hard about it |
| --- | --- | --- |
| `code` | One-time code | One field, filled from the message, pasted with spaces |
| `sign-in` | Email, password, passkey | Password managers, one message for both mistakes |
| `address` | Any country | Names and order change; never refuse a real address |
| `payment` | Card and amount | Commas and points, cards of another length |
| `steps` | A long form | Nothing lost by Back, a reload or a mistake |
| `upload` | Files | Progress that is true, one retry at a time |
| `search` | Suggestions | Arrows without losing the typed words, late answers |
| `filters` | A list and its filters | The address holds them, Back undoes them |
| `list-states` | One list, every face | Waiting, empty, failed, offline with old data |
| `load-more` | A long list | Keyboard and place, there and back |
| `table` | Rows of facts | A list at 320 px, headings on every sheet |
| `undo` | Deleting | Focus, several at once, the page that is closed |
| `dialog` | A window or a sheet | Leaving with unsaved words, saving that fails |
| `menu` | Actions from a button | Arrows, letters, an edge of the window |
| `commands` | Everything by name | Other people's words for it |
| `tabs` | Two to six sections | A list on a phone, found by a search in the page |
| `header` | A bar that leaves | Links that land below it |
| `bottom-bar` | A phone's main places | The line at the bottom, the keyboard, the last row |
| `frame` | The bones of a page | The way past the menu, headings in order |
| `theme` | Light and dark | No flash, and a way back to the device's choice |
| `language` | Several languages | Offered, never forced |
| `cookies` | A choice | No is as easy as yes, and holds before anything loads |
| `prices` | What it costs | Who each is for, the sum on the bill |
| `compare` | Two pictures | A range field underneath |
| `video` | A film | Nothing loaded until asked for, captions remembered |
| `notes` | Notes and a pull quote | Beside, under or at the end, and not read twice |
| `receipt` | A4 and 80 mm | Paper as long as the text |
| `mail-code` | A mail with a code | Tables, dark, the plain text beside it |

Not here because the library has it: a sortable list (`reorderable` in [fidget.js](../../assets/fidget.js)), dates ([calendar.js](../../assets/calendar.js)), a carousel and very long lists ([scroll.js](../../assets/scroll.js)).

## 6. What is proved, and what is not

`sn snippet check` opens each one at 320 and 1280 px, presses the keys in its card and looks at what happened. It also looks for sideways scroll, errors, controls without a name, contrast, text cut at 200%, focus that cannot be seen, movement for people who asked for less, a colour or a font that is not a variable, anything loaded, and right-to-left. Run it again after you change one.

It runs in the Chromium browser on this machine. **Not proved:** Safari and Firefox, a real screen reader, a real phone's keyboard, passkeys, a thermal printer, and the mail in real mail programs (unverified). Try those that matter to you.

A snippet passes with its quiet colours. **Your colours are yours to check:** `sn gate` on the finished page reads them.

## 7. Adding one

Add a page to `assets/snippets/`. Its first comment is the card: `snippet`, `name`, `group`, `words`, `for`, `needs`, `keys`, `states`, `change`, exactly two `wrong`, `see`, and at least one `proof`. Copy the marks from a neighbour: `@vars`, `@shared`, `@own` and `@page` in the styles, `@html` round the markup.

A proof is a line of steps with ` ; ` between them, such as `focus #code ; type 123456 ; is text('.done') === 'Right'`. Write what a person does and what must then be true. When it fails, mend the snippet and not the proof.

## 8. Checks

- [ ] The part was looked for with `sn snippet find` before it was written by hand
- [ ] Nothing on the page still looks like the snippet's quiet defaults
- [ ] The block of variables is on the page once, and points at the project's own
- [ ] No `STAND-IN` is left, and the failures it stood for still happen
- [ ] The words are the project's, in every state and not only the first
- [ ] It was used with the keyboard after it was changed, at 320 px and with text at twice the size
- [ ] The finished page was read by `sn gate` in the project's colours
