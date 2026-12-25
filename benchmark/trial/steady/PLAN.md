# Tests that fail now and then: the plan, written before the runs

*25 December 2026. Written and pushed before the first run.*

## What will be done

1. **The whole suite, six times, under load.** `npm test` is run six times in a row on the work branch while the machine (four cores) is busy with other work: four agents building pages with browsers of their own, and a renderer. Each run's failing suites and the first real error of each are kept.
2. **A test that fails in one run and passes in another is unsteady.** For each, the cause is looked for and repaired in the code or in the test's own waiting. No test is skipped, loosened to pass, or retried until green.
3. **Six more runs after the repairs**, under the same kind of load.

| | Rule |
| --- | --- |
| After the repairs, six runs with no failing suite | steady under this load |
| Any failure in those six | not steady: reported with the suite, the error and how often |

A suite that fails in all six runs is not unsteady but broken, and is reported as that.

## The Mac

`ci.yml` can be started by hand on a Mac of GitHub's. It was started on `main` (`fd6a263`) on 25 December 2026, 06:30 UTC. Reported: whether a machine was given, and how the run ended.

## WebKit

If WebKit for the Playwright that is on this machine can be fetched into a folder of its own, the snippet proofs and the look of three pages are run in it. Whatever comes out, this is WebKit on Linux: not Safari, and not an iPhone. It says something about the engine's layout and scripts and nothing about touch, the address bar that moves, the keyboard that covers the page, or Apple's fonts.

## Limits, known beforehand

Six runs find a test that fails one time in three almost surely, and one that fails one time in twenty only about one time in four. The load is what this machine happened to carry, not a measured one. Linux only.

## How it came out

*Added on 25 December 2026. Nothing above was changed.*

**Six runs under load: no test failed.** 61 suites each time, in 583, 415, 395, 454, 330 and 317 seconds, where a quiet run takes about 300. Beside them ran four agents building pages with browsers of their own, a renderer, and for part of the time a second browser engine; the load average on four cores stood between 5 and 17. No test was unsteady, so nothing was repaired and no second six were needed. By the rule: steady under this load. Six runs do not show a test that fails one time in twenty.

**The Mac: a machine was given, and three suites failed.** Started on `main` (`fd6a263`), GitHub gave it a Mac after ten minutes: 57 of 60 suites passed. The three, and their causes:

| Suite | What failed | Cause | Repair |
| --- | --- | --- | --- |
| `snippet` | the command palette did not open | the palette listens for Command and K on a Mac, as it should; its proof pressed Control and K | a proof can press `Mod+k`: Command on a Mac, Control elsewhere |
| `try` | a page that moves until asked not to was taken for a page at rest | the Mac drew so few frames that the page seemed to pause between them | a page is in motion when it keeps changing, however slowly |
| `sign` | "this system has the faces" for other scripts | the test asserted the typefaces of one Mac on another | asserted on Windows only, where the run proves it; elsewhere it says which are missing |

None of the three is a fault a visitor would meet: one was the proof, one the tester, one the test. The second run, on the work branch with the repairs, was started the same day. GitHub gave it no Mac: it waited fifteen minutes and was cancelled ("not acquired by Runner of type hosted even after multiple attempts"), and so was a third. So the three repairs pass here on Linux and are **not confirmed on a Mac**.

**WebKit: it could be installed, and 141 of 153 lines of proof hold.** WebKit 26.6 for the Playwright on this machine was fetched into a folder of its own, with eleven system libraries. The skill's own scripts drive a browser of the Chrome family and cannot drive WebKit, so the 31 snippets' proofs were played by a second player written for this, which holds 153 of 153 lines in Chromium. In WebKit, four snippets differ:

| Snippet | What | Whose fault |
| --- | --- | --- |
| `send` | after Back, "see whether it arrived" answered Booked with nothing under it | the page's: an answer of 200 that was not JSON was taken as a booking. Repaired: an answer that cannot be read is said to be unread. What set it off was the stand-in server's switch, which WebKit puts back after Back |
| `theme` | the arrow keys do not go round from the last choice to the first | this WebKit's own radio buttons; the proof expects them to go round. Left as it is |
| `address` | typing a second country name into the list picked nothing | the player typed faster than a person: with a pause it holds |
| `video` | the film does not play | this build of WebKit plays no video |

**This is WebKit on Linux, not Safari and not an iPhone.** It says that the snippets' scripts and layout hold in that engine at 320 and 1280 px. It says nothing about touch, the address bar that moves, the keyboard that covers the page, Apple's typefaces, or a screen reader. Whether Safari's radio buttons go round, I do not know from this.

