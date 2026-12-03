---
name: effort
description: "Put a number on what a design asks of a person, and compare two versions of a task."
argument-hint: "\"<sequence A>\" [\"<sequence B>\"]"
disable-model-invocation: true
---

Arguments: $ARGUMENTS

Operators: K key 0.20 s · P point 1.10 s · B click 0.20 s · H move hand between devices 0.40 s · M think 1.35 s · T tap · S scroll · W<n> wait n seconds. Repeat with `*n`.

- One sequence: `node ${CLAUDE_PLUGIN_ROOT}/skills/second-nature/scripts/effort.mjs "<sequence>"`.
- Two: `node ${CLAUDE_PLUGIN_ROOT}/skills/second-nature/scripts/effort.mjs --compare "<A>" "<B>"`.
- A description of a task instead of a sequence: write the sequence for the current design from the code or the description, state your assumptions, then propose a cheaper one and compare.

These predict practised, error-free use: trust the comparison, not the absolute figure. Thinking dominates, so look for a decision to remove (a default, a remembered choice, a clearer label) before a click. `${CLAUDE_PLUGIN_ROOT}/skills/second-nature/references/effort.md` has the techniques.

Paths: if a path above still begins with a literal dollar sign and braces, your host did not fill it in. The folder it means is `second-nature`, beside this skill's own folder; if that is missing too, use the tools of the `second-nature` MCP server instead (`library_read`, `audit`, `improve`, `palette`, `tokens`, `effort`, `direction`).
