// Run: node tests/adapters.test.mjs   — every host's generated files: deterministic, current, parseable, placeholder-free
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { generate, check, ROOT, PORTABLE_MANIFEST, GEMINI, SN_TOKEN } from '../tools/build-adapters.mjs';
import { run as install } from '../tools/install.mjs';

let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log(`  ok  ${name}`); };

const files = generate();
const paths = [...files.keys()];
const COMMANDS = ['audit', 'critique', 'direction', 'effort', 'flow', 'improve', 'palette'];
const LEFTOVER = /\{\{(SN|DELEGATE|FALLBACK|CMD:[^}]*)\}\}/;
/** The Claude Code build, where ${CLAUDE_PLUGIN_ROOT} belongs; AGENTS.md mentions it as documentation. */
const CLAUDE_BUILD = (p) => /^skills\/[a-z-]+\/SKILL\.md$/.test(p) || /^agents\/[a-z-]+\.md$/.test(p) || p === 'AGENTS.md';

/** Minimal TOML reader for the subset we write: comments, key = "basic" | '''multi-line literal''' | """multi-line basic""". */
function parseToml(text, where) {
  const out = {};
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim() || line.trimStart().startsWith('#')) continue;
    const m = line.match(/^([A-Za-z0-9_-]+) = (.*)$/);
    assert.ok(m, `${where}:${i + 1}: not a key = value line: ${line.slice(0, 60)}`);
    const [, key, rest] = m;
    assert.ok(!(key in out), `${where}: duplicate key ${key}`);
    const delim = rest === "'''" ? "'''" : rest === '"""' ? '"""' : null;
    if (delim) {
      const body = [];
      for (i++; i < lines.length && !lines[i].endsWith(delim); i++) body.push(lines[i]);
      assert.ok(i < lines.length, `${where}: unterminated ${delim} string for ${key}`);
      body.push(lines[i].slice(0, -3));
      out[key] = body.join('\n');
      if (delim === "'''") assert.ok(!out[key].includes("'''"), `${where}: ''' inside a literal string`);
    } else {
      assert.match(rest, /^"(?:[^"\\]|\\.)*"$/, `${where}: ${key} is not a basic string`);
      out[key] = JSON.parse(rest);
    }
  }
  return out;
}

/** Split YAML frontmatter; returns { fields (top-level keys), body }. */
function frontmatter(text, where) {
  assert.ok(text.startsWith('---\n'), `${where}: no frontmatter`);
  const end = text.indexOf('\n---\n', 4);
  assert.ok(end > 0, `${where}: frontmatter not closed`);
  const yaml = text.slice(4, end);
  const fields = {};
  for (const line of yaml.split('\n')) {
    const m = line.match(/^([A-Za-z_-]+):\s?(.*)$/);
    if (m) fields[m[1]] = m[2];
    else assert.ok(/^\s+\S|^\s*$/.test(line), `${where}: unexpected frontmatter line: ${line}`);
  }
  for (const [k, v] of Object.entries(fields)) if (v.startsWith('"')) JSON.parse(v); // quoted scalars are JSON strings
  return { fields, body: text.slice(end + 5) };
}

test('generation is deterministic', () => {
  const again = generate();
  assert.deepEqual([...again.keys()], paths);
  for (const p of paths) assert.equal(again.get(p), files.get(p), p);
});

test('--check passes: every generated file is current and nothing stale is left', () => {
  assert.deepEqual(check(files), []);
  const out = execFileSync(process.execPath, [join(ROOT, 'tools/build-adapters.mjs'), '--check'], { encoding: 'utf8' });
  assert.match(out, /up to date/);
});

test('the Claude Code build matches what the two .cjs generators write on their own', () => {
  for (const c of COMMANDS) assert.equal(readFileSync(join(ROOT, 'skills', c, 'SKILL.md'), 'utf8').replace(/\r\n/g, '\n'), files.get(`skills/${c}/SKILL.md`));
  assert.ok(files.get('skills/critique/SKILL.md').includes('subagent type `second-nature:<name>`'), 'Claude critique keeps the plugin form');
  assert.ok(files.get('agents/visual-critic.md').includes('disallowedTools: Write, Edit, NotebookEdit'));
  const manifest = JSON.parse(files.get('.claude-plugin/plugin.json'));
  assert.equal(manifest.agents, undefined, 'Claude agents stay in the default agents/ folder');
});

test('no ${CLAUDE_PLUGIN_ROOT} outside the Claude build, no placeholder left anywhere', () => {
  for (const [p, text] of files) {
    if (p !== 'AGENTS.md') assert.doesNotMatch(text, LEFTOVER, `${p} has an unexpanded placeholder`); // AGENTS.md documents them
    if (!CLAUDE_BUILD(p)) assert.ok(!text.includes('${CLAUDE_PLUGIN_ROOT}'), `${p} names \${CLAUDE_PLUGIN_ROOT}`);
  }
  for (const c of COMMANDS) assert.ok(files.get(`dist/skills/${c}/SKILL.md`).includes('../second-nature'), c);
});

test('every JSON file parses and the manifests carry what their hosts need', () => {
  for (const p of paths.filter((x) => x.endsWith('.json'))) JSON.parse(files.get(p));
  const portable = JSON.parse(files.get(PORTABLE_MANIFEST));
  assert.equal(portable.$schema, 'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json');
  for (const k of ['skills', 'agents', 'commands', 'hooks', 'mcpServers']) assert.equal(portable[k], undefined, `Agent Plugins forbids component path ${k}`);
  assert.ok(portable.name === 'second-nature' && portable.version && portable.description);
  const mcp = JSON.parse(files.get('mcp.json'));
  assert.equal(mcp.mcpServers['second-nature'].type, 'stdio');
  const gem = JSON.parse(files.get(`${GEMINI}/gemini-extension.json`));
  assert.equal(gem.name, 'second-nature');
  assert.equal(gem.contextFileName, 'GEMINI.md');
  assert.ok(gem.mcpServers['second-nature'].args[0].includes('mcp${/}server.mjs'));
  const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
  for (const v of [portable.version, gem.version, JSON.parse(files.get('.claude-plugin/plugin.json')).version]) assert.equal(v, pkg.version);
});

test('every TOML file has its required keys (Gemini commands, Codex agents)', () => {
  const tomls = paths.filter((p) => p.endsWith('.toml'));
  assert.equal(tomls.length, 18);
  for (const p of tomls) {
    const t = parseToml(files.get(p), p);
    if (p.includes('/codex/')) {
      assert.match(t.name, /^[a-z0-9_]+$/, p);
      assert.ok(t.description && t.developer_instructions.includes('read-only'), p);
    } else {
      assert.ok(t.description && t.prompt, p);
      assert.ok(t.prompt.includes('{{args}}'), `${p} passes the arguments`);
      assert.doesNotMatch(t.prompt, /\$ARGUMENTS|!\{|@\{/, `${p}: no shell or file injection syntax`);
    }
  }
});

test('every Markdown agent, skill and rule has frontmatter with the fields its host needs', () => {
  for (const p of paths.filter((x) => /\.(md|mdc)$/.test(x) && !/(^|\/)(AGENTS|GEMINI)(\.snippet)?\.md$/.test(x))) {
    const { fields, body } = frontmatter(files.get(p), p);
    assert.ok(fields.description, `${p}: description`);
    assert.ok(body.trim().length > 50, `${p}: body`);
    if (/SKILL\.md$/.test(p)) {
      const dir = p.split('/').at(-2);
      assert.equal(fields.name, dir, `${p}: name matches its folder`);
      assert.ok(JSON.parse(fields.description).length <= 1024, `${p}: description within 1024 characters`);
      assert.equal(fields['disable-model-invocation'], 'true', p);
    }
    if (p.startsWith('dist/cursor/agents/')) assert.equal(fields.readonly, 'true', p);
    if (p.startsWith('dist/copilot/agents/')) { assert.ok(p.endsWith('.agent.md')); assert.ok(fields.tools && !fields.tools.includes('edit'), p); assert.ok(body.length < 30000, `${p}: Copilot body cap`); }
    if (p.startsWith('dist/opencode/agents/')) { assert.equal(fields.mode, 'subagent'); assert.ok(files.get(p).includes('effect: deny')); }
    if (p.startsWith(`${GEMINI}/agents/`)) { assert.ok(fields.tools === '' && files.get(p).includes('  - read_file')); assert.ok(!files.get(p).includes('write_file')); }
    if (p.startsWith('dist/') && p.includes('/agents/')) assert.ok(body.includes(SN_TOKEN) && body.includes('library_read'), `${p}: names the skill folder and the MCP fallback`);
  }
});

test('Codex policy files keep the six commands user-invoked', () => {
  for (const c of COMMANDS) {
    for (const p of [`skills/${c}/agents/openai.yaml`, `dist/skills/${c}/agents/openai.yaml`]) {
      const y = files.get(p);
      assert.match(y, /^policy:\n {2}allow_implicit_invocation: false$/m, p);
      assert.match(y, /^interface:\n {2}display_name: "Second Nature: [a-z]+"$/m, p);
    }
  }
});

test('size budgets: AGENTS.md under 8 KB, the snippet 15 to 30 lines, GEMINI.md 1 to 2 KB', () => {
  assert.ok(Buffer.byteLength(files.get('AGENTS.md')) < 8192);
  const lines = files.get('dist/AGENTS.snippet.md').trimEnd().split('\n').length;
  assert.ok(lines >= 15 && lines <= 30, `snippet is ${lines} lines`);
  const g = Buffer.byteLength(files.get(`${GEMINI}/GEMINI.md`));
  assert.ok(g >= 1024 && g <= 2048, `GEMINI.md is ${g} bytes`);
});

test('install: a dry run writes nothing; --yes copies and fills in the skill path', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'sn-install-'));
  const log = console.log;
  try {
    console.log = () => {};
    const dry = install(['--target', 'all', '--project', '--dir', join(tmp, 'p')]);
    assert.equal(dry.write, false);
    assert.equal(existsSync(join(tmp, 'p')), false, 'dry run created nothing');
    install(['--target', 'all', '--user', '--home', join(tmp, 'h'), '--yes']);
    install(['--target', 'gemini', '--extension', join(tmp, 'ext'), '--yes']);
  } finally { console.log = log; }
  const walk = (d) => readdirSync(d).flatMap((e) => (statSync(join(d, e)).isDirectory() ? walk(join(d, e)) : [join(d, e)]));
  const userFiles = walk(join(tmp, 'h'));
  for (const f of userFiles.filter((x) => /[\\/](agents|commands)[\\/]/.test(x) && !/skills/.test(x))) {
    assert.ok(!readFileSync(f, 'utf8').includes(SN_TOKEN), `${f} still has ${SN_TOKEN}`);
  }
  for (const c of readdirSync(join(ROOT, 'dist', 'skills'))) assert.ok(existsSync(join(tmp, 'h', '.agents', 'skills', c, 'SKILL.md')), `the command ${c} is installed`);
  for (const f of ['.agents/skills/second-nature/SKILL.md', '.agents/skills/critique/SKILL.md', '.codex/agents/visual_critic.toml', '.gemini/agents/visual-critic.md',
    '.gemini/commands/second-nature/audit.toml', '.cursor/agents/visual-critic.md', '.copilot/agents/visual-critic.agent.md', '.config/opencode/agents/visual-critic.md']) {
    assert.ok(existsSync(join(tmp, 'h', f)), f);
  }
  for (const f of ['gemini-extension.json', 'GEMINI.md', 'mcp/server.mjs', 'skills/second-nature/SKILL.md', 'commands/second-nature/flow.toml', 'agents/flow-guide.md']) {
    assert.ok(existsSync(join(tmp, 'ext', f)), `extension: ${f}`);
  }
  assert.equal(existsSync(join(tmp, 'ext', 'skills', 'audit')), false, 'the extension carries commands as TOML, not as skills too');
  rmSync(tmp, { recursive: true, force: true });
});

console.log(`${passed} passed`);
