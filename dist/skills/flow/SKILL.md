---
name: flow
description: "Derive and write a user flow as reviewable text before any screen is drawn: the job, objects, steps, states and exits."
argument-hint: "<the task the person is trying to get done>"
disable-model-invocation: true
---

Design the flow for: $ARGUMENTS

Follow `../second-nature/references/flows.md`:

1. Write the job as *when…, I want to…, so I can…*. If you cannot, ask.
2. List the objects the person thinks in, with their actions.
3. Write the flow in the text notation from that file: each place, what the person sees, what they do and where each action leads, including the exits.
4. For each step, list its states: first run, loading, empty, partial, error, offline, not permitted.
5. Mark every question asked and why it is needed. Remove the ones with no reason; default what can be defaulted.
6. Estimate the common path's cost with `node ../second-nature/scripts/effort.mjs "<sequence>"`, and say what would make it cheaper.
7. Say how you would know it works: the success measure, and the step most likely to leak.

Show the flow as text and stop. Do not build screens until the person has agreed the sequence.

Paths: `../second-nature` is the `second-nature` skill folder installed beside this one. Resolve it to a full path before running a command, because a shell resolves relative paths against its working directory, not this file. If that folder is missing, use the tools of the `second-nature` MCP server instead (`library_read`, `audit`, `improve`, `palette`, `tokens`, `effort`, `direction`).
