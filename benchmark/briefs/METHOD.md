# How an edit to the skill is written

This file is the procedure for changing the skill, and it is itself changed by the same rule (see 6). Version 1.

1. **Read failures first.** Open the gate reports and pages of the `propose` briefs that were stopped or judged lowest. Successes on their own teach little.
2. **Find the instruction.** For each failure, name the line in the skill that caused it, was missing, or was read and ignored. If you cannot name one, the skill is not the cause: stop.
3. **Look at the rejected list** (`rejected.json`). Do not propose what already failed.
4. **Write at most four edits.** Each adds, replaces or deletes one passage in one file. Prefer deleting. A rule is short, can be tested, and comes with an avoid and a prefer example where code decides it. Never rewrite a whole file: detail gets lost.
5. **State a prediction**: which `select` brief should change, and what will be different on the screen.
6. **Changing this file** is allowed after two rounds with it, by the same test, on its own, never in the same round as an edit to the skill.

Never put anything from a `select` or `test` brief into an edit, its wording or its example. When a release trial does teach something, move its briefs to `propose` and write new `test` briefs before the next one.
