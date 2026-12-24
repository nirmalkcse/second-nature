#!/usr/bin/env node
/**
 * install.mjs — copy Second Nature's skills and reviewer agents to where another host reads them.
 *
 *   node tools/install.mjs --target codex|gemini|cursor|copilot|opencode|all [--project|--user] [--yes]
 *
 *   --project        install into a project (default; the current folder, or --dir <path>)
 *   --user           install for the current user (home folder, or --home <path>)
 *   --yes            really copy; without it this is a dry run that prints every step
 *   --dry-run        print only, even with --yes
 *   --no-skills      agents (and Gemini commands, Cursor rule) only
 *   --no-agents      skills only
 *   --verbose        list every file, not one line per folder
 *   --extension <d>  gemini only: assemble a complete Gemini CLI extension in <d>, then run
 *                    `gemini extensions install <d>` (or `link`) yourself
 *
 * It copies files and nothing else: it never edits a host's settings and never registers the MCP server.
 * The commands to register the server are printed at the end, for you to run.
 * Run `node tools/build-adapters.mjs` first if you changed a generator; the dist/ files are committed.
 *
 * Locations (project / user). Marked * where the official docs were not confirmed:
 *   skills    .agents/skills/                ~/.agents/skills/  (opencode user: ~/.config/opencode/skills/ *)
 *   codex     .codex/agents/*.toml           $CODEX_HOME/agents/ (default ~/.codex/agents/)
 *   gemini    .gemini/agents/, .gemini/commands/second-nature/    ~/.gemini/agents/, ~/.gemini/commands/second-nature/
 *   cursor    .cursor/agents/, .cursor/rules/second-nature.mdc     ~/.cursor/agents/
 *   copilot   .github/agents/*.agent.md      $COPILOT_HOME/agents/ (default ~/.copilot/agents/) *
 *   opencode  .opencode/agents/              ~/.config/opencode/agents/
 */
import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync, existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { join, resolve, relative, dirname, sep } from 'node:path';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const SN_TOKEN = '<second-nature>';
const TARGETS = ['codex', 'gemini', 'cursor', 'copilot', 'opencode'];
/** The commands that were built, read from the folder: a list written by hand here once forgot the seventh. */
const COMMANDS = (() => { try { return readdirSync(join(ROOT, 'dist', 'skills')).filter((n) => existsSync(join(ROOT, 'dist', 'skills', n, 'SKILL.md'))).sort(); } catch { return []; } })();
const SKIP_IN_SKILL = new Set(['evals']); // test material, not needed by an installed skill

const fwd = (p) => p.split(sep).join('/');

function usage() {
  console.log(`Usage: node tools/install.mjs --target ${TARGETS.join('|')}|all [--project|--user] [--yes] [--dry-run]
       [--dir <project>] [--home <home>] [--no-skills] [--no-agents] [--verbose] [--extension <dir> (gemini)]
Without --yes nothing is written.`);
}

export function parseArgs(argv) {
  const o = { target: null, scope: 'project', yes: false, dryRun: false, dir: process.cwd(), home: homedir(), skills: true, agents: true, extension: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const value = () => { const v = argv[++i]; if (v === undefined || v.startsWith('--')) throw new Error(`${a} needs a value.`); return v; };
    if (a === '--target') o.target = value();
    else if (a === '--project') o.scope = 'project';
    else if (a === '--user') o.scope = 'user';
    else if (a === '--yes' || a === '-y') o.yes = true;
    else if (a === '--dry-run') o.dryRun = true;
    else if (a === '--dir') o.dir = resolve(value());
    else if (a === '--home') o.home = resolve(value());
    else if (a === '--no-skills') o.skills = false;
    else if (a === '--no-agents') o.agents = false;
    else if (a === '--verbose') o.verbose = true;
    else if (a === '--extension') o.extension = resolve(value());
    else if (a === '--help' || a === '-h') o.help = true;
    else throw new Error(`Unknown option: ${a}`);
  }
  if (o.help) return o;
  if (!o.target) throw new Error('--target is required.');
  if (o.target !== 'all' && !TARGETS.includes(o.target)) throw new Error(`Unknown target "${o.target}". One of: ${TARGETS.join(', ')}, all.`);
  if (o.extension && o.target !== 'gemini') throw new Error('--extension is for --target gemini only.');
  return o;
}

// ------------------------------------------------------------------ planning

function files(dir, skip = new Set()) {
  const out = [];
  for (const entry of readdirSync(dir).sort()) {
    if (skip.has(entry)) continue;
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) out.push(...files(p));
    else out.push(p);
  }
  return out;
}

/** A plan is a list of { from, to, replace? } file copies. */
function copyTree(plan, fromDir, toDir, replace, skip) {
  for (const f of files(fromDir, skip)) plan.push({ from: f, to: join(toDir, relative(fromDir, f)), replace, group: toDir });
}

function skillsDir(target, o) {
  if (o.scope === 'project') return join(o.dir, '.agents', 'skills');
  if (target === 'opencode') return join(o.home, '.config', 'opencode', 'skills');
  return join(o.home, '.agents', 'skills');
}

/** What <second-nature> becomes in an installed agent or command: project-relative in a project, absolute for a user. */
function snPath(target, o) {
  const dir = join(skillsDir(target, o), 'second-nature');
  return o.scope === 'project' ? fwd(relative(o.dir, dir)) : fwd(dir);
}

function agentPlan(target, o) {
  const p = [];
  const home = o.home;
  const proj = o.dir;
  const user = o.scope === 'user';
  const replace = snPath(target, o);
  const dist = (...s) => join(ROOT, 'dist', ...s);
  switch (target) {
    case 'codex': {
      const codexHome = user ? (process.env.CODEX_HOME && o.home === homedir() ? resolve(process.env.CODEX_HOME) : join(home, '.codex')) : join(proj, '.codex');
      copyTree(p, dist('codex', 'agents'), join(codexHome, 'agents'), replace);
      break;
    }
    case 'gemini': {
      const base = user ? join(home, '.gemini') : join(proj, '.gemini');
      copyTree(p, dist('gemini', 'agents'), join(base, 'agents'), replace);
      copyTree(p, dist('gemini', 'commands'), join(base, 'commands'), replace);
      break;
    }
    case 'cursor': {
      const base = user ? join(home, '.cursor') : join(proj, '.cursor');
      copyTree(p, dist('cursor', 'agents'), join(base, 'agents'), replace);
      if (!user) copyTree(p, dist('cursor', 'rules'), join(base, 'rules'), replace);
      break;
    }
    case 'copilot': {
      const dest = user ? join(process.env.COPILOT_HOME && o.home === homedir() ? resolve(process.env.COPILOT_HOME) : join(home, '.copilot'), 'agents') : join(proj, '.github', 'agents');
      copyTree(p, dist('copilot', 'agents'), dest, replace);
      break;
    }
    case 'opencode': {
      const dest = user ? join(home, '.config', 'opencode', 'agents') : join(proj, '.opencode', 'agents');
      copyTree(p, dist('opencode', 'agents'), dest, replace);
      break;
    }
  }
  return p;
}

function skillPlan(target, o) {
  const p = [];
  const dest = skillsDir(target, o);
  copyTree(p, join(ROOT, 'skills', 'second-nature'), join(dest, 'second-nature'), null, SKIP_IN_SKILL);
  // Gemini gets the commands as /second-nature:<name> TOML commands instead (see agentPlan).
  if (target !== 'gemini') for (const c of COMMANDS) copyTree(p, join(ROOT, 'dist', 'skills', c), join(dest, c), null);
  return p;
}

function extensionPlan(o) {
  const p = [];
  const d = o.extension;
  copyTree(p, join(ROOT, 'dist', 'gemini'), d, null);
  // Only the main skill: in an extension the commands come from commands/second-nature/*.toml. As skills too,
  // Gemini could trigger them on its own (it documents no disable-model-invocation) and would list each twice.
  copyTree(p, join(ROOT, 'skills', 'second-nature'), join(d, 'skills', 'second-nature'), null, SKIP_IN_SKILL);
  p.push({ from: join(ROOT, 'mcp', 'server.mjs'), to: join(d, 'mcp', 'server.mjs') });
  p.push({ from: join(ROOT, 'tools', 'build-commands.cjs'), to: join(d, 'tools', 'build-commands.cjs') }); // the server's prompts
  p.push({ from: join(ROOT, 'package.json'), to: join(d, 'package.json') }); // version, and "type": "module" for the scripts
  p.push({ from: join(ROOT, 'LICENSE'), to: join(d, 'LICENSE') });
  return p;
}

function mcpHint(target, o) {
  const server = fwd(join(ROOT, 'mcp', 'server.mjs'));
  switch (target) {
    case 'codex': return `codex mcp add second-nature -- node "${server}"`;
    case 'gemini': return o.extension ? 'the extension declares the MCP server itself' : `add to ${o.scope === 'user' ? '~/.gemini/settings.json' : '.gemini/settings.json'}: "mcpServers": { "second-nature": { "command": "node", "args": ["${server}"] } }`;
    case 'cursor': return `add to ${o.scope === 'user' ? '~/.cursor/mcp.json' : '.cursor/mcp.json'}: { "mcpServers": { "second-nature": { "type": "stdio", "command": "node", "args": ["${server}"] } } }`;
    case 'copilot': return `copilot mcp add second-nature -- node "${server}"   (VS Code: add the same server to its mcp.json)`;
    case 'opencode': return `add to opencode.json (not confirmed): "mcp": { "second-nature": { "type": "local", "command": ["node", "${server}"] } }`;
    default: return '';
  }
}

export function plan(o) {
  const targets = o.target === 'all' ? TARGETS : [o.target];
  const steps = [];
  const seen = new Set();
  const add = (list) => { for (const s of list) { const k = s.to; if (!seen.has(k)) { seen.add(k); steps.push(s); } } };
  if (o.extension) add(extensionPlan(o));
  else {
    for (const t of targets) {
      if (o.skills) add(skillPlan(t, o));
      if (o.agents) add(agentPlan(t, o));
    }
  }
  return { steps, hints: targets.map((t) => `${t.padEnd(9)} ${mcpHint(t, o)}`) };
}

function contentFor(step) {
  const buf = readFileSync(step.from);
  if (!step.replace) return buf;
  return Buffer.from(buf.toString('utf8').replaceAll(SN_TOKEN, step.replace), 'utf8');
}

export function run(argv) {
  const o = parseArgs(argv);
  if (o.help) return usage();
  const write = o.yes && !o.dryRun;
  const { steps, hints } = plan(o);
  const where = o.extension ? o.extension : o.scope === 'user' ? o.home : o.dir;
  console.log(`${write ? 'Installing' : 'Dry run (add --yes to copy)'}: target ${o.target}, ${o.extension ? 'Gemini extension' : o.scope} at ${where}`);
  let created = 0, replaced = 0, same = 0;
  const groups = new Map(); // folder -> { create, replace, same }
  for (const s of steps) {
    const content = contentFor(s);
    const exists = existsSync(s.to);
    const unchanged = exists && readFileSync(s.to).equals(content);
    const verb = unchanged ? 'same' : exists ? 'replace' : 'create';
    if (unchanged) same++; else if (exists) replaced++; else created++;
    const g = s.group || dirname(s.to);
    if (!groups.has(g)) groups.set(g, { create: 0, replace: 0, same: 0 });
    groups.get(g)[verb]++;
    if (o.verbose) console.log(`  ${verb.padEnd(7)} ${fwd(s.to)}`);
    if (write && !unchanged) {
      mkdirSync(dirname(s.to), { recursive: true });
      writeFileSync(s.to, content);
    }
  }
  if (!o.verbose) {
    for (const [g, c] of groups) {
      const parts = Object.entries(c).filter(([, n]) => n).map(([v, n]) => `${n} ${v}`);
      console.log(`  ${fwd(g)}/  (${parts.join(', ')})`);
    }
  }
  console.log(`${steps.length} files: ${created} to create, ${replaced} to replace, ${same} unchanged.${write ? '' : ' Nothing was written.'}`);
  console.log('\nThe MCP server is not registered by this script. To add it:');
  for (const h of hints) console.log(`  ${h}`);
  if (o.extension) console.log(`\nThen: gemini extensions install "${fwd(o.extension)}"   (or: gemini extensions link "${fwd(o.extension)}")`);
  return { steps, write };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { run(process.argv.slice(2)); } catch (error) { console.error(error.message); usage(); process.exitCode = 2; }
}
