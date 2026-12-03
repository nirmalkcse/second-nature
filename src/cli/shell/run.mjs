/**
 * second-nature · src/cli/shell/run.mjs
 *
 * One line typed in the workspace, run: "/palette #D11F41" runs sn palette through the same command
 * modules as the command line; plain words search the library. Results with a view are drawn by
 * views.mjs from the command's JSON; everything else prints the command's own text.
 */
import { findCommand } from '../registry.mjs';
import { execute, parseArgs } from '../main.mjs';
import { SecondNatureError, closest } from '../../core.mjs';
import { COMMANDS } from '../registry.mjs';
import { VIEWS, wantsView } from './views.mjs';
import { OUTSIDE } from './menu.mjs';
import { fit, wrap } from './frame.mjs';

/** Split a line into arguments: whitespace separates, '…' and "…" group. Backslashes are kept (Windows paths). */
export function tokenize(line) {
  const out = [];
  let cur = '', quote = null, has = false;
  for (const ch of line) {
    if (quote) { if (ch === quote) quote = null; else cur += ch; continue; }
    if (ch === '"' || ch === "'") { quote = ch; has = true; continue; }
    if (/\s/.test(ch)) { if (cur || has) out.push(cur); cur = ''; has = false; continue; }
    cur += ch;
  }
  if (cur || has) out.push(cur);
  return out;
}

/**
 * Run a line. Resolves to { lines, exit, builtin? } where lines are ready to print at `cols`.
 * Built-ins (help, clear, mode, notices, exit) come back as { builtin, args } for the app to handle.
 */
export async function runLine(line, { cols, p, unicode, cwd }) {
  const trimmed = line.trim();
  if (!trimmed) return { lines: [], exit: 0 };
  const slash = trimmed.startsWith('/');
  const words = tokenize(slash ? trimmed.slice(1) : trimmed);
  if (!slash) words.unshift('library');
  const [name, ...rest] = words;
  if (['help', 'clear', 'mode', 'notices', 'exit', 'quit', '?'].includes(name)) return { builtin: name === 'quit' ? 'exit' : name === '?' ? 'help' : name, args: rest, lines: [], exit: 0 };
  const command = findCommand(name);
  if (!command) {
    const near = closest(name, COMMANDS.map((c) => c.name));
    return { lines: [`${p.red('No command')} /${name}.${near ? ` Did you mean /${near}?` : ' Type / for the list.'}`], exit: 2 };
  }
  if (OUTSIDE[command.name]) return { lines: [p.dim(OUTSIDE[command.name])], exit: 2 };
  const warnings = [];
  const warn = (msg) => warnings.push(`${p.yellow('note:')} ${msg}`);
  try {
    let opts = {};
    try { opts = parseArgs(rest, command).opts; } catch { /* execute() reports it properly */ }
    // Pass-through scripts stream to the terminal on their own; inside the workspace they answer in JSON.
    const view = wantsView(command.name, opts) && VIEWS[command.name];
    const forceJSON = Boolean(view) || ['audit', 'improve', 'figma-audit', 'install'].includes(command.name);
    const r = await execute(command, rest, { p, ep: p, depth: 0, warn, forceJSON, cwd, unicode });
    if (r.help !== undefined) return { lines: r.help.split('\n'), exit: 0 };
    let lines;
    if (view && r.data) lines = view(r.data, cols, p, { unicode });
    else if (forceJSON) lines = r.data?.output ? r.data.output.trimEnd().split('\n') : JSON.stringify(r.data, null, 2).split('\n');
    else lines = String(r.text ?? '').split('\n');
    return { lines: [...warnings, ...lines], exit: r.exit ?? 0 };
  } catch (err) {
    if (err instanceof SecondNatureError) {
      return { lines: [...warnings, fit(`${p.red('✕')} ${err.message}`, cols), ...(err.hint ? wrap(err.hint, cols, '  ').map((l) => p.dim(l)) : [])], exit: err.exit };
    }
    return { lines: [`${p.red('✕')} Internal error: ${err?.message ?? err}`, p.dim('  This is a bug in sn. SN_DEBUG=1 sn <command> in a plain terminal shows the detail.')], exit: 4 };
  }
}
