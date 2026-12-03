/**
 * sn audit · sn improve · sn review · sn figma-audit
 *
 * audit, improve and figma-audit run their scripts (found by path, so a script added later is picked
 * up without a change here); --json asks the script for JSON and wraps it. review prints a rubric
 * from references/rubrics.md as criteria a person can tick.
 */
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { usageError, envError, scriptPath, parseScriptJSON, runScript } from '../../core.mjs';
import { withProgress } from '../term.mjs';
import { markdownBlock } from '../markdown.mjs';

/** Run a script with inherited output (human) or captured JSON (machine). */
async function passthrough(ctx, script, args) {
  const file = scriptPath(script);
  if (ctx.json) {
    const r = await withProgress(`running ${script}`, () => runScript(script, [...args, '--json']), { depth: ctx.depth });
    if (r.status === 2) throw usageError((r.stderr || r.stdout).trim().split('\n')[0] || `scripts/${script} rejected the arguments.`, `See: sn help ${ctx.command.name}`);
    return { exit: r.status ?? 4, data: parseScriptJSON(script, r.stdout) };
  }
  const env = { ...process.env };
  if (ctx.depth && !env.FORCE_COLOR) env.FORCE_COLOR = String(ctx.depth);
  if (!ctx.depth) env.NO_COLOR = '1';
  const r = spawnSync(process.execPath, [file, ...args], { stdio: 'inherit', env, windowsHide: true });
  if (r.error) throw envError(`Could not run scripts/${script}: ${r.error.message}`);
  return { exit: r.status ?? 4, streamed: true };
}


function checkPaths(paths) {
  if (!paths.length) throw usageError('Name one or more files or folders.', 'Example: sn audit src');
  for (const p of paths) if (!existsSync(resolve(p))) throw usageError(`No such file or folder: ${p}`);
}

async function runAudit(ctx) {
  checkPaths(ctx.positional);
  const args = [...ctx.positional, ...(ctx.opts.strict ? ['--strict'] : []), ...(ctx.opts.all ? ['--all'] : [])];
  return passthrough(ctx, 'audit.mjs', args);
}

async function runImprove(ctx) {
  const { opts } = ctx;
  if (!opts.rules) checkPaths(ctx.positional);
  if (opts.write && !opts.yes && !ctx.json) ctx.warn('--write without --yes: scripts/improve.mjs will report what it would change and write nothing.');
  const args = [...ctx.positional];
  for (const f of ['diff', 'write', 'yes', 'no-backup', 'all', 'no-audit', 'rules']) if (opts[f]) args.push(`--${f}`);
  for (const l of ['only', 'skip']) if (opts[l]?.length) args.push(`--${l}`, opts[l].join(','));
  return passthrough(ctx, 'improve.mjs', args);
}

async function runFigma(ctx) {
  const { opts } = ctx;
  if (!ctx.positional.length) throw usageError('sn figma-audit needs a Figma JSON export.', 'Example: sn figma-audit file.json');
  checkPaths([...ctx.positional, ...(opts.variables ? [opts.variables] : [])]);
  const args = [...ctx.positional];
  for (const f of ['strict', 'all']) if (opts[f]) args.push(`--${f}`);
  for (const v of ['variables', 'page', 'mobile', 'max-font-sizes', 'max-colours', 'max-radii']) if (opts[v] !== undefined) args.push(`--${v}`, String(opts[v]));
  return passthrough(ctx, 'figma-audit.mjs', args);
}

async function runReview(ctx) {
  const { opts, positional, p } = ctx;
  const { rubric, mediumFromFile, MEDIA } = await import('../../library.mjs');
  const file = positional[0];
  if (file && !existsSync(resolve(file))) throw usageError(`No such file: ${file}`);
  const medium = opts.medium ?? (file ? mediumFromFile(file) : null);
  if (!medium) {
    throw usageError(file ? `Cannot tell what kind of work ${file} is.` : 'Name the work or its medium.', `Add --medium: ${Object.keys(MEDIA).join(', ')}.`);
  }
  const r = rubric(medium);
  const data = { medium: r.medium, file: file ?? null, rubric: r.text, shared: opts.shared ? r.shared : undefined, source: r.file };
  const parts = [
    `${p.bold(`Rubric · ${r.title}`)}${file ? p.dim(`  for ${file}`) : ''}`,
    p.dim('Every criterion passes, with evidence, or the work is not accepted. "Not checked" is allowed and must be said.'),
    '',
  ];
  if (opts.shared && r.shared) parts.push(markdownBlock(r.shared, p), '');
  parts.push(markdownBlock(r.text, p));
  const next = r.medium === 'interface' ? `sn audit ${file ?? '<paths>'} finds the machine-detectable tells first.` : `Measure what you can: sn contrast, sn format, sn mark check.`;
  parts.push('', p.dim(`${next}  Full method: ${r.file} sections 1 and 13.`));
  return { data, text: parts.join('\n') };
}

export async function run(ctx) {
  switch (ctx.command.name) {
    case 'audit': return runAudit(ctx);
    case 'improve': return runImprove(ctx);
    case 'figma-audit': return runFigma(ctx);
    case 'review': return runReview(ctx);
    default: throw new Error(`review.mjs cannot run ${ctx.command.name}`);
  }
}
