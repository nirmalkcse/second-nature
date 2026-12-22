#!/usr/bin/env node
/**
 * Build colour by use case from tools/color-recipes.src.mjs.
 *
 *   node tools/build-recipes.mjs            write assets/color-recipes.json and references/color/use-cases-{screen,world}.md
 *   node tools/build-recipes.mjs --check    exit 1 if any of them is out of date, or a recipe breaks a rule
 *
 * Rules: ids are unique · shares add to 100 · every palette and chart set exists · four to eight palettes from at
 * least three themes, with no more than two thirds on pale grounds unless the recipe says why · no palette in more
 * than three recipes · three to five rules, at least one with a number · two or three things to avoid · two to four
 * checks · the reference it points to exists · a page stays under 380 lines.
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GROUPS, RECIPES } from './color-recipes.src.mjs';
import { parse } from '../skills/second-nature/assets/color.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = join(root, 'skills', 'second-nature');
const check = process.argv.includes('--check');
const PARTS = ['ground', 'main', 'support', 'accent'];

const library = JSON.parse(readFileSync(join(SKILL, 'assets', 'palettes.json'), 'utf8'));
const palettes = new Map(library.palettes.map((p) => [p.id, p]));
const sets = new Set(library.data.map((d) => d.id));
const groups = new Map(GROUPS.map((g) => [g.id, g]));

/** How a palette's ground will feel: pale paper, a real colour, or dark. */
const groundKind = (p) => (p.mode === 'dark' ? 'dark' : parse(p.ground).l >= 0.93 ? 'pale' : 'coloured');

const failures = [];
const used = new Map();
const ids = new Set();
for (const r of RECIPES) {
  const bad = (text) => failures.push(`${r.id}: ${text}`);
  const between = (list, lo, hi, what) => { if (!Array.isArray(list) || list.length < lo || list.length > hi) bad(`${list?.length ?? 0} ${what}, expected ${lo} to ${hi}`); };
  if (ids.has(r.id)) bad('id used twice');
  ids.add(r.id);
  if (!groups.has(r.group)) bad(`no group "${r.group}"`);
  for (const k of ['name', 'words', 'job', 'see']) if (!r[k]) bad(`no ${k}`);
  if (r.split.length !== 4 || r.split.some((n) => !(n > 0))) bad('split needs four shares above zero');
  const sum = r.split.reduce((a, b) => a + b, 0);
  if (sum !== 100) bad(`shares add to ${sum}`);
  between(r.do, 3, 5, 'rules');
  between(r.avoid, 2, 3, 'things to avoid');
  between(r.checks, 2, 4, 'checks');
  between(r.palettes, 4, 8, 'palettes');
  if (!r.do.some((s) => /\d|\b(one|two|three|four|five|six)\b/i.test(s))) bad('no rule has a number');
  if (new Set(r.palettes).size !== r.palettes.length) bad('a palette is listed twice');
  for (const id of r.palettes) {
    if (!palettes.has(id)) bad(`no palette "${id}"`);
    used.set(id, (used.get(id) ?? 0) + 1);
  }
  for (const id of r.sets ?? []) if (!sets.has(id)) bad(`no chart set "${id}"`);
  const found = r.palettes.map((id) => palettes.get(id)).filter(Boolean);
  const themes = new Set(found.map((p) => p.theme));
  if (themes.size < 3) bad(`palettes come from only ${themes.size} themes`);
  const kinds = found.map(groundKind);
  const most = (k) => kinds.filter((x) => x === k).length > (kinds.length * 2) / 3;
  if (!r.ground && (most('pale') || most('dark'))) bad(`too many of one kind of ground (${kinds.join(', ')}); add variety or say why in "ground"`);
  if (!existsSync(join(SKILL, 'references', r.see))) bad(`see "${r.see}" does not exist`);
  if (/[—–]/.test(JSON.stringify(r))) bad('has a long dash');
}
for (const [id, n] of used) if (n > 3) failures.push(`palette "${id}" is in ${n} recipes; three is the limit`);
for (const g of GROUPS) if (!RECIPES.some((r) => r.group === g.id)) failures.push(`group "${g.id}" is empty`);

const areas = (r) => Object.fromEntries(PARTS.map((k, i) => [k, r.split[i]]));
const recipes = RECIPES.map(({ split, group, see, ...r }) => ({
  id: r.id, name: r.name, page: groups.get(group)?.page, group, words: r.words.split(/\s+/), job: r.job, split: areas({ split }),
  do: r.do, avoid: r.avoid, palettes: r.palettes, ...(r.sets ? { sets: r.sets } : {}), ...(r.ground ? { ground: r.ground } : {}), checks: r.checks, see: `references/${see}`,
}));

const about = 'Colour by use case. Shares are starting points, not measurements. Edit tools/color-recipes.src.mjs, not this file.';
const json = `{
"version": 1,
"about": ${JSON.stringify(about)},
"groups": ${JSON.stringify(GROUPS)},
"recipes": [
${recipes.map((r) => JSON.stringify(r)).join(',\n')}
]
}
`;

/* ── the two pages ─────────────────────────────────────────────────────── */
const PAGES = {
  screen: { title: 'Colour by use case: screens', purpose: 'What colour has to do in each kind of screen work, how much of each colour to use, and palettes to start from.', other: ['use-cases-world.md', 'print, packs, places, identity, film'] },
  world: { title: 'Colour by use case: the physical world and film', purpose: 'What colour has to do in print, packs, places, identity and moving pictures, how much of each colour to use, and palettes to start from.', other: ['use-cases-screen.md', 'apps, sites, data, slides'] },
};
const link = (see) => (see.startsWith('color/') ? see.slice(6) : `../${see}`);

function block(r) {
  const [g, m, s, a] = r.split;
  const by = { pale: [], coloured: [], dark: [] };
  for (const id of r.palettes) if (palettes.has(id)) by[groundKind(palettes.get(id))].push(`\`${id}\``);
  const grounds = Object.entries(by).filter(([, v]) => v.length).map(([k, v]) => `${k} ground ${v.join(' ')}`).join(' · ');
  return [
    `### ${r.name}`, '',
    `**Job:** ${r.job}  `,
    `**Areas:** ground ${g} · support ${s} · main ${m} · accent ${a}`, '',
    ...r.do.map((x) => `- ${x}`),
    `- **Avoid:** ${r.avoid.map((x, i) => (i ? x[0].toLowerCase() + x.slice(1) : x)).join('; ').replace(/\bpowerPoint/g, 'PowerPoint')}.`,
    `- **Palettes:** ${grounds}${r.sets ? ` · chart sets ${r.sets.map((x) => `\`${x}\``).join(' ')}` : ''}`,
    `- **Check:** ${r.checks.join(' · ')}. More in [${r.see}](${link(r.see)}).`, '',
  ];
}

function page(name) {
  const { title, purpose, other } = PAGES[name];
  const mine = GROUPS.filter((g) => g.page === name);
  const last = mine.length + 2;
  const out = [
    `# ${title}`, '', `*${purpose}*`, '',
    `Generated by \`node tools/build-recipes.mjs\` from \`tools/color-recipes.src.mjs\`. Do not edit by hand. The other half is [${other[0]}](${other[0]}): ${other[1]}. The same data is in \`assets/color-recipes.json\`.`, '',
    '## Contents', '', '1. How to use a recipe', ...mine.map((g, i) => `${i + 2}. ${g.name}`), `${last}. Checks`, '',
    '## 1. How to use a recipe', '',
    '1. Find the case. Read its job first: if yours is different, change the job before the colours.',
    '2. Choose a palette for the subject and the feeling. The lists cross several feelings on purpose, so do not take the first one. See them drawn in `templates/color/browse.html`; values are in [palettes-quiet.md](palettes-quiet.md) and [palettes-loud.md](palettes-loud.md).',
    '3. Lay out the areas in flat blocks, before any type. Then add the words.',
    '4. Run the checks of the case, then the ones at the end.', '',
    '**What the parts mean.** Ground is what everything sits on. Support is area without a message. Main is the colour people would name. Accent is the one thing to notice. Ink, the colour of the text, is counted with the ground.', '',
    '**How sure this is.** Areas are percentages of the whole and are starting points (estimate), not measurements. Rules without a mark or a source are this toolkit\'s own suggestions. Where a source is named, it was read or its abstract was; (reported) means a secondary source; (convention) means agreed practice.', '',
  ];
  mine.forEach((g, i) => {
    out.push(`## ${i + 2}. ${g.name}`, '');
    for (const r of RECIPES.filter((x) => x.group === g.id)) out.push(...block(r));
  });
  out.push(`## ${last}. Checks`, '',
    '- [ ] The job of each colour was written down before the colour was chosen', '- [ ] The areas are close to the recipe, or differ for a reason someone can say', '- [ ] The palette was compared with at least two others from the list', '- [ ] It works in greyscale, and nothing depends on hue alone', '- [ ] It was seen in place: on the device, the paper, the wall or the shelf', '');
  return out.join('\n');
}

const outputs = [
  [join(SKILL, 'assets', 'color-recipes.json'), json],
  [join(SKILL, 'references', 'color', 'use-cases-screen.md'), page('screen')],
  [join(SKILL, 'references', 'color', 'use-cases-world.md'), page('world')],
];
for (const [path, text] of outputs) if (path.endsWith('.md') && text.split('\n').length > 380) failures.push(`${path.slice(root.length + 1)}: ${text.split('\n').length} lines, over 380`);

if (failures.length) {
  console.error(failures.map((f) => `FAIL  ${f}`).join('\n'));
  process.exit(1);
}
let stale = 0;
for (const [path, text] of outputs) {
  const now = existsSync(path) ? readFileSync(path, 'utf8').replace(/\r\n/g, '\n') : null;
  if (now === text) continue;
  stale++;
  if (check) console.error(`out of date: ${path.slice(root.length + 1)}`);
  else {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, text);
    console.log(`wrote ${path.slice(root.length + 1)}`);
  }
}
if (check && stale) process.exitCode = 1;
console.log(`${recipes.length} recipes (${GROUPS.map((g) => g.page).filter((p, i, l) => l.indexOf(p) === i).map((p) => `${recipes.filter((r) => r.page === p).length} ${p}`).join(', ')}), ${used.size} of ${palettes.size} palettes used, ${failures.length} failing.`);
