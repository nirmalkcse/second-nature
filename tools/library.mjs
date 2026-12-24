#!/usr/bin/env node
/**
 * Library tools for the reference files.
 *
 *   node tools/library.mjs outline   print every reference with its purpose line and section headings
 *   node tools/library.mjs lint      check every reference against the house form (exit 1 on a failure)
 *   node tools/library.mjs index     write skills/second-nature/references/INDEX.md and principles/INDEX.md
 *
 * The house form: `# Title`, a blank line, one italic sentence saying what the file is for,
 * a `## Contents` list, numbered sections, and a closing checklist. Every relative link resolves.
 */
import { readFileSync, readdirSync, statSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const skill = join(root, 'skills', 'second-nature');
const refs = join(skill, 'references');

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : name.endsWith('.md') ? [path] : [];
  });

const rel = (path) => relative(refs, path).split(sep).join('/');

export function describe(path) {
  const text = readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
  const lines = text.split('\n');
  const title = (lines.find((l) => l.startsWith('# ')) || '').slice(2).trim();
  const purposeLine = lines.find((l) => /^\*[^*].*\*$/.test(l.trim()));
  const purpose = purposeLine ? purposeLine.trim().slice(1, -1) : '';
  const sections = lines.filter((l) => l.startsWith('## ')).map((l) => l.slice(3).trim());
  const entries = lines.filter((l) => l.startsWith('### ')).map((l) => l.slice(4).trim());
  return { path, rel: rel(path), title, purpose, sections, entries, lines: lines.length, text };
}

/** The parts of the library, in reading order. A file not listed here lands in "Unsorted" and fails lint. */
export const PARTS = [
  ['Foundations: mindset, form and meaning for any medium', ['foundations/mindset', 'foundations/creativity', 'foundations/form', 'foundations/composition', 'foundations/meaning', 'foundations/brand-strategy']],
  ['The method: from the first question to the last check', ['interface', 'repair', 'signature', 'contrasts', 'recasts', 'tools']],
  ['The eight pillars', ['simplicity', 'motion', 'gestures', 'geometry', 'feedback', 'consistency', 'cognition', 'details', 'performance']],
  ['People: how they see, think, decide and feel', ['perception', 'psychology', 'mental-models', 'aesthetics', 'engagement', 'effort', 'accessibility', 'internationalization']],
  ['Principles: an encyclopedia', ['principles/INDEX', 'principles/seeing', 'principles/attending-remembering', 'principles/deciding', 'principles/wanting', 'principles/acting', 'principles/composing', 'principles/building', 'principles/perceiving', 'principles/colour-light', 'principles/learning', 'principles/judging', 'principles/interacting', 'principles/operating', 'principles/relating', 'principles/informing', 'principles/meaning', 'principles/designing', 'principles/sustaining', 'principles/creating', 'principles/persuading-images']],
  ['Visual craft', ['typography-color', 'typography', 'color', 'layout', 'shape', 'materials-depth', 'premium', 'imagery', 'dataviz', 'identity', 'originality', 'directions']],
  ['Logos', ['logo/process', 'logo/ideas', 'logo/drawing', 'logo/lettering', 'logo/tests', 'logo/systems', 'logo/delivery']],
  ['Colour in use', ['color/combining', 'color/influence', 'color/hues', 'color/palettes-quiet', 'color/palettes-loud', 'color/use-cases-screen', 'color/use-cases-world', 'color/grading', 'color/materials']],
  ['Type in use', ['type/voices', 'type/faces', 'type/setting', 'type/pages', 'type/expressive', 'type/writing-systems']],
  ['Interaction craft', ['microinteractions', 'scrolling', 'delight', 'sensory', 'immersion', 'motion-recipes', 'performance-recipes']],
  ['Structure: flows, navigation and words', ['flows', 'navigation', 'disclosure', 'guidance', 'writing', 'ai-interfaces']],
  ['Components', ['components', 'components/snippets', 'components/inventory', 'components/actions', 'components/selection', 'components/dates-times', 'components/forms', 'components/navigation', 'components/overlays', 'components/data', 'components/feedback', 'components/content']],
  ['Motion and 3D', ['motion/use-cases', 'motion/inventory', 'motion/typical', 'motion/animation', 'motion/stop-motion', 'motion/characters', 'motion/form', 'motion/light', 'motion/simulation', 'motion/effects', 'motion/scroll-stories', 'motion/film', 'motion/stacks', 'motion/smoothness']],
  ['Media: designing anything', ['media/print-production', 'media/stationery-occasions', 'media/editorial', 'media/posters-outdoor', 'media/large-format', 'media/pdf-files', 'media/packaging', 'media/environmental', 'media/presentations', 'media/documents', 'media/social', 'media/advertising-email', 'media/email-files', 'media/photography', 'media/illustration', 'media/patterns', 'media/icon-sets', 'media/game-parts', 'media/motion-graphics', 'media/brand-guidelines', 'media/premium-brands']],
  ['Screens', ['screens/marketing', 'screens/product', 'screens/commerce']],
  ['Platforms', ['platforms/web', 'platforms/apple', 'platforms/cross-platform', 'platforms/games-consoles-os', 'platforms/hosts', 'platforms/emerging']],
  ['Practice', ['workflows', 'whole-apps', 'stacks', 'improve', 'briefs-handoff', 'rebrand', 'methods', 'rubrics', 'studio', 'research', 'quantitative-ux', 'critique', 'review', 'systems', 'figma', 'toolkit', 'video', 'leadership']],
  ['Disciplines', ['disciplines/service', 'disciplines/systems-thinking', 'disciplines/games', 'disciplines/conversation', 'disciplines/learning', 'disciplines/content-strategy', 'disciplines/collaboration', 'disciplines/ergonomics', 'disciplines/vehicles-wearables', 'disciplines/type-design', 'disciplines/drawing']],
  ['Responsibility', ['responsibility/ethics', 'responsibility/sustainability', 'responsibility/privacy-security', 'responsibility/people-cultures']],
  ['Research canon: the papers', ['canon/interaction-cognition', 'canon/visual-media-brand']],
  ['Where it comes from', ['apple-craft', 'apple-lineage', 'sources']],
];

/** Every custom property the shipped stylesheets define. */
const TOKENS = new Set(
  readdirSync(join(skill, 'assets'))
    .filter((f) => f.endsWith('.css'))
    .flatMap((f) => readFileSync(join(skill, 'assets', f), 'utf8').match(/--sn-[a-z0-9-]+(?=\s*:)/g) || []),
);

const HYPE =/\b(seamless(ly)?|effortless(ly)?|supercharge\w*|unleash\w*|game[- ]chang\w+|world[- ]class|best[- ]in[- ]class|cutting[- ]edge|revolutionary|stunning|leverag\w+)\b/i;

export function lint(file, all) {
  const problems = [];
  const warn = [];
  const d = describe(file);
  const generated = /INDEX\.md$/.test(file);
  if (!d.title) problems.push('no # title');
  if (!d.purpose && !generated) problems.push('no italic purpose line under the title');
  if (!generated && !d.sections.some((s) => /^Contents$/i.test(s))) problems.push('no "## Contents" section');
  if (d.lines > 380 && !generated) problems.push(`${d.lines} lines: over the 380 ceiling`);
  // links
  const prose = d.text.replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '');
  for (const m of prose.matchAll(/\]\(([^)#\s]+)(#[^)]*)?\)/g)) {
    if (/^(https?:|mailto:)/.test(m[1])) continue;
    if (!existsSync(join(dirname(file), m[1]))) problems.push(`broken link: ${m[1]}`);
  }
  // every --sn-* token named in the file exists in the shipped stylesheets, or is defined in the file itself
  const unknown = new Set();
  for (const m of d.text.matchAll(/--sn-[a-z0-9-]+/g)) {
    const name = m[0].replace(/-$/, '');
    if (TOKENS.has(name) || new RegExp(`${name}\\s*:`).test(d.text) || /-\*?$/.test(m[0]) || d.text.includes(`${name}-*`) || d.text.includes(`${name}*`)) continue;
    if ([...TOKENS].some((t) => t.startsWith(`${name}-`))) continue; // a family prefix such as --sn-space
    // names that palette.mjs and tokens.mjs generate: --sn-neutral-1 … --sn-danger-12, and semantic aliases
    if (/^--sn-(neutral|accent|success|warning|danger)(-\d{1,2})?$/.test(name) || /^--sn-(page|surface|text|text-secondary|border)$/.test(name)) continue;
    unknown.add(name);
  }
  if (unknown.size) problems.push(`unknown token${unknown.size > 1 ? 's' : ''}: ${[...unknown].join(', ')}`);
  if (/—/.test(prose.replace(/^\|.*\|$/gm, ''))) warn.push('em dash in prose');
  const hype = prose.match(HYPE);
  if (hype && !/originality\.md$|writing\.md$|audit/.test(file)) warn.push(`hype word: "${hype[0]}"`);
  const listed = PARTS.some(([, files]) => files.includes(d.rel.replace(/\.md$/, '')));
  if (!listed && all && !generated) problems.push('not listed in PARTS (tools/library.mjs)');
  return { file: d.rel, lines: d.lines, problems, warn };
}

function buildIndex() {
  const files = new Map(walk(refs).map((p) => [rel(p).replace(/\.md$/, ''), describe(p)]));
  const out = [
    '# Index',
    '',
    '*Every file in the library, with the one thing it is for. Open one file at a time, for a question you can state.*',
    '',
    'Generated by `node tools/library.mjs index`. Do not edit by hand.',
    '',
  ];
  for (const [part, names] of PARTS) {
    const rows = names.filter((n) => files.has(n) && n !== 'INDEX');
    if (!rows.length) continue;
    out.push(`## ${part}`, '', '| File | Open it for |', '| --- | --- |');
    for (const n of rows) {
      const d = files.get(n);
      out.push(`| [${n}.md](${n}.md) | ${d.purpose || d.title} |`);
    }
    out.push('');
  }
  writeFileSync(join(refs, 'INDEX.md'), out.join('\n'));

  // A–Z of the encyclopedia: every "### Name" in principles/*.md
  const pdir = join(refs, 'principles');
  if (existsSync(pdir)) {
    const entries = [];
    for (const p of walk(pdir)) {
      if (/INDEX\.md$/.test(p)) continue;
      const d = describe(p);
      for (const e of d.entries) {
        // GitHub keeps letters of any script in a heading anchor ("Prägnanz" → "prägnanz").
        const anchor = e.toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, '').trim().replace(/\s+/g, '-');
        entries.push({ name: e, file: rel(p).replace('principles/', ''), anchor });
      }
    }
    entries.sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }));
    const lines = [
      '# Principles: A to Z',
      '',
      `*${entries.length} named principles, laws and effects, each with its origin, how solid it is, what it lets you decide, and how it is misused.*`,
      '',
      'Generated by `node tools/library.mjs index`. Evidence grades: **A** measured and replicated · **B** measured but narrow or contested · **C** a maxim from practice · **D** folklore or disproved.',
      '',
    ];
    let letter = '';
    for (const e of entries) {
      const first = e.name[0].toUpperCase();
      if (first !== letter) {
        letter = first;
        lines.push('', `**${letter}**`, '');
      }
      lines.push(`- [${e.name}](${e.file}#${e.anchor})`);
    }
    lines.push('');
    writeFileSync(join(pdir, 'INDEX.md'), lines.join('\n'));
    return { files: files.size, entries: entries.length };
  }
  return { files: files.size, entries: 0 };
}

const command = process.argv[2];
if (command === 'outline') {
  for (const p of walk(refs)) {
    const d = describe(p);
    console.log(`\n### references/${d.rel}  (${d.lines} lines)\n${d.purpose}\n${d.sections.filter((s) => !/^Contents$/i.test(s)).map((s) => `- ${s}`).join('\n')}`);
  }
} else if (command === 'lint') {
  let failed = 0;
  let warned = 0;
  for (const p of walk(refs)) {
    const r = lint(p, true);
    if (r.problems.length) failed++;
    if (r.warn.length) warned++;
    if (r.problems.length || (r.warn.length && process.argv.includes('--warnings'))) {
      console.log(`${r.file} (${r.lines})`);
      for (const x of r.problems) console.log(`  FAIL  ${x}`);
      if (process.argv.includes('--warnings')) for (const x of r.warn) console.log(`  warn  ${x}`);
    }
  }
  console.log(`\n${walk(refs).length} files · ${failed} failing · ${warned} with warnings`);
  process.exitCode = failed ? 1 : 0;
} else if (command === 'index') {
  const r = buildIndex();
  console.log(`INDEX.md written: ${r.files} files, ${r.entries} principles`);
} else if (process.argv[1] && process.argv[1].endsWith('library.mjs')) {
  console.log('Usage: node tools/library.mjs outline | lint [--warnings] | index');
}
