<img src="docs/gallery/bands/contributing.webp" width="100%" alt="">

# Contributing to Second Nature

Thank you for helping. This file says where each thing lives, what to run before a pull request, and the rules the command line and API keep. `AGENTS.md` says the same for coding agents and is generated; this file is the human version.

## Source of truth

Edit only these. Everything else is generated or copied from them.

| What | Where |
| --- | --- |
| The skill, its references, assets, scripts and templates | `skills/second-nature/` |
| The cards (`sn pack`, `sn start`) | `skills/second-nature/assets/packs/*.json`; hints for the router in `assets/clues.json` |
| The pictures on the front page and at the top of each document | `demo/round/` (`node demo/round/round.mjs stills`, `film`, `bands`, `parts`) and `demo/kestle/` (`node demo/kestle/wall.mjs`, `gallery.mjs`), into `docs/gallery/` |
| The seven commands | `tools/build-commands.cjs` |
| The ten reviewers and the judge | `tools/build-agents.cjs` |
| Every host's packaging | `tools/build-adapters.mjs` |
| The MCP server | `mcp/server.mjs` |
| The installer for other hosts | `tools/install.mjs` |
| The `sn` command line | `bin/sn.mjs`, `src/cli/` (the command table is `src/cli/registry.mjs`) |
| The JavaScript API | `src/index.mjs` and the modules it re-exports from `src/` |
| Presets | `src/presets.json` |
| Type declarations | `types/` |

Generated, never edited by hand: `skills/<command>/SKILL.md`, `skills/<command>/agents/openai.yaml`, `agents/*.md`, `mcp.json`, `AGENTS.md`, the `version` in `.claude-plugin/plugin.json`, and everything under `dist/`. Change the generator, then run `npm run adapters`.

## Before a pull request

```bash
npm test                 # every suite, including tests/cli.test.mjs and tests/api.test.mjs
npm run adapters:check   # fails if a generated file is stale
npm pack --dry-run       # what would be published, and how big it is
node tools/library.mjs lint --warnings   # after touching a reference file
node bin/sn.mjs audit skills/second-nature/assets   # after touching CSS
```

CI runs the first three on Node 20, 22 and 24 on Linux and Windows. For a Mac, press "Run workflow" on the CI page: GitHub has few of them, and a job that never gets one turns the whole run red. There are no dependencies to install.

## Rules the code keeps

- Plain Node ES modules, zero runtime dependencies, Node 20 or later. Importing a module runs nothing.
- The API and CLI wrap the assets and scripts; they never reimplement them. A new script in `skills/second-nature/scripts/` becomes a CLI command by adding one row to `src/cli/registry.mjs` (and a module in `src/cli/commands/` if it needs more than a pass-through), and an MCP tool by adding one row to `SCRIPT_TOOLS` in `mcp/server.mjs`.
- Every command supports `--json` and `--help`; `--help` has examples and exit codes. Exit codes: 0 ok, 1 findings, 2 usage, 3 environment, 4 internal. Errors go to stderr with a hint; stack traces only under `SN_DEBUG=1`.
- A new checker has to catch faults planted by a script and stay silent on finished work before it may stop anything (`tools/calibrate-eye.mjs` for `sn look`). A check that cries wolf is a note, or goes.
- `SKILL.md` stays under 7 KB and a card within one short read; `tests/pack.test.mjs` measures both, and that every command, option and file they name exists.
- Output respects `NO_COLOR`, `FORCE_COLOR` and pipes. Colour is never the only signal: a badge always carries its word.
- Anything that writes a file goes through `src/cli/write.mjs`: a dry run without `--yes`, no overwrite without `--force`, and every file checked before any is written. A script of the skill writes only where `--out` or a path tells it to.
- No network access and no telemetry, ever. `sn render` uses a browser already installed and downloads nothing.
- A new API export needs a declaration with JSDoc in `types/index.d.ts` (or the module's `.d.ts`); `tests/api.test.mjs` fails otherwise.
- The JSON envelope's shape is part of the public contract. Adding a field to `data` is a minor change; changing or removing one is a major change and raises `schemaVersion`.

## Writing

The library has a house voice: British spelling, plain words, sentence-case headings, no hype words, no emoji, a reason with every rule and a source with every number. `skills/second-nature/SKILL.md` and the brief in the workspace set it out. CLI messages follow the same voice: say what happened and what to do next, in one line each.

## Releases

Maintainers only. Update `CHANGELOG.md`, set the version in `package.json`, run `npm run adapters`, commit, and push a tag `v<version>`. The release workflow publishes to npm with provenance, using the repository secret `NPM_TOKEN`; pre-release versions are published under the `next` tag.
