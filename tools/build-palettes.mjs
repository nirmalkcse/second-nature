#!/usr/bin/env node
/**
 * Build the palette library from tools/palettes.src.mjs.
 *
 *   node tools/build-palettes.mjs            write assets/palettes.json, the two catalogue pages and templates/color/browse.html
 *   node tools/build-palettes.mjs --check    exit 1 if any of them is out of date, or a palette fails a rule
 *
 * Rules every palette must meet after repair (lightness only, so the hand's choice survives):
 *   ink on ground 7:1 · main or accent at 3:1 on the ground · main and accent 10 apart for every kind of
 *   colour vision · support visible on the ground · a name used once · no two palettes nearly the same.
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { THEMES, DATA } from './palettes.src.mjs';
import { ROLES, measure, problems, categorical, sequential, diverging } from '../skills/second-nature/assets/palettes.js';
import { parse, fit, toHex, contrast, difference, worstDifference, ensureContrast } from '../skills/second-nature/assets/color.js';
import { browsePage } from './palettes-browse.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = join(root, 'skills', 'second-nature');
const check = process.argv.includes('--check');
const verbose = process.argv.includes('--verbose');

const slug = (s) => s.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const triple = (s, where) => {
  const [l, c, h] = s.trim().split(/\s+/).map(Number);
  if (![l, c, h].every(Number.isFinite)) throw new Error(`Cannot read "${s}" in ${where}`);
  return fit({ l: l / 100, c: c / 1000, h: ((h % 360) + 360) % 360 });
};

// How a palette can be built besides "pale ground, dark main". Each keeps the subject's hues and re-deals the areas.
const BUILDS = {
  // The support colour floods the ground; the old pale ground becomes the light shape on it.
  '^': (c) => ({
    ground: { l: Math.min(0.9, Math.max(0.82, c.support.l - 0.01)), c: Math.max(0.055, c.support.c * 1.5), h: c.support.h },
    ink: { ...c.ink, l: Math.min(c.ink.l, 0.27) },
    main: { ...c.main, l: Math.min(c.main.l, 0.5) },
    support: { l: 0.97, c: Math.max(0.012, c.ground.c), h: c.ground.h },
    accent: { ...c.accent, l: Math.min(c.accent.l, 0.6) },
  }),
  // The main colour becomes a deep ground; the pale colours come forward.
  _: (c) => ({
    ground: { l: Math.min(0.36, Math.max(0.27, c.main.l - 0.12)), c: c.main.c * 0.85, h: c.main.h },
    ink: { l: 0.95, c: Math.max(0.014, c.ground.c), h: c.ground.h },
    main: { l: Math.max(0.8, c.support.l - 0.02), c: Math.max(0.05, c.support.c * 1.7), h: c.support.h },
    support: { l: Math.min(0.46, Math.max(0.37, c.main.l - 0.01)), c: c.main.c * 0.95, h: c.main.h },
    accent: { l: Math.max(0.7, c.accent.l), c: c.accent.c, h: c.accent.h },
  }),
  // The accent becomes the ground: a wall of colour, with a pale shape, a dark shape and one deep note.
  '!': (c) => ({
    ground: { l: Math.min(0.9, Math.max(0.74, c.accent.l + 0.06)), c: c.accent.c * 0.92, h: c.accent.h },
    ink: { ...c.ink, l: Math.min(c.ink.l, 0.21) },
    main: { ...c.ground, l: 0.97 },
    support: { l: Math.min(0.94, Math.max(0.8, c.accent.l + 0.18)), c: c.accent.c * 0.5, h: c.accent.h },
    accent: { ...c.main, l: Math.min(0.42, c.main.l), c: c.main.c },
  }),
};

const failures = [];
const repaired = [];

function build(line, theme) {
  const parts = line.split('|').map((s) => s.trim());
  if (parts.length !== 7) throw new Error(`${theme.id}: expected 7 fields, got ${parts.length}: ${line}`);
  const mark = parts[0][0];
  const name = parts[0].replace(/^[\^_!]/, '');
  const [, ground, ink, main, support, accent, subject] = parts;
  let c = { ground: triple(ground, name), ink: triple(ink, name), main: triple(main, name), support: triple(support, name), accent: triple(accent, name) };
  if (BUILDS[mark]) c = BUILDS[mark](c);
  const p = { ground: toHex(fit(c.ground)) };
  p.ink = toHex(ensureContrast(fit(c.ink), p.ground, 7));
  for (const r of ['support', 'accent', 'main']) p[r] = toHex(fit(c[r]));
  const before = { ...p };
  // One of the two has to be able to be a button. Repair whichever is already closer to 3:1.
  if (contrast(p.main, p.ground) < 3 && contrast(p.accent, p.ground) < 3) {
    const role = contrast(p.accent, p.ground) >= contrast(p.main, p.ground) ? 'accent' : 'main';
    p[role] = toHex(ensureContrast(p[role], p.ground, 3.02));
  }
  // Keep the two leads apart for every kind of eye by moving the one with more room.
  if (worstDifference(p.main, p.accent) < 10) {
    const [a, m] = [parse(p.accent), parse(p.main)];
    const dir = m.l <= a.l ? -1 : 1;
    for (let i = 0; i < 25 && worstDifference(p.main, p.accent) < 10; i++) {
      m.l = Math.min(0.92, Math.max(0.26, m.l + dir * 0.01));
      p.main = toHex(fit(m));
    }
  }
  const moved = ROLES.filter((r) => p[r] !== before[r]);
  if (moved.length) repaired.push(`${name}: ${moved.join(', ')}`);
  const bad = problems(p);
  if (contrast(p.ink, p.ground) < 7) bad.push('ink under 7:1');
  if (bad.length) failures.push(`${name}: ${bad.join('; ')}`);
  const m = measure(p);
  return { id: slug(name), name, theme: theme.id, mode: m.mode, subject, ...Object.fromEntries(ROLES.map((r) => [r, p[r]])), text: m.text, action: m.action, apart: m.apart };
}

const palettes = THEMES.flatMap((t) => t.palettes.trim().split('\n').map((l) => build(l, t)));

// Names once, and no near-twins: the average role-by-role difference has to be visible.
const seen = new Map();
for (const p of palettes) {
  if (seen.has(p.id)) failures.push(`${p.name}: name used twice`);
  seen.set(p.id, p);
}
for (let i = 0; i < palettes.length; i++) {
  for (let j = i + 1; j < palettes.length; j++) {
    const [a, b] = [palettes[i], palettes[j]];
    const d = ['ground', 'main', 'support', 'accent'].map((r) => difference(a[r], b[r]));
    const mean = d.reduce((s, x) => s + x, 0) / 4;
    if (mean < 3.2) failures.push(`${a.name} and ${b.name} are nearly the same (${mean.toFixed(1)})`);
  }
}

const data = DATA.map((d) => {
  const base = { id: d.id, kind: d.kind, name: d.name, for: d.for };
  if (d.kind === 'categorical') {
    const r = categorical(d.options);
    return { ...base, ground: d.options.ground ?? '#ffffff', colours: r.colours, closest: r.closest };
  }
  return { ...base, colours: d.kind === 'sequential' ? sequential(d.options) : diverging(d.options) };
});
for (const d of data) if (d.closest !== undefined && d.closest < 7) failures.push(`${d.name}: closest pair only ${d.closest} apart`);

const json = {
  version: 1,
  about: 'Original palettes, each with five jobs, checked by tools/build-palettes.mjs. Edit tools/palettes.src.mjs, not this file.',
  roles: { ground: 'what everything sits on', ink: 'what is read', main: 'the colour people would name', support: 'areas that carry no message', accent: 'the one thing to notice' },
  themes: THEMES.map(({ id, name, group, feels, how }) => ({ id, name, group, feels, how })),
  palettes,
  data,
};

const jsonText = `{
"version": ${json.version},
"about": ${JSON.stringify(json.about)},
"roles": ${JSON.stringify(json.roles)},
"themes": [
${json.themes.map((t) => JSON.stringify(t)).join(',\n')}
],
"palettes": [
${json.palettes.map((p) => JSON.stringify(p)).join(',\n')}
],
"data": [
${json.data.map((d) => JSON.stringify(d)).join(',\n')}
]
}
`;

/* ── catalogue pages ───────────────────────────────────────────────────── */
const PAGES = {
  quiet: {
    file: 'palettes-quiet.md', title: 'Palettes: quiet',
    purpose: 'Checked original palettes with five jobs each, for work that should settle, inform or reassure: twelve themes from calm to pastel.',
  },
  loud: {
    file: 'palettes-loud.md', title: 'Palettes: loud',
    purpose: 'Checked original palettes with five jobs each, for work that should be noticed, tasted or felt: twelve themes from appetite to skies.',
  },
};
function catalogue(group) {
  const { title, purpose } = PAGES[group];
  const other = group === 'quiet' ? 'loud' : 'quiet';
  const themes = THEMES.filter((t) => t.group === group);
  const out = [
    `# ${title}`, '', `*${purpose}*`, '',
    `Generated by \`node tools/build-palettes.mjs\` from \`tools/palettes.src.mjs\`. Do not edit by hand. See them drawn in \`templates/color/browse.html\`; the other half is [palettes-${other}.md](palettes-${other}.md), and how to combine and apply them is in [combining.md](combining.md).`, '',
    'Every row was checked: ink reaches 7:1 on the ground, at least one of main and accent (the one under **button**) reaches 3:1 there, and main and accent stay apart for every common kind of colour vision. `node scripts/palettes.mjs show <id> --css` prints any row as light and dark tokens.', '',
    '## Contents', '',
    ...themes.map((t, i) => `${i + 1}. ${t.name}`), `${themes.length + 1}. Checks`, '',
  ];
  themes.forEach((t, i) => {
    out.push(`## ${i + 1}. ${t.name}`, '', `Feels ${t.feels}. ${t.how}`, '', '| Palette | Ground | Ink | Main | Support | Accent | Button | From |', '| --- | --- | --- | --- | --- | --- | --- | --- |');
    for (const p of palettes.filter((x) => x.theme === t.id)) out.push(`| \`${p.id}\` | ${ROLES.map((r) => p[r]).join(' | ')} | ${p.action} | ${p.subject} |`);
    out.push('');
  });
  out.push(`## ${themes.length + 1}. Checks`, '',
    '- [ ] The palette was chosen for its subject, not for being first in the table', '- [ ] Each colour kept its job; none was added without one', '- [ ] Labels on main, support and accent use the `on-` tokens', '- [ ] The dark or light twin was looked at, not assumed', '');
  return out.join('\n');
}

const outputs = [
  [join(SKILL, 'assets', 'palettes.json'), jsonText],
  [join(SKILL, 'references', 'color', PAGES.quiet.file), catalogue('quiet')],
  [join(SKILL, 'references', 'color', PAGES.loud.file), catalogue('loud')],
  [join(SKILL, 'templates', 'color', 'browse.html'), browsePage(json)],
];

if (verbose) console.log(repaired.map((r) => `repaired  ${r}`).join('\n'));
if (failures.length) {
  console.error(failures.map((f) => `FAIL  ${f}`).join('\n'));
  process.exitCode = 1;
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
console.log(`${palettes.length} palettes in ${THEMES.length} themes, ${data.length} chart sets, ${repaired.length} repaired, ${failures.length} failing.`);
