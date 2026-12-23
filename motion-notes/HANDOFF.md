# Motion and 3D expansion: where it stands (22 December 2026)

Nothing here is committed. Last commit and push: d17eca4. Test baseline when stopped: 26 of 29 suites pass.

## Done and looked at
- choreo.js + animation.md, stop-motion.md, demo soup. rig.js + characters.md, demo heron.
- stacks.md, smoothness.md, templates/motion/ (three, R3F, GSAP, Motion, CSS run; native code untested).
- Motion inventory (144 pieces, 50 kinds of work): tools/motions.src.mjs, build-motions.mjs, motion.mjs, inventory.md, use-cases.md, typical.md.
- film.mjs, mesh.mjs, gate --film; wired in CLI, MCP, API, types, SKILL.md, PARTS, package.json exports.
- CI: one macOS job instead of three (two never got a machine on the last push; no test failed).

## Stopped half way (resume by SendMessage to the id, same session; else start afresh with BRIEF.md)
| Name | Agent id | Left |
| --- | --- | --- |
| stage | a202f3bdc73c8e09b | Engine, types, tests, demo moka exist. To do: over its 24 KB size test (27,702); about 1M triangles a frame, never rests, ignores reduced motion (film.mjs); headline hits labels in the exploded view; audit.test fails on moka.html; motion/form.md |
| trace | a31e5e99cc229dfa3 | trace.js exists. To do: types (api.test fails without them), tests, motion/light.md, demo sill |
| simulate | a7cb410d1ae3c3e55 | Engine, tests, simulation.md, demo line exist. To do: types, final look at the demo |
| lens | a9d4452bc490b6d6c | Nothing written. All: lens.js, effects.md, demo slides |
| story | abf04bce24201be57 | Nothing written. All: story.js, scroll-stories.md, film.md, demo letter (match cuts, "By morning") |
Work of the stopped agents was not reviewed: read it before trusting it.

## Then, in order
1. build-motions --check must reach 0 faults (rows name lens, story, simulate). Remove the story.js condition in tests/motion.test.mjs.
2. Look at every demo (film --out, desk and phone), gate each with --film, a blind judge for the set.
3. postprocessing needs three below 0.188: say so where recipes use it. templates/README and links from motion.md and performance.md to motion/.
4. Fact-check wave over motion/*.md. README (demo table, counts, tests), CHANGELOG Unreleased, demo index, adapters, INVENTORY, INDEX, brand copy counts.
5. Full tests, lint, all --check scripts, npm pack, private-details scan. Commit and push only when the user says so.
Do not claim that it "designs better" without a trial.
