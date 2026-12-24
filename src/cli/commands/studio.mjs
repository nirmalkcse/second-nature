/**
 * sn start · pack · look · fix · judge · run · next · try · states · chains · measure · rights · logo · motion · film · mesh · concept · widen · gate · distinct · proof · lock · learn · palettes · type · page · typecheck
 *
 * Each runs its script in skills/second-nature/scripts with the options the registry lists, so the
 * command and `node scripts/…` never disagree. --json asks the script for JSON and wraps it.
 */
import { spawnSync } from 'node:child_process';
import { usageError, envError, scriptPath, parseScriptJSON, runScript } from '../../core.mjs';
import { withProgress } from '../term.mjs';

export async function run(ctx) {
  const { command, opts, positional } = ctx;
  if (!positional.length && !Object.keys(opts).length) throw usageError(`sn ${command.name} needs ${command.args || 'an action'}.`, `Example: ${command.examples[0]}`);
  const script = command.requires.replace('scripts/', '');
  const args = [...positional.map(String)];
  for (const { name, type } of command.options) {
    const v = opts[name]; if (v === undefined || v === false) continue;
    if (type === 'each') { for (const one of v) args.push(`--${name}`, one); continue; }
    args.push(`--${name}`, ...(type === 'boolean' ? [] : [Array.isArray(v) ? v.join(',') : String(v)]));
  }
  if (ctx.json) {
    const r = await withProgress(`running ${script}`, () => runScript(script, [...args, '--json'], { timeoutMs: 600_000 }), { depth: ctx.depth });
    if (r.status > 1 || (r.status === 1 && !r.stdout.trim())) { const say = (r.stderr || r.stdout).trim().split('\n')[0] || `scripts/${script} rejected the arguments.`; throw r.status === 3 ? envError(say) : usageError(say, `See: sn help ${command.name}`); }
    return { exit: r.status, data: parseScriptJSON(script, r.stdout) };
  }
  const env = { ...process.env };
  if (ctx.depth && !env.FORCE_COLOR) env.FORCE_COLOR = String(ctx.depth);
  if (!ctx.depth) env.NO_COLOR = '1';
  const r = spawnSync(process.execPath, [scriptPath(script), ...args], { stdio: 'inherit', env, windowsHide: true });
  if (r.error) throw envError(`Could not run scripts/${script}: ${r.error.message}`);
  return { exit: r.status ?? 4, streamed: true };
}
