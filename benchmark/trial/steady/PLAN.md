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
