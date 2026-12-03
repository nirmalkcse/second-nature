/**
 * sn library · sn principle
 */
import { readFileSync, existsSync } from 'node:fs';
import { resolve, relative, sep } from 'node:path';
import { usageError, SKILL, REFERENCES } from '../../core.mjs';
import { searchLibrary, principle, principles } from '../../library.mjs';
import { markdownBlock } from '../markdown.mjs';
import { table } from '../term.mjs';

function readLibraryFile(path) {
  const norm = String(path).replace(/\\/g, '/').replace(/^\.\//, '');
  if (norm.includes('..') || /^[A-Za-z]:|^\//.test(norm)) throw usageError('Give a path inside the library, e.g. color.md or references/premium.md.');
  const base = norm === 'SKILL.md' || /^(references|assets|scripts|templates)\//.test(norm) ? SKILL : REFERENCES;
  const full = resolve(base, norm);
  if (relative(SKILL, full).startsWith('..') || !existsSync(full)) throw usageError(`No library file "${path}".`, 'Find one with: sn library <words>');
  return { path: relative(SKILL, full).split(sep).join('/'), text: readFileSync(full, 'utf8') };
}

function runLibrary(ctx) {
  const { opts, positional, p } = ctx;
  if (opts.read) {
    const f = readLibraryFile(opts.read);
    return { data: f, text: f.path.endsWith('.md') ? markdownBlock(f.text, p) : f.text };
  }
  if (!positional.length) {
    const index = readLibraryFile('INDEX.md');
    return { data: { index: index.text }, text: markdownBlock(index.text, p) };
  }
  const limit = opts.limit ?? 8;
  if (!(Number.isInteger(limit) && limit >= 1 && limit <= 50)) throw usageError('--limit must be a whole number from 1 to 50.');
  const results = searchLibrary(positional.join(' '), { limit });
  if (!results.length) return { exit: 0, data: { query: positional.join(' '), results }, text: `Nothing in the library matches "${positional.join(' ')}". Try fewer or plainer words.` };
  const text = [
    `${p.bold('Library')} ${p.dim(`best ${results.length} for "${positional.join(' ')}"`)}`,
    '',
    ...results.flatMap((r, i) => [
      `${p.dim(String(i + 1).padStart(2))}  ${p.bold(r.title || r.path)}  ${p.cyan(`skills/second-nature/${r.path}`)}`,
      `    ${r.purpose}`,
      ...(r.sections.length ? [`    ${p.dim(`see: ${r.sections.join(' · ')}`)}`] : []),
      '',
    ]),
    p.dim('Open one: sn library --read <path>. Read one section, not the whole file.'),
  ].join('\n');
  return { data: { query: positional.join(' '), results }, text };
}

const GRADE = { A: 'measured and replicated', B: 'measured but narrow or contested', C: 'a maxim from practice', D: 'folklore or disproved' };

function runPrinciple(ctx) {
  const { opts, positional, p } = ctx;
  if (opts.list || !positional.length) {
    if (!opts.list) throw usageError('sn principle needs a name.', 'Example: sn principle fitts   (sn principle --list for all of them)');
    const grade = opts.grade?.toUpperCase();
    if (grade && !GRADE[grade]) throw usageError('--grade is A, B, C or D.');
    const all = principles().filter((e) => !grade || e.grade === grade);
    return {
      data: { count: all.length, principles: all.map(({ name, file, anchor, grade: g }) => ({ name, grade: g, file, anchor })) },
      text: [`${p.bold('Principles')} ${p.dim(`${all.length}${grade ? `, grade ${grade}: ${GRADE[grade]}` : ''}`)}`, '', table(all.map((e) => [e.grade ? p.badge(e.grade) : '-', e.name, p.dim(e.file.replace('references/principles/', ''))]), { indent: 2 })].join('\n'),
    };
  }
  const e = principle(positional.join(' '));
  const f = e.fields;
  const row = (label, value) => (value ? [`  ${p.dim(label.padEnd(10))}  ${value.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')}`] : []);
  const text = [
    `${p.bold(e.name)}  ${e.grade ? `${p.dim('evidence')} ${p.badge(e.grade)} ${p.dim(GRADE[e.grade])}` : ''}`,
    '',
    ...row('In a line', f.inOneLine),
    ...row('Origin', f.origin),
    ...row('Evidence', f.evidence),
    ...row('Use it to', f.useItTo),
    ...row('Misuse', f.misuse),
    ...row('See', f.see),
    '',
    p.dim(`skills/second-nature/${e.file}#${e.anchor}`),
    ...(e.alternatives.length ? [p.dim(`Also matched: ${e.alternatives.join(', ')}`)] : []),
  ].join('\n');
  return { data: { name: e.name, grade: e.grade, file: e.file, anchor: e.anchor, ...f, alternatives: e.alternatives }, text };
}

export async function run(ctx) {
  return ctx.command.name === 'principle' ? runPrinciple(ctx) : runLibrary(ctx);
}

