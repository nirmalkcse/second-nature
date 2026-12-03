/**
 * sn mcp · sn install
 *
 * mcp starts mcp/server.mjs as a child with this Node and hands it stdin and stdout; the server is
 * the reference and nothing here reimplements it. install hands its arguments to tools/install.mjs,
 * which is a dry run unless --yes is given. Claude Code installs from the plugin marketplace instead,
 * so `sn install claude` prints those commands rather than copying anything.
 */
import { spawn, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, envError, usageError } from '../../core.mjs';

const SERVER = join(ROOT, 'mcp', 'server.mjs');
const INSTALLER = join(ROOT, 'tools', 'install.mjs');
const HOSTS = ['codex', 'gemini', 'cursor', 'copilot', 'opencode', 'all'];

async function runMcp(ctx) {
  if (!existsSync(SERVER)) throw envError('mcp/server.mjs is not part of this copy.', 'Update the package.', 'ENOSERVER');
  const config = { mcpServers: { 'second-nature': { command: 'sn', args: ['mcp'] } } };
  const direct = { mcpServers: { 'second-nature': { command: process.execPath, args: [SERVER] } } };
  if (ctx.opts.config || ctx.json) {
    const { TOOLS } = await import('../../../mcp/server.mjs');
    const tools = (TOOLS || []).map((t) => t.name);
    const text = [
      ctx.p.bold('MCP configuration') + ctx.p.dim('  (stdio; no network; logs go to stderr)'),
      '',
      'With the package installed globally:',
      JSON.stringify(config, null, 2),
      '',
      'Without a global install (absolute paths on this machine):',
      JSON.stringify(direct, null, 2),
      '',
      ctx.p.dim(`Claude Code: claude mcp add second-nature -- sn mcp   ·   Codex: codex mcp add second-nature -- sn mcp`),
      ctx.p.dim(`Tools: ${tools.join(', ')}`),
    ].join('\n');
    return { data: { server: SERVER, config, direct, tools }, text };
  }
  if (process.stdin.isTTY) ctx.warn('sn mcp speaks JSON-RPC on stdin and stdout, for an agent host. Press Ctrl+C to stop. sn mcp --config prints the host configuration.');
  const child = spawn(process.execPath, [SERVER], { stdio: 'inherit', windowsHide: true });
  const stop = () => child.kill();
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
  const code = await new Promise((done) => child.on('exit', (c) => done(c ?? 0)));
  return { exit: code, streamed: true };
}

function runInstall(ctx) {
  const { positional, opts, extra, p } = ctx;
  const host = positional[0];
  if (!host) throw usageError('sn install needs a host.', `Hosts: ${HOSTS.join(', ')}, claude.`);
  if (host === 'claude' || host === 'claude-code') {
    const commands = ['claude plugin marketplace add nirmalkcse/second-nature', 'claude plugin install second-nature@second-nature', 'claude mcp add second-nature -- sn mcp   (optional: the MCP server as well)'];
    return { data: { host: 'claude', commands, copied: false }, text: [p.bold('Claude Code installs Second Nature as a plugin.'), 'Run these yourself; sn changes no host settings:', '', ...commands.map((c) => `  ${c}`)].join('\n') };
  }
  if (!HOSTS.includes(host)) throw usageError(`Unknown host "${host}".`, `Hosts: ${HOSTS.join(', ')}, claude.`);
  if (!existsSync(INSTALLER)) throw envError('tools/install.mjs is not part of this copy.', 'Update the package.', 'ENOINSTALLER');
  const args = ['--target', host, ...(opts.user ? ['--user'] : []), ...(opts.yes ? ['--yes'] : []), ...Object.entries(extra).flatMap(([k, v]) => (v === true ? [`--${k}`] : [`--${k}`, String(v)]))];
  if (ctx.json) {
    const r = spawnSync(process.execPath, [INSTALLER, ...args], { encoding: 'utf8', windowsHide: true });
    if (r.status === 2) throw usageError((r.stderr || '').trim().split('\n')[0] || 'tools/install.mjs rejected the arguments.');
    return { exit: r.status ?? 4, data: { host, dryRun: !opts.yes, output: r.stdout } };
  }
  const r = spawnSync(process.execPath, [INSTALLER, ...args], { stdio: 'inherit', windowsHide: true });
  return { exit: r.status ?? 4, streamed: true };
}

export async function run(ctx) {
  return ctx.command.name === 'mcp' ? runMcp(ctx) : runInstall(ctx);
}
