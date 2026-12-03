// Generates the plugin's slash commands as small skills: /second-nature:<name>.
// They are user-invoked only (disable-model-invocation), so they add nothing to the model's context until typed.
//
// The templates are host-neutral. Placeholders, expanded per target by expand():
//   {{SN}}          the second-nature skill folder (Claude: ${CLAUDE_PLUGIN_ROOT}/skills/second-nature)
//   {{CMD:<name>}}  how the host names another command (Claude: /second-nature:<name>)
//   {{DELEGATE}}    how to hand work to the reviewer agents
//   {{FALLBACK}}    what to do when there are no reviewer agents
// Running this file writes the Claude Code build to skills/<name>/SKILL.md. tools/build-adapters.mjs
// imports it for every other host. Never edit the generated SKILL.md files by hand.
const fs = require('fs');
const path = require('path');

const PLACEHOLDER = '{{SN}}';
const CLAUDE_SN = '${CLAUDE_PLUGIN_ROOT}/skills/second-nature';

/** The ten reviewers, in the order a full critique lists them. Kept here so every host build names the same set. */
const REVIEWERS = [
  'simplicity-editor', 'disclosure-architect', 'model-mapper', 'flow-guide', 'feedback-tuner',
  'visual-critic', 'originality-critic', 'accessibility-auditor', 'performance-profiler', 'evidence-checker',
];

const TARGETS = {
  // Claude Code plugin: the committed skills/<name>/SKILL.md.
  claude: {
    sn: CLAUDE_SN,
    cmd: (n) => `\`/second-nature:${n}\``,
    delegate: 'Spawn each as its own agent, in one message so they run in parallel, with the subagent type `second-nature:<name>`.',
    fallback: `If these agent types are not available (the skill is installed without the plugin), do the same review yourself, one lens at a time, reading \`${PLACEHOLDER}/references/critique.md\` and \`${PLACEHOLDER}/references/review.md\`.`,
    note: 'Paths: if a path above still begins with a literal dollar sign and braces, your host did not fill it in. The folder it means is `second-nature`, beside this skill\'s own folder; if that is missing too, use the tools of the `second-nature` MCP server instead (`library_read`, `audit`, `improve`, `palette`, `tokens`, `effort`, `direction`).',
  },
  // Any Agent Skills host (Codex, Gemini, Cursor, Copilot, OpenCode...): the seven skills installed side by side.
  skills: {
    sn: '../second-nature',
    cmd: (n) => `the \`${n}\` command`,
    delegate: `If your host can run sub-agents and the Second Nature reviewers are installed (they are named ${REVIEWERS.map((r) => `\`${r}\``).join(', ')}; some hosts write the names with underscores), delegate to each by name, all at once if your host allows parallel runs.`,
    fallback: `If your host has no sub-agents, or the reviewers are not installed, run each chosen lens yourself in turn: read \`${PLACEHOLDER}/references/critique.md\` and \`${PLACEHOLDER}/references/review.md\`, review through one lens, write its findings down, then move to the next lens. Do not blend the lenses until step 3.`,
    note: 'Paths: `../second-nature` is the `second-nature` skill folder installed beside this one. Resolve it to a full path before running a command, because a shell resolves relative paths against its working directory, not this file. If that folder is missing, use the tools of the `second-nature` MCP server instead (`library_read`, `audit`, `improve`, `palette`, `tokens`, `effort`, `direction`).',
  },
};

/** Expand the placeholders in a template for one target. Extra keys: args (replaces $ARGUMENTS). */
function expand(text, t) {
  let out = text
    .replaceAll('{{DELEGATE}}', t.delegate ?? '')
    .replaceAll('{{FALLBACK}}', t.fallback ?? '')
    .replace(/\{\{CMD:([a-z-]+)\}\}/g, (_, n) => t.cmd(n))
    .replaceAll(PLACEHOLDER, t.sn);
  if (t.args !== undefined) out = out.replaceAll('$ARGUMENTS', t.args);
  return out;
}

const commands = {
  critique: {
    description: 'Run a full design critique of a screen, flow or codebase with the Second Nature specialist reviewers, merged into one ranked report with a scorecard.',
    hint: '[path, URL or description of what to review]',
    body: `Critique this: $ARGUMENTS

If nothing was given, ask what to review (a path, a running URL, a screenshot, or a description) and stop.

A full critique runs several reviewers, so it costs several times a normal review. Say so in one line before starting, and offer the cheaper options: {{CMD:audit}} for the machine-detectable tells, or a single lens by name.

## 1. Establish the target

- Find the files that draw it. If it can be run, find out how (a dev server, a built page) and get a URL the reviewers can open.
- Run \`node {{SN}}/scripts/audit.mjs <path>\` and keep the output: every reviewer gets it.
- Write one sentence on what the thing is for and who uses it. If you cannot, ask.

## 2. Choose the reviewers

{{DELEGATE}} Give each the target, how to see it running, the audit output and the one-sentence purpose. Do not give them your opinion of the design: an agent handed a conclusion returns it confirmed.

| The target is | Reviewers |
| --- | --- |
| A single screen or component | visual-critic, feedback-tuner, accessibility-auditor, simplicity-editor |
| A flow (sign-up, checkout, onboarding, a form) | flow-guide, simplicity-editor, accessibility-auditor, model-mapper |
| A marketing page, portfolio or brand surface | originality-critic, visual-critic, accessibility-auditor, performance-profiler |
| A whole product or a large change | all of: simplicity-editor, disclosure-architect, model-mapper, flow-guide, feedback-tuner, visual-critic, originality-critic, accessibility-auditor, performance-profiler |
| A written rationale, spec or article about design | evidence-checker |

{{FALLBACK}}

## 3. Merge

- Check before repeating: open the file and line for any finding you are unsure of. A reviewer's report is a claim, not proof.
- Remove duplicates. Where two reviewers want opposite things (simpler against more discoverable, calmer against more distinctive), say so, choose, and give the reason.
- Rank everything by severity: Breaks trust, then Feels cheap, then Polish. Within a level: responsiveness first, then structure, then geometry and type, then motion, then delight.

## 4. Report

1. **Verdict** in three sentences: what works, the one change that would improve it most, what could not be assessed.
2. **Scorecard:** the ten dimensions from \`{{SN}}/references/critique.md\`, each scored 0 to 4 with one line of evidence. Give the total out of 40 and say that the number is a summary, not a measurement.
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
node {{SN}}/scripts/audit.mjs <path>
\`\`\`

Report the findings grouped as the script groups them (Breaks trust, Feels cheap, Polish, Looks generic), with the file and line, why each matters and the fix. Then say plainly what a static scan cannot see: feel, hierarchy, flow and taste. Offer to fix the Breaks-trust and Feels-cheap items; do not start unasked. "Looks generic" findings are prompts to make a decision, not errors.`,
  },
  improve: {
    description: 'Upgrade an existing interface on any stack: find what makes it feel unfinished, apply the safe fixes as a reviewable diff, then work through the rest with the remediation playbook.',
    hint: '[path to improve; defaults to the current project]',
    body: `Improve this: $ARGUMENTS (if empty, the project's source directory).

It reads CSS, SCSS, Less, HTML, Vue, Svelte, Angular, JSX/TSX (class strings, style objects, styled-components) and Tailwind class lists. Read \`{{SN}}/references/improve.md\` sections 1, 6 and 8 before changing anything.

## 1. Measure

\`\`\`bash
node {{SN}}/scripts/improve.mjs <path>
\`\`\`

Note the score and the counts per band. Find the project's own tests, type-check and a way to run it, and take screenshots of the screens involved at a phone and a desktop width, light and dark, before any change.

## 2. Apply the safe fixes

\`\`\`bash
node {{SN}}/scripts/improve.mjs <path> --diff
\`\`\`

Read the diff. Each edit is an in-place substitution (a colour moved along its own hue, a :focus-visible rule, a reduced-motion block, a class swap) and the file is re-parsed before anything is kept. If the person asked only for a report, show the findings and stop here. Otherwise apply it with \`--write --yes\` (a \`.bak\` copy is kept beside each file), and keep it as its own reviewable step.

## 3. Work through what is left

Take the remaining findings band by band (Breaks trust, then Feels cheap, then Polish), using the symptom table (section 2) and the by-hand fixes (section 7) of \`{{SN}}/references/improve.md\`. Preserve behaviour: change presentation, not logic, and keep element types, ids, classes and props that code depends on unless the fix is exactly that (a \`div\` becoming a \`button\`), done as its own step. When the person asked for a full upgrade rather than fixes, follow the order in section 3: tokens, type, spacing, colour, components, motion, copy, accessibility.

## 4. Verify

- Run the project's tests and type-check.
- Run \`node {{SN}}/scripts/improve.mjs <path>\` again: the fixed findings are gone and nothing new appeared.
- Where the page runs, sweep contrast in the browser in both appearances with \`tools/contrast-sweep.js\` from the Second Nature repository, if it is available.
- Take the same screenshots again and compare them side by side.

## 5. Report

What was fixed automatically, what by hand, what was suggested and left (with the reason), the score before and after, and what could not be verified from code: feel on a real device, screen-reader output, real content. Do not call the result accessible or polished on the strength of a clean report.`,
  },
  palette: {
    description: 'Build a contrast-checked light and dark palette from one colour, or measure the contrast of a pair.',
    hint: '<colour> | --check <text> <background>',
    body: `Arguments: $ARGUMENTS

- One colour (\`#D11F41\` or \`"oklch(56% 0.2 18)"\`): run \`node {{SN}}/scripts/palette.mjs <colour>\` and show the custom properties and the checks. Explain any check marked "note". If the project already has colour tokens, map the scale onto their names instead of adding a second system.
- \`--check <text> <background>\`: run \`node {{SN}}/scripts/palette.mjs --check <text> <background>\` and say what the pair is good for.
- For other formats (design-token JSON, with \`--srgb\` when it is for Figma; a Tailwind theme; Swift; Android), use \`node {{SN}}/scripts/tokens.mjs\`.
- No arguments: ask for the colour, and where it comes from. A palette should start from something true about the product, not from a category habit.

The reasoning is in \`{{SN}}/references/color.md\`. Read it only if a question comes up that the script's output does not answer.`,
  },
  direction: {
    description: 'Choose or deal a fully specified aesthetic direction (type, palette, shape, motion, layout) so a design starts from a point of view.',
    hint: '[list | show <name> | deal | a description of the product]',
    body: `Arguments: $ARGUMENTS

- \`list\`, \`show <name>\` or \`deal\`: run \`node {{SN}}/scripts/direction.mjs $ARGUMENTS\` and show the result.
- A description of a product: read \`{{SN}}/references/originality.md\` (sections on point of view and the first-idea discard), write the point of view in physical terms, then propose three directions that differ in kind, each in two lines with what it would cost and what it would say. Recommend one and say what is given up. Taste is the person's call: let them choose.
- Nothing: ask what the product is and who it is for.

A direction is a starting commitment, not a skin. Whatever is chosen, keep navigation, forms and affordances conventional.`,
  },
  flow: {
    description: 'Derive and write a user flow as reviewable text before any screen is drawn: the job, objects, steps, states and exits.',
    hint: '<the task the person is trying to get done>',
    body: `Design the flow for: $ARGUMENTS

Follow \`{{SN}}/references/flows.md\`:

1. Write the job as *when…, I want to…, so I can…*. If you cannot, ask.
2. List the objects the person thinks in, with their actions.
3. Write the flow in the text notation from that file: each place, what the person sees, what they do and where each action leads, including the exits.
4. For each step, list its states: first run, loading, empty, partial, error, offline, not permitted.
5. Mark every question asked and why it is needed. Remove the ones with no reason; default what can be defaulted.
6. Estimate the common path's cost with \`node {{SN}}/scripts/effort.mjs "<sequence>"\`, and say what would make it cheaper.
7. Say how you would know it works: the success measure, and the step most likely to leak.

Show the flow as text and stop. Do not build screens until the person has agreed the sequence.`,
  },
  effort: {
    description: 'Put a number on what a design asks of a person, and compare two versions of a task.',
    hint: '"<sequence A>" ["<sequence B>"]',
    body: `Arguments: $ARGUMENTS

Operators: K key 0.20 s · P point 1.10 s · B click 0.20 s · H move hand between devices 0.40 s · M think 1.35 s · T tap · S scroll · W<n> wait n seconds. Repeat with \`*n\`.

- One sequence: \`node {{SN}}/scripts/effort.mjs "<sequence>"\`.
- Two: \`node {{SN}}/scripts/effort.mjs --compare "<A>" "<B>"\`.
- A description of a task instead of a sequence: write the sequence for the current design from the code or the description, state your assumptions, then propose a cheaper one and compare.

These predict practised, error-free use: trust the comparison, not the absolute figure. Thinking dominates, so look for a decision to remove (a default, a remembered choice, a clearer label) before a click. \`{{SN}}/references/effort.md\` has the techniques.`,
  },
};

/** One command as a complete SKILL.md for a target ('claude' or 'skills', or a target object). */
function renderSkill(name, target = 'claude') {
  const t = typeof target === 'string' ? TARGETS[target] : target;
  const c = commands[name];
  return `---
name: ${name}
description: ${JSON.stringify(c.description)}
argument-hint: ${JSON.stringify(c.hint)}
disable-model-invocation: true
---

${expand(c.body, t)}${t.note ? `\n\n${expand(t.note, t)}` : ''}
`;
}

module.exports = { commands, REVIEWERS, TARGETS, PLACEHOLDER, CLAUDE_SN, expand, renderSkill };

if (require.main === module) {
  const root = path.join(__dirname, '..');
  for (const name of Object.keys(commands)) {
    fs.mkdirSync(path.join(root, 'skills', name), { recursive: true });
    fs.writeFileSync(path.join(root, 'skills', name, 'SKILL.md'), renderSkill(name, 'claude'));
  }
  console.log(Object.keys(commands).map((n) => `/second-nature:${n}`).join('  '));
}
