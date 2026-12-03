/**
 * second-nature · src/cli/shell/start.mjs
 *
 * The start screen: a welcome panel, held to the library's own rules. One accent, used for the mark,
 * the panel's title and the section labels; three weights of text (bold for names, regular for
 * content, dim for everything secondary); one grid with a fixed left column and an even gutter; and
 * nothing that does not change what the person does next.
 *
 *   ╭─ 3.0.0 ──────────────────────────────────────────────────────────────╮
 *   │                                                                      │
 *   │   [the Seedling banner: the fruit and SECOND NATURE in pixels]       │
 *   │                                                                      │
 *   │   Design decisions you can measure.                    project-name  │
 *   │   Rules, research and tools for anything …   npm · Next.js · tokens  │
 *   │                                                                      │
 *   │   Start here                        A principle                      │
 *   │   /palette #D11F41  a palette       Peak-end rule                    │
 *   │   /format a4        size, bleed …   Grade A. People judge …          │
 *   │   /improve src/     fix it                                           │
 *   │                                                   3 notices /notices │
 *   ╰──────────────────────────────────────────────────────────────────────╯
 *
 * The banner needs a terminal about 103 columns wide. Narrower, the panel shows the fruit alone
 * beside four lines of text, with the name in the border; without colour or Unicode, text only. The
 * panel is at most PANEL characters wide, so it reads as composed rather than stretched, and it
 * collapses to one column on narrow terminals.
 */
import { basename } from 'node:path';
import { bannerLines, markLines, accentHex, BANNER_WIDTH, MARK_WIDTH } from './mark.mjs';
import { fit, wrap, visible, padTo } from './frame.mjs';
import { stackLine, shortPath } from './detect.mjs';
import { version } from '../../core.mjs';
import { principles } from '../../library.mjs';

/** Widest the panel grows, in columns: wide enough for the banner, with its margins. */
const PANEL = BANNER_WIDTH + 8;

/** Three first moves, one per kind of work: make, measure, fix. */
const START = [
  ['/palette #D11F41', 'a checked palette'],
  ['/format a4', 'size, bleed, safe area'],
  ['/improve src/', 'fix what feels off'],
];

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

/** Notices worth knowing, most useful first. Shown through /notices. */
export function notices({ project, history, browser, node = process.versions.node }) {
  const list = [];
  if (/-/.test(version())) list.push(`This is a pre-release build (${version()}); the npm package is not published yet.`);
  if (!project.tokens) list.push('No design tokens found here yet: /init --preset calm puts them in place (a dry run first).');
  if (project.tokens) list.push(`Design tokens: ${project.tokens.kind} in ${project.tokens.path}.`);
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
export function startScreen({ p, cols, cwd, project, tip, notices: notes = [], unicode = true, theme = 'dark' }) {
  const accent = accentHex(theme);
  const tint = (s) => (p.depth ? p.fg(accent, s) : s);
  const frameTone = theme === 'light' ? '#b4b9c1' : '#3f444c';
  const line = (s) => (p.depth ? p.fg(frameTone, s) : s);
  const B = unicode ? { tl: '╭', tr: '╮', bl: '╰', br: '╯', h: '─', v: '│', dot: '·' } : { tl: '+', tr: '+', bl: '+', br: '+', h: '-', v: '|', dot: '-' };

  const width = Math.min(PANEL, cols - 1);
  const room = width - 8; // border, space and a two-space margin on each side

  const name = project.name || basename(cwd) || shortPath(cwd);
  const facts = [stackLine(project), project.tokens ? 'tokens found' : 'no tokens yet', project.figma ? 'Figma export' : null].filter(Boolean);
  const tagline = p.bold('Design decisions you can measure.');
  const subline = p.dim('Rules, research and tools for anything that is designed.');
  const factLine = p.dim(facts.join(`  ${B.dot}  `));

  // The banner when it fits and can be drawn; else the fruit alone beside four lines; else text.
  const banner = unicode && p.depth > 0 && room >= BANNER_WIDTH;
  let header;
  if (banner) {
    const side = (l, r) => {
      const gap = room - visible(l) - visible(r);
      return gap >= 4 ? `${l}${' '.repeat(gap)}${r}` : null;
    };
    const together = [side(tagline, name), side(subline, factLine)];
    header = [...bannerLines(p, { theme }), '', ...(together.every(Boolean) ? together : [tagline, subline, name, factLine].map((l) => fit(l, room)))];
  } else {
    const head = [tagline, subline, name, factLine];
    const gutter = 4;
    const mark = unicode ? markLines(p, { theme }) : [];
    if (mark.length && room >= MARK_WIDTH + gutter + 24) {
      const textRoom = room - MARK_WIDTH - gutter;
      const top = Math.floor((mark.length - head.length) / 2);
      header = mark.map((m, i) => `${m}${' '.repeat(gutter)}${head[i - top] ? fit(head[i - top], textRoom) : ''}`);
    } else header = [...(mark.length ? [...mark, ''] : []), ...head.map((l) => fit(l, room))];
  }

  // Two columns: where to start, and a principle to carry.
  const twoCol = room >= 64;
  const cmdW = Math.max(...START.map(([c]) => c.length)) + 3;
  const colA = twoCol ? Math.min(room - 4 - 32, cmdW + Math.max(...START.map(([, d]) => d.length))) : room;
  const colB = twoCol ? room - 4 - colA : room;
  const left = [tint(p.bold('Start here')), ...START.map(([c, d]) => fit(`${c.padEnd(cmdW)}${p.dim(d)}`, colA))];
  const right = [];
  if (tip) {
    const body = wrap(`Grade ${tip.grade}. ${tip.line}`, colB);
    const shown = body.slice(0, 3);
    if (body.length > 3) shown[2] = fit(`${shown[2]} …`, colB);
    right.push(tint(p.bold('A principle')), fit(tip.name, colB), ...shown.map((l) => p.dim(l)));
  }
  const body = [];
  if (twoCol) for (let i = 0; i < Math.max(left.length, right.length); i++) body.push(`${padTo(left[i] ?? '', colA)}    ${right[i] ?? ''}`);
  else body.push(...left, ...(right.length ? ['', ...right] : []));

  const status = notes.length ? p.dim(`${notes.length} notice${notes.length > 1 ? 's' : ''}  /notices`) : '';
  const rows = ['', ...header, '', ...body, status ? ' '.repeat(Math.max(0, room - visible(status))) + status : ''];

  // The frame. The banner already says the name, so then the border carries only the version.
  const title = banner ? ` ${p.dim(version())} ` : ` ${tint(p.bold('Second Nature'))} ${p.dim(version())} `;
  const top = line(`${B.tl}${B.h}`) + title + line(B.h.repeat(Math.max(0, width - 3 - visible(title))) + B.tr);
  const out = ['', top];
  for (const r of rows) out.push(`${line(B.v)}   ${padTo(fit(r, room), room)}   ${line(B.v)}`);
  out.push(line(`${B.bl}${B.h.repeat(width - 2)}${B.br}`), '');
  return out.map((l) => fit(l, cols));
}
