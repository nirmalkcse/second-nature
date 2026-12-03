/**
 * sn direction · sn mark
 *
 * direction list and deal are drawn here with a swatch of each seed; show passes through to
 * scripts/direction.mjs, whose description and --css output are the reference. mark passes through
 * to scripts/mark.mjs; --json uses its exported functions.
 */
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { usageError, runScriptSync } from '../../core.mjs';
import { direction as findDirection, directionData } from '../../theme.mjs';
import { hex } from '../../colour.mjs';
import { table } from '../term.mjs';

const brief = (d) => ({ id: d.id, name: d.name, kind: d.kind, inOneLine: d.inOneLine, seed: d.colour.seed, seedHex: hex(d.colour.seed) });

async function runDirection(ctx) {
  const { opts, p, positional } = ctx;
  const [action = 'list', id] = positional;
  const { directions } = directionData();
  if (action === 'list') {
    const text = [
      `${p.bold('Directions')} ${p.dim(`${directions.length}, each a complete point of view: type, colour, shape, space, motion`)}`,
      '',
      table(directions.map((d) => [p.chip(hex(d.colour.seed), 2), d.id, p.dim(d.kind), d.inOneLine]), { indent: 2 }),
      '',
      p.dim('sn direction show <id> · sn direction deal for three that differ in kind'),
    ].join('\n');
    return { data: { directions: directions.map(brief) }, text };
  }
  if (action === 'show') {
    if (!id) throw usageError('sn direction show needs an id.', 'List them with: sn direction list');
    const d = findDirection(id);
    if (ctx.json) return { data: opts.css ? { id: d.id, css: (await import('../../directions.mjs')).directionCSS(d.id) } : d };
    const r = runScriptSync('direction.mjs', ['show', d.id, ...(opts.css ? ['--css'] : [])]);
    if (r.status !== 0) throw usageError(r.stderr.trim());
    const head = opts.css ? '' : `${p.swatch(hex(d.colour.seed), d.name, 20)}\n`;
    return { text: head + r.stdout.trimEnd() };
  }
  if (action === 'deal') {
    const { deal, dateSeed } = await import('../../directions.mjs');
    const seed = opts.seed ?? dateSeed();
    if (!Number.isInteger(seed)) throw usageError('--seed needs a whole number.');
    const avoid = opts.avoid || [];
    for (const a of avoid) findDirection(a);
    const count = opts.count ?? 3;
    if (!(Number.isInteger(count) && count >= 1 && count <= directions.length)) throw usageError(`--count must be 1 to ${directions.length}.`);
    const hand = deal({ seed, avoid, count });
    const text = [
      `${p.bold(`Dealt ${hand.length}`)} ${p.dim(`seed ${seed}: same seed, same deal`)}`,
      p.dim('Write the point of view first, then choose or reject; build the one you can defend.'),
      '',
      ...hand.flatMap((d) => [
        `  ${p.swatch(hex(d.colour.seed), d.id, 22)}  ${p.dim(d.kind)}`,
        `  ${d.name}: ${d.inOneLine}`,
        `  ${p.dim(`feels like ${d.feelsLike.join('; ')}`)}`,
        `  ${p.dim(`suits: ${d.suits}`)}`,
        '',
      ]),
      p.dim('sn direction show <id> --css for its tokens · sn init --direction <id> to start a project'),
    ].join('\n');
    return { data: { seed, hand: hand.map(brief) }, text };
  }
  throw usageError(`Unknown action "${action}".`, 'Actions: list, show <id>, deal.');
}

async function runMark(ctx) {
  const { positional, opts, p } = ctx;
  const [action, ...files] = positional;
  if (!['grid', 'check', 'kit'].includes(action)) throw usageError(action ? `Unknown action "${action}".` : 'sn mark needs an action.', 'Actions: grid [--icon], check <file.svg…>, kit.');
  if (action === 'check' && !files.length) throw usageError('sn mark check needs one or more SVG files.');
  if (ctx.json) {
    const { mark } = await import('../../effort.mjs');
    if (action === 'grid') return { data: { svg: mark.gridSVG({ icon: Boolean(opts.icon) }) } };
    if (action === 'kit') return { data: { kit: mark.KIT } };
    const results = files.map((f) => {
      const path = resolve(f);
      if (!existsSync(path)) throw usageError(`No such file: ${f}`);
      return { file: f, results: mark.checkSVG(readFileSync(path, 'utf8')) };
    });
    return { exit: results.some((r) => r.results.some((x) => x.level === 'fail')) ? 1 : 0, data: { files: results } };
  }
  for (const f of files) if (!existsSync(resolve(f))) throw usageError(`No such file: ${f}`);
  const r = runScriptSync('mark.mjs', [action, ...files, ...(opts.icon ? ['--icon'] : [])]);
  let text = r.stdout.trimEnd();
  if (action === 'check' && p.depth) {
    text = text.replace(/^(\s+)(fail|warn|ok)(\s+)/gm, (_, a, level, b) => `${a}${level === 'fail' ? p.badge('fail') : level === 'warn' ? p.badge('note') : p.badge('pass')}${b}`);
  }
  return { exit: r.status, text };
}

export async function run(ctx) {
  return ctx.command.name === 'mark' ? runMark(ctx) : runDirection(ctx);
}
