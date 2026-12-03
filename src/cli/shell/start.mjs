/**
 * second-nature · src/cli/shell/start.mjs
 *
 * The start screen: the mark beside the name, version and folder; what was detected in the project;
 * one tip from the principles encyclopedia (with its evidence grade); and the first notice, with the
 * rest folded behind /notices.
 */
import { markLines, MARK_WIDTH } from './mark.mjs';
import { fit, wrap } from './frame.mjs';
import { stackLine, shortPath } from './detect.mjs';
import { version } from '../../core.mjs';
import { principles } from '../../library.mjs';

/**
 * A tip: one principle's one-liner, A or B grade only (measured, not maxims), different on each
 * launch. Returns null when the encyclopedia is not in this copy, so it never blocks the start screen.
 */
export function pickTip(random = Math.random) {
  try {
    const pool = principles().filter((e) => (e.grade === 'A' || e.grade === 'B') && e.fields.inOneLine);
    if (!pool.length) return null;
    const e = pool[Math.floor(random() * pool.length) % pool.length];
    return { name: e.name, grade: e.grade, line: e.fields.inOneLine.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') };
  } catch { return null; }
}

/** Notices worth knowing, most useful first. */
export function notices({ project, history, browser, node = process.versions.node }) {
  const list = [];
  if (/-/.test(version())) list.push(`This is a pre-release build (${version()}); the npm package is not published yet.`);
  if (!project.tokens) list.push('No design tokens found here yet: /init --preset calm puts them in place (a dry run first).');
  if (project.figma) list.push(`A Figma export is here (${project.figma}): /figma-audit ${project.figma}`);
  if (!browser) list.push('No Chrome, Edge or Chromium found, so /render cannot make PDFs or PNGs.');
  if (history && !history.enabled) list.push('History is off for this session (--no-history).');
  else if (history?.path) list.push(`History is kept in ${history.path}, written after the first command. sn --no-history turns it off.`);
  if (Number(node.split('.')[0]) < 20) list.push(`Node ${node} is older than sn supports (20 or later).`);
  return list;
}

/** A path cut from the left at a folder boundary, keeping its end: ~/…/projects/app. */
export function elide(path, max) {
  if (path.length <= max) return path;
  const parts = path.split('/');
  const lead = parts[0] === '~' ? '~/…' : '…';
  let tail = parts[parts.length - 1];
  for (let i = parts.length - 2; i > 0 && `${lead}/${parts[i]}/${tail}`.length <= max; i--) tail = `${parts[i]}/${tail}`;
  const out = `${lead}/${tail}`;
  return out.length <= max ? out : `…${path.slice(-(max - 1))}`;
}

/** The start screen as lines no wider than `cols`. */
export function startScreen({ p, cols, cwd, project, tip, notices: notes = [], theme }) {
  const mark = markLines(p);
  const stack = stackLine(project);
  const tokens = project.tokens ? `${project.tokens.kind} in ${project.tokens.path}` : null;
  const info = [
    `${p.bold('Second Nature')} ${p.dim(`v${version()}`)}`,
    p.dim('design decisions you can measure'),
    `${p.dim('in')} ${elide(shortPath(cwd), cols - MARK_WIDTH - 9)}`,
    stack || tokens ? `${p.dim('found')} ${[stack, tokens].filter(Boolean).join(' · ')}` : p.dim('no package.json here: commands still work on any files'),
    project.figma ? `${p.dim('figma')} ${project.figma}` : '',
  ].filter((l, i) => l || i < 4);
  const lines = [''];
  const narrow = cols < MARK_WIDTH + 24;
  if (narrow) {
    lines.push(...mark.map((m) => `  ${m}`), '', ...info.map((l) => `  ${l}`));
  } else {
    const rows = Math.max(mark.length, info.length);
    for (let i = 0; i < rows; i++) lines.push(`  ${mark[i] ?? ' '.repeat(MARK_WIDTH)}   ${info[i] ?? ''}`);
  }
  lines.push('');
  if (tip) {
    const head = `${p.dim('tip')} ${p.bold(tip.name)} ${p.badge(tip.grade || '?')} `;
    const body = wrap(tip.line, cols - 6);
    lines.push(`  ${head}`, ...body.map((l) => `    ${l}`));
  }
  if (notes.length) {
    const first = wrap(notes[0], cols - 6);
    lines.push(`  ${p.yellow('!')} ${first[0]}`, ...first.slice(1).map((l) => `    ${l}`));
    if (notes.length > 1) lines.push(p.dim(`    ${notes.length - 1} more notice${notes.length > 2 ? 's' : ''} · /notices`));
  }
  lines.push('');
  return lines.flatMap((l) => (l.length > cols * 3 ? wrap(l, cols, '  ') : [l])).map((l) => fit(l, cols));
}
