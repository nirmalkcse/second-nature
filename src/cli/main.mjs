/**
 * second-nature · src/cli/main.mjs
 *
 * The `sn` command line: parse, dispatch to one lazily imported command module, print.
 *
 * Contract (stable within a major version):
 *   - stdout carries the result; stderr carries errors, warnings and progress.
 *   - --json prints exactly one JSON object on stdout:
 *       { schemaVersion, command, ok, exitCode, data }           on success
 *       { schemaVersion, command, ok: false, exitCode, error: { code, message, hint } }
 *     and the error is also written to stderr as text.
 *   - Exit codes: 0 ok · 1 findings · 2 usage · 3 environment · 4 internal (see registry EXIT).
 *   - No stack traces unless SN_DEBUG=1. No network access. Nothing is written outside stdout
 *     without --yes, and nothing is overwritten without --force.
 */
import { COMMANDS, GLOBAL, GROUPS, EXIT, findCommand } from './registry.mjs';
import { SCHEMA_VERSION, SecondNatureError, usageError, closest, version, optional } from '../core.mjs';
import { colorDepth, painter, unicodeOK, table } from './term.mjs';

const MIN_NODE = 20;

/**
 * Parse argv against a command's options. Returns { positional, opts, unknown }.
 * Accepts --name value, --name=value, -h/-y aliases, and -- to end options.
 */
export function parseArgs(argv, command) {
  const specs = [...GLOBAL, ...(command?.options || [])];
  const byName = new Map(specs.map((s) => [s.name, s]));
  const byAlias = new Map(specs.filter((s) => s.alias).map((s) => [s.alias, s]));
  const opts = {};
  const positional = [];
  const extra = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--') { positional.push(...argv.slice(i + 1)); break; }
    if (/^-[a-zA-Z]$/.test(a)) {
      const s = byAlias.get(a.slice(1));
      if (!s) throw usageError(`Unknown option ${a}.`, command ? `See: sn help ${command.name}` : 'See: sn help');
      opts[s.name] = true;
      continue;
    }
    if (!a.startsWith('--') || a === '--' || /^--?\d/.test(a)) { positional.push(a); continue; }
    let [name, inline] = a.slice(2).split(/=(.*)/s, 2);
    const s = byName.get(name);
    if (!s) {
      if (command?.open || command?.passthrough) {
        const next = argv[i + 1];
        const value = inline !== undefined ? inline : next !== undefined && !next.startsWith('--') ? (i++, next) : true;
        // A repeated field makes a list: --address 'line one' --address 'line two'.
        extra[name] = name in extra && value !== true ? [].concat(extra[name], value) : value;
        continue;
      }
      const near = closest(name, specs.map((x) => x.name));
      throw usageError(`Unknown option --${name}${command ? ` for sn ${command.name}` : ''}.`, near ? `Did you mean --${near}?` : `See: sn help${command ? ` ${command.name}` : ''}`);
    }
    if (s.type === 'boolean') {
      if (inline !== undefined && !/^(true|false|1|0)$/.test(inline)) throw usageError(`--${name} is a switch and takes no value.`);
      opts[s.name] = inline === undefined ? true : /^(true|1)$/.test(inline);
      continue;
    }
    let value = inline;
    if (value === undefined) {
      value = argv[++i];
      if (value === undefined || (value.startsWith('--') && value.length > 2)) throw usageError(`--${name} needs a value.`, `See: sn help ${command?.name ?? ''}`.trim());
    }
    if (s.type === 'number') {
      const n = Number(value);
      if (!Number.isFinite(n) || value === '') throw usageError(`--${name} needs a number (got "${value}").`);
      opts[s.name] = n;
    } else if (s.type === 'list') {
      opts[s.name] = [...(opts[s.name] || []), ...String(value).split(',').map((x) => x.trim()).filter(Boolean)];
    } else if (s.type === 'each') { // may be given again, and commas in it are its own
      opts[s.name] = [...(opts[s.name] || []), String(value)];
    } else {
      opts[s.name] = value;
    }
  }
  return { positional, opts, extra };
}

function out(text = '') { process.stdout.write(text.endsWith('\n') ? text : `${text}\n`); }

/** Help for one command, or the overview. */
export function helpText(name, p) {
  if (name) {
    const c = findCommand(name);
    if (!c) {
      const near = closest(name, COMMANDS.map((x) => x.name));
      throw usageError(`No command "${name}".`, near ? `Did you mean "sn ${near}"?` : 'See: sn help');
    }
    const lines = [`${p.bold(`sn ${c.name}`)}  ${c.summary}`, '', p.bold('Usage'), ...c.usage.split('\n').map((u) => `  ${u.trim().startsWith('sn') ? u.trim() : `sn ${u.trim()}`}`)];
    if (c.options.length) {
      lines.push('', p.bold('Options'));
      lines.push(table(c.options.map((o) => [`--${o.name}${o.alias ? `, -${o.alias}` : ''}${o.type === 'boolean' ? '' : ` <${o.type === 'list' ? 'a,b' : o.type === 'number' ? 'n' : 'value'}>`}`, o.desc]), { indent: 2 }));
    }
    lines.push('', p.bold('Every command'), table(GLOBAL.map((o) => [`--${o.name}${o.alias ? `, -${o.alias}` : ''}`, o.desc]), { indent: 2 }));
    if (c.examples?.length) lines.push('', p.bold('Examples'), ...c.examples.map((e) => `  ${e}`));
    const exits = { 0: EXIT[0], ...(c.exits || {}), 2: EXIT[2], 3: c.exits?.[3] ?? EXIT[3] };
    lines.push('', p.bold('Exit codes'), table(Object.entries(exits).map(([k, v]) => [k, v]), { indent: 2 }));
    if (c.requires) lines.push('', p.dim(`Needs ${c.requires}${optional(...c.requires.split('/')) ? '' : ', which this copy does not have yet'}.`));
    return lines.join('\n');
  }
  const lines = [
    `${p.bold('sn')} ${p.dim(`· Second Nature ${version()}`)}`,
    'Design decisions you can measure: colour, motion, formats, templates, review and the reference library.',
    '',
    `${p.bold('Usage')}  sn <command> [arguments] [options]`,
  ];
  for (const [group, title] of GROUPS) {
    const rows = COMMANDS.filter((c) => c.group === group && (!c.requires || optional(...c.requires.split('/')) || c.name === 'improve'));
    if (!rows.length) continue;
    lines.push('', p.bold(title), table(rows.map((c) => [c.name, c.summary]), { indent: 2 }));
  }
  lines.push(
    '',
    p.bold('Every command'), '  --json  --help  --no-color  --color      sn --version prints the version',
    '',
    p.bold('Exit codes'), table(Object.entries(EXIT).map(([k, v]) => [k, v]), { indent: 2 }),
    '',
    p.dim('sn help <command> for options and examples. Nothing is written without --yes; nothing is sent anywhere.'),
  );
  return lines.join('\n');
}

function envelope(command, payload) {
  return JSON.stringify({ schemaVersion: SCHEMA_VERSION, command, ...payload }, null, 2);
}

function reportError(err, { json, command, p }) {
  const known = err instanceof SecondNatureError;
  const exit = known ? err.exit : 4;
  const message = known ? err.message : `Internal error: ${err?.message ?? err}`;
  const hint = known ? err.hint : 'This is a bug in sn. Run again with SN_DEBUG=1 and report it with the output.';
  if (json) out(envelope(command || null, { ok: false, exitCode: exit, error: { code: known ? err.code : 'EINTERNAL', message, hint: hint || null } }));
  process.stderr.write(`${p.red('sn:')} ${message}\n${hint ? `${p.dim(hint)}\n` : ''}`);
  if (process.env.SN_DEBUG === '1' && err?.stack) process.stderr.write(`${err.stack}\n`);
  return exit;
}

/**
 * Whether `sn` with no command should open the workspace: both ends are a terminal, colour and
 * cursor control are allowed, and nothing asked for plain or machine output.
 */
export function interactive(argv = [], { env = process.env, stdin = process.stdin, stdout = process.stdout } = {}) {
  if (argv.includes('--plain') || argv.includes('--json')) return false;
  if (!stdin.isTTY || !stdout.isTTY) return false;
  if ('NO_COLOR' in env && env.NO_COLOR !== '') return false;
  if (env.TERM === 'dumb' || (env.CI && env.CI !== 'false')) return false;
  return true;
}

/**
 * Run one command (parsed from `rest`) and return its result without printing:
 * { exit, data, text, json, streamed } or { help } for --help. Used by main() and the workspace.
 */
export async function execute(command, rest, { p, ep = p, depth = p.depth, warn = () => {}, forceJSON, cwd = process.cwd(), unicode = unicodeOK() } = {}) {
  const { positional, opts, extra } = parseArgs(rest, command);
  if (opts.help) return { help: helpText(command.name, p) };
  const mod = await import(`./commands/${command.module}.mjs`);
  const json = forceJSON ?? Boolean(opts.json);
  const ctx = { command, positional, opts, extra, json, p, ep, depth, unicode, cwd, out, warn };
  const result = (await mod.run(ctx)) || {};
  return { ...result, json };
}

/** Run the CLI on an argv array (without node and script). Resolves to the exit code. */
export async function main(argv) {
  const wantsJSON = argv.includes('--json');
  const flagColour = argv.includes('--no-color') ? false : argv.includes('--color') ? true : undefined;
  const depth = colorDepth({ flag: flagColour });
  const p = painter(depth);
  const errDepth = colorDepth({ flag: flagColour, stream: process.stderr });
  const ep = painter(errDepth);
  let commandName = null;
  try {
    const major = Number(process.versions.node.split('.')[0]);
    if (major < MIN_NODE) {
      throw new SecondNatureError(`sn needs Node ${MIN_NODE} or later; this is Node ${process.versions.node}.`, { code: 'ENODE', exit: 3, hint: 'Install a current Node LTS from nodejs.org, or use a version manager.' });
    }
    const first = argv.find((a, i) => !a.startsWith('-') && argv[i - 1] !== '--theme');
    if (!first) {
      if (argv.includes('--version') || argv.includes('-v')) {
        if (wantsJSON) out(envelope('version', { ok: true, exitCode: 0, data: { version: version(), node: process.versions.node, platform: process.platform } }));
        else out(version());
        return 0;
      }
      if (wantsJSON) {
        out(envelope('help', { ok: true, exitCode: 0, data: { version: version(), commands: COMMANDS.map(({ name, aliases, group, summary, usage, examples }) => ({ name, aliases: aliases || [], group, summary, usage, examples })), exitCodes: EXIT } }));
        return 0;
      }
      const SHELL_FLAGS = ['--no-history', '--theme', 'light', 'dark', '--plain'];
      const unknownFlag = argv.find((a, i) => a.startsWith('-') && !['--help', '-h', '--no-color', '--color', ...SHELL_FLAGS].includes(a) && argv[i - 1] !== '--theme');
      if (unknownFlag) throw usageError(`Unknown option ${unknownFlag}.`, 'See: sn help');
      if (!argv.includes('--help') && !argv.includes('-h') && interactive(argv)) {
        const { runShell } = await import('./shell/index.mjs');
        return runShell({ argv });
      }
      out(helpText(null, p));
      return 0;
    }
    const command = findCommand(first);
    if (!command) {
      const near = closest(first, COMMANDS.flatMap((c) => [c.name, ...(c.aliases || [])]));
      throw usageError(`No command "${first}".`, near ? `Did you mean "sn ${near}"?` : 'See: sn help');
    }
    commandName = command.name;
    const rest = argv.slice(argv.indexOf(first) + 1);
    if (command.name === 'help') {
      const target = rest.find((a) => !a.startsWith('-'));
      if (wantsJSON) {
        const c = target ? findCommand(target) : null;
        if (target && !c) throw usageError(`No command "${target}".`, 'See: sn help');
        out(envelope('help', { ok: true, exitCode: 0, data: c ? { ...c, module: undefined, exitCodes: EXIT } : { version: version(), commands: COMMANDS.map((x) => x.name), exitCodes: EXIT } }));
      } else out(helpText(target, p));
      return 0;
    }
    if (command.name === 'shell') {
      if (!interactive(argv)) { out(helpText(null, p)); return 0; }
      const { runShell } = await import('./shell/index.mjs');
      return runShell({ argv: rest });
    }
    const result = await execute(command, rest, { p, ep, depth, warn: (msg) => process.stderr.write(`${ep.yellow('note:')} ${msg}\n`) });
    if (result.help !== undefined) { out(result.help); return 0; }
    const exit = result.exit ?? 0;
    if (result.json && !result.streamed) out(envelope(command.name, { ok: exit === 0 || exit === 1, exitCode: exit, data: result.data ?? null }));
    else if (!result.json && result.text !== undefined) out(result.text);
    return exit;
  } catch (err) {
    return reportError(err, { json: wantsJSON, command: commandName, p: ep });
  }
}
