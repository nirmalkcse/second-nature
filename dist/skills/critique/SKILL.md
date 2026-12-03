---
name: critique
description: "Run a full design critique of a screen, flow or codebase with the Second Nature specialist reviewers, merged into one ranked report with a scorecard."
argument-hint: "[path, URL or description of what to review]"
disable-model-invocation: true
---

Critique this: $ARGUMENTS

If nothing was given, ask what to review (a path, a running URL, a screenshot, or a description) and stop.

A full critique runs several reviewers, so it costs several times a normal review. Say so in one line before starting, and offer the cheaper options: the `audit` command for the machine-detectable tells, or a single lens by name.

## 1. Establish the target

- Find the files that draw it. If it can be run, find out how (a dev server, a built page) and get a URL the reviewers can open.
- Run `node ../second-nature/scripts/audit.mjs <path>` and keep the output: every reviewer gets it.
- Write one sentence on what the thing is for and who uses it. If you cannot, ask.

## 2. Choose the reviewers

If your host can run sub-agents and the Second Nature reviewers are installed (they are named `simplicity-editor`, `disclosure-architect`, `model-mapper`, `flow-guide`, `feedback-tuner`, `visual-critic`, `originality-critic`, `accessibility-auditor`, `performance-profiler`, `evidence-checker`; some hosts write the names with underscores), delegate to each by name, all at once if your host allows parallel runs. Give each the target, how to see it running, the audit output and the one-sentence purpose. Do not give them your opinion of the design: an agent handed a conclusion returns it confirmed.

| The target is | Reviewers |
| --- | --- |
| A single screen or component | visual-critic, feedback-tuner, accessibility-auditor, simplicity-editor |
| A flow (sign-up, checkout, onboarding, a form) | flow-guide, simplicity-editor, accessibility-auditor, model-mapper |
| A marketing page, portfolio or brand surface | originality-critic, visual-critic, accessibility-auditor, performance-profiler |
| A whole product or a large change | all of: simplicity-editor, disclosure-architect, model-mapper, flow-guide, feedback-tuner, visual-critic, originality-critic, accessibility-auditor, performance-profiler |
| A written rationale, spec or article about design | evidence-checker |

If your host has no sub-agents, or the reviewers are not installed, run each chosen lens yourself in turn: read `../second-nature/references/critique.md` and `../second-nature/references/review.md`, review through one lens, write its findings down, then move to the next lens. Do not blend the lenses until step 3.

## 3. Merge

- Check before repeating: open the file and line for any finding you are unsure of. A reviewer's report is a claim, not proof.
- Remove duplicates. Where two reviewers want opposite things (simpler against more discoverable, calmer against more distinctive), say so, choose, and give the reason.
- Rank everything by severity: Breaks trust, then Feels cheap, then Polish. Within a level: responsiveness first, then structure, then geometry and type, then motion, then delight.

## 4. Report

1. **Verdict** in three sentences: what works, the one change that would improve it most, what could not be assessed.
2. **Scorecard:** the ten dimensions from `../second-nature/references/critique.md`, each scored 0 to 4 with one line of evidence. Give the total out of 40 and say that the number is a summary, not a measurement.
3. **Findings table,** most damaging first: where, what, why it matters to the person, change to, severity, and which reviewer raised it.
4. **Keep:** the decisions worth protecting.
5. **Not assessed:** what needs a real device, real content or real people.

Then ask whether to fix the Breaks-trust items now. Do not start fixing unasked.

Paths: `../second-nature` is the `second-nature` skill folder installed beside this one. Resolve it to a full path before running a command, because a shell resolves relative paths against its working directory, not this file. If that folder is missing, use the tools of the `second-nature` MCP server instead (`library_read`, `audit`, `improve`, `palette`, `tokens`, `effort`, `direction`).
