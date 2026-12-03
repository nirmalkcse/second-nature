// Generates the plugin's slash commands as small skills: /second-nature:<name>.
// They are user-invoked only (disable-model-invocation), so they add nothing to the model's context until typed.
const fs = require('fs');
const R = '${CLAUDE_PLUGIN_ROOT}/skills/second-nature';

const commands = {
  critique: {
    description: 'Run a full design critique of a screen, flow or codebase with the Second Nature specialist reviewers, merged into one ranked report with a scorecard.',
    hint: '[path, URL or description of what to review]',
    body: `Critique this: $ARGUMENTS

If nothing was given, ask what to review (a path, a running URL, a screenshot, or a description) and stop.

A full critique runs several reviewer agents in parallel, so it costs several times a normal review. Say so in one line before starting, and offer the cheaper options: \`/second-nature:audit\` for the machine-detectable tells, or a single lens by name.

## 1. Establish the target

- Find the files that draw it. If it can be run, find out how (a dev server, a built page) and get a URL the reviewers can open.
- Run \`node ${R}/scripts/audit.mjs <path>\` and keep the output: every reviewer gets it.
- Write one sentence on what the thing is for and who uses it. If you cannot, ask.

## 2. Choose the reviewers

Spawn each as its own agent, in one message so they run in parallel, with the subagent type \`second-nature:<name>\`. Give each the target, how to see it running, the audit output and the one-sentence purpose. Do not give them your opinion of the design: an agent handed a conclusion returns it confirmed.

| The target is | Reviewers |
| --- | --- |
| A single screen or component | visual-critic, feedback-tuner, accessibility-auditor, simplicity-editor |
| A flow (sign-up, checkout, onboarding, a form) | flow-guide, simplicity-editor, accessibility-auditor, model-mapper |
| A marketing page, portfolio or brand surface | originality-critic, visual-critic, accessibility-auditor, performance-profiler |
| A whole product or a large change | all of: simplicity-editor, disclosure-architect, model-mapper, flow-guide, feedback-tuner, visual-critic, originality-critic, accessibility-auditor, performance-profiler |
| A written rationale, spec or article about design | evidence-checker |

If these agent types are not available (the skill is installed without the plugin), do the same review yourself, one lens at a time, reading \`${R}/references/critique.md\` and \`${R}/references/review.md\`.

## 3. Merge

- Check before repeating: open the file and line for any finding you are unsure of. A reviewer's report is a claim, not proof.
- Remove duplicates. Where two reviewers want opposite things (simpler against more discoverable, calmer against more distinctive), say so, choose, and give the reason.
- Rank everything by severity: Breaks trust, then Feels cheap, then Polish. Within a level: responsiveness first, then structure, then geometry and type, then motion, then delight.

## 4. Report

1. **Verdict** in three sentences: what works, the one change that would improve it most, what could not be assessed.
2. **Scorecard:** the ten dimensions from \`${R}/references/critique.md\`, each scored 0 to 4 with one line of evidence. Give the total out of 40 and say that the number is a summary, not a measurement.
3. **Findings table,** most damaging first: where, what, why it matters to the person, change to, severity, and which reviewer raised it.
4. **Keep:** the decisions worth protecting.
5. **Not assessed:** what needs a real device, real content or real people.

Then ask whether to fix the Breaks-trust items now. Do not start fixing unasked.`,
  },
  audit: {
    description: 'Scan code for the machine-detectable tells of an unfinished or generic interface and explain each with the fix.',
    hint: '[path to scan; defaults to the current project]',
    body: `Run the Second Nature audit over: $ARGUMENTS (if empty, the project's source directory).

\`\`\`bash
node ${R}/scripts/audit.mjs <path>
\`\`\`

Report the findings grouped as the script groups them (Breaks trust, Feels cheap, Polish, Looks generic), with the file and line, why each matters and the fix. Then say plainly what a static scan cannot see: feel, hierarchy, flow and taste. Offer to fix the Breaks-trust and Feels-cheap items; do not start unasked. "Looks generic" findings are prompts to make a decision, not errors.`,
  },
  palette: {
    description: 'Build a contrast-checked light and dark palette from one colour, or measure the contrast of a pair.',
    hint: '<colour> | --check <text> <background>',
    body: `Arguments: $ARGUMENTS

- One colour (\`#D11F41\` or \`"oklch(56% 0.2 18)"\`): run \`node ${R}/scripts/palette.mjs <colour>\` and show the custom properties and the checks. Explain any check marked "note". If the project already has colour tokens, map the scale onto their names instead of adding a second system.
- \`--check <text> <background>\`: run \`node ${R}/scripts/palette.mjs --check <text> <background>\` and say what the pair is good for.
- For other formats (design-token JSON, with \`--srgb\` when it is for Figma; a Tailwind theme; Swift; Android), use \`node ${R}/scripts/tokens.mjs\`.
- No arguments: ask for the colour, and where it comes from. A palette should start from something true about the product, not from a category habit.

The reasoning is in \`${R}/references/color.md\`. Read it only if a question comes up that the script's output does not answer.`,
  },
  direction: {
    description: 'Choose or deal a fully specified aesthetic direction (type, palette, shape, motion, layout) so a design starts from a point of view.',
    hint: '[list | show <name> | deal | a description of the product]',
    body: `Arguments: $ARGUMENTS

- \`list\`, \`show <name>\` or \`deal\`: run \`node ${R}/scripts/direction.mjs $ARGUMENTS\` and show the result.
- A description of a product: read \`${R}/references/originality.md\` (sections on point of view and the first-idea discard), write the point of view in physical terms, then propose three directions that differ in kind, each in two lines with what it would cost and what it would say. Recommend one and say what is given up. Taste is the person's call: let them choose.
- Nothing: ask what the product is and who it is for.

A direction is a starting commitment, not a skin. Whatever is chosen, keep navigation, forms and affordances conventional.`,
  },
  flow: {
    description: 'Derive and write a user flow as reviewable text before any screen is drawn: the job, objects, steps, states and exits.',
    hint: '<the task the person is trying to get done>',
    body: `Design the flow for: $ARGUMENTS

Follow \`${R}/references/flows.md\`:

1. Write the job as *when…, I want to…, so I can…*. If you cannot, ask.
2. List the objects the person thinks in, with their actions.
3. Write the flow in the text notation from that file: each place, what the person sees, what they do and where each action leads, including the exits.
4. For each step, list its states: first run, loading, empty, partial, error, offline, not permitted.
5. Mark every question asked and why it is needed. Remove the ones with no reason; default what can be defaulted.
6. Estimate the common path's cost with \`node ${R}/scripts/effort.mjs "<sequence>"\`, and say what would make it cheaper.
7. Say how you would know it works: the success measure, and the step most likely to leak.

Show the flow as text and stop. Do not build screens until the person has agreed the sequence.`,
  },
  effort: {
    description: 'Put a number on what a design asks of a person, and compare two versions of a task.',
    hint: '"<sequence A>" ["<sequence B>"]',
    body: `Arguments: $ARGUMENTS

Operators: K key 0.20 s · P point 1.10 s · B click 0.20 s · H move hand between devices 0.40 s · M think 1.35 s · T tap · S scroll · W<n> wait n seconds. Repeat with \`*n\`.

- One sequence: \`node ${R}/scripts/effort.mjs "<sequence>"\`.
- Two: \`node ${R}/scripts/effort.mjs --compare "<A>" "<B>"\`.
- A description of a task instead of a sequence: write the sequence for the current design from the code or the description, state your assumptions, then propose a cheaper one and compare.

These predict practised, error-free use: trust the comparison, not the absolute figure. Thinking dominates, so look for a decision to remove (a default, a remembered choice, a clearer label) before a click. \`${R}/references/effort.md\` has the techniques.`,
  },
};

for (const [name, c] of Object.entries(commands)) {
  fs.mkdirSync(`skills/${name}`, { recursive: true });
  fs.writeFileSync(
    `skills/${name}/SKILL.md`,
    `---
name: ${name}
description: ${JSON.stringify(c.description)}
argument-hint: ${JSON.stringify(c.hint)}
disable-model-invocation: true
---

${c.body}
`,
  );
}
console.log(Object.keys(commands).map((n) => `/second-nature:${n}`).join('  '));
