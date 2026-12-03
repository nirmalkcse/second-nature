---
name: audit
description: "Scan code for the machine-detectable tells of an unfinished or generic interface and explain each with the fix."
argument-hint: "[path to scan; defaults to the current project]"
disable-model-invocation: true
---

Run the Second Nature audit over: $ARGUMENTS (if empty, the project's source directory).

```bash
node ../second-nature/scripts/audit.mjs <path>
```

Report the findings grouped as the script groups them (Breaks trust, Feels cheap, Polish, Looks generic), with the file and line, why each matters and the fix. Then say plainly what a static scan cannot see: feel, hierarchy, flow and taste. Offer to fix the Breaks-trust and Feels-cheap items; do not start unasked. "Looks generic" findings are prompts to make a decision, not errors.

Paths: `../second-nature` is the `second-nature` skill folder installed beside this one. Resolve it to a full path before running a command, because a shell resolves relative paths against its working directory, not this file. If that folder is missing, use the tools of the `second-nature` MCP server instead (`library_read`, `audit`, `improve`, `palette`, `tokens`, `effort`, `direction`).
