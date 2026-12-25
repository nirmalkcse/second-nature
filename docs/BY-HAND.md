# What only a person can check

Nothing here can be stood in for by a script or an agent. Each item says what is ready, what to do, and what to send back. Until it is done, the matter stays "not confirmed" in [VERIFIED.md](VERIFIED.md).

## 1. People choose between designs

**Ready:** a private page, "Which is the better design?", with the 32 designs of `benchmark/trial/versus`. Sixteen pairs a person, about five minutes, nothing asked about them.

**Do:** share the page from its own Share button and send the link to twenty people (twelve is the least that says anything). Each sends back a code that begins `SN-`.

**Send back:** the codes, one a line. `node benchmark/trial/versus/people/count.mjs codes.txt` reads them by the rule in the plan.

## 2. People tell a photograph from a render

**Ready:** a private page, "Photograph, or made by a computer?", ten photographs and ten renders, two minutes.

**Do:** the same, with fifteen people. Codes begin `PH-`.

**Send back:** the codes. `node benchmark/trial/real/phototest/count.mjs codes.txt`.

## 3. A real phone, and Safari

**Ready:** the snippets and the demo are plain pages in this repository. They need a real address, which GitHub Pages gives.

**Do, once:** repository Settings, Pages, "Deploy from a branch", branch `main`, folder `/ (root)`, Save. After a minute the pages are under `https://nirmalkcse.github.io/second-nature/`.

**Then, on an iPhone in Safari,** open each and answer yes or no:

| Page under `skills/second-nature/assets/snippets/` | Look for |
| --- | --- |
| `send.html` | With the keyboard up, are the field you type in and the Send button both in view? After sending, does it say Booked, with a reference under it? |
| `dialog.html` | With the dialog open, does the page behind stay still when you drag? Is its last button clear of the bar at the bottom of the screen? |
| `bottom-bar.html` | Is the bar clear of the line at the bottom of the phone, also when Safari's own bar slides away? Does it get out of the way while you type? |
| `theme.html` | Choose Dark, close the tab, open it again: still dark, with no flash of light first? |
| `video.html` | Does the film play where it stands, without taking the whole screen? |
| `address.html` | Choose another country: do the fields and their names change, and is what you had typed still there when you change back? |
| `demo/index.html` (from the root) | Scrolled to the end and back: does anything jump, or lie under the bars? |

**Send back:** the page and the answer for every "no", with a screenshot if it is quick.

## 4. A screen reader

**Do:** on the iPhone, Settings, Accessibility, VoiceOver, on. Then on `dialog.html`: swipe right through the page. Is every button read with a name? Open the dialog: does the reading stay inside it? Close it: does it go back to the button that opened it? On `send.html`: send with the name left empty. Is the mistake read out without your looking for it?

**Send back:** yes or no to those four.

## 5. Plug-ins inside their hosts

These need a computer and cannot be done from a phone: the Figma plug-in (`integrations/figma-plugin`, loaded in the Figma desktop app from its manifest), the Claude Code plug-in (`claude plugin validate .`, then installed and used once), and the installs for Codex, Cursor, Gemini, Copilot and OpenCode (`node tools/install.mjs --target <host> --yes`, then one request in that host).

**Send back, for each:** did it install, did it appear, did one request use it.

## 6. Publishing on npm

**Ready:** the name `second-nature-design` is free. `.github/workflows/release.yml` tests and publishes whenever a tag like `v3.0.0-alpha.0` is pushed and the secret is set. A version with a hyphen goes out under `next`, never as `latest`.

**Do:** on npmjs.com, sign in, Access Tokens, generate one that may publish. In the repository: Settings, Secrets and variables, Actions, New repository secret, name `NPM_TOKEN`, paste. Then Releases, "Draft a new release", tag `v3.0.0-alpha.0` on `main`, Publish.

**Send back:** nothing. The Release run in the Actions tab says how it ended.
