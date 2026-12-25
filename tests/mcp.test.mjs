// Run: node tests/mcp.test.mjs   — the MCP server over stdio: both protocol eras, every tool, path confinement
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { TOOLS } from '../mcp/server.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const SERVER = fileURLToPath(new URL('../mcp/server.mjs', import.meta.url));
const MODERN = { 'io.modelcontextprotocol/protocolVersion': '2026-07-28', 'io.modelcontextprotocol/clientInfo': { name: 'test', version: '1' }, 'io.modelcontextprotocol/clientCapabilities': {} };

let passed = 0;
const test = async (name, fn) => { await fn(); passed++; console.log(`  ok  ${name}`); };

/** A tiny client: one server process, requests matched to replies by id. */
function client() {
  const child = spawn(process.execPath, [SERVER], { cwd: ROOT, stdio: ['pipe', 'pipe', 'pipe'] });
  const waiting = new Map();
  const timers = new Map();
  const unsolicited = [];
  let buffer = '';
  let nextId = 1;
  child.stdout.setEncoding('utf8');
  child.stdout.on('data', (chunk) => {
    buffer += chunk;
    let nl;
    while ((nl = buffer.indexOf('\n')) >= 0) {
      const line = buffer.slice(0, nl);
      buffer = buffer.slice(nl + 1);
      const msg = JSON.parse(line); // every stdout line must be one JSON message
      if (waiting.has(msg.id)) { waiting.get(msg.id)(msg); waiting.delete(msg.id); } else unsolicited.push(msg);
    }
  });
  const raw = (text, id) => new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`no reply to ${text.slice(0, 80)}`)), /"name":"(film|next|try)"/.test(text) ? 90_000 : 20_000); // a film is watched in real time
    timers.set(id, timer);
    waiting.set(id, (m) => { clearTimeout(timer); resolve(m); });
    child.stdin.write(`${text}\n`);
  });
  const request = (method, params, id = nextId++) => raw(JSON.stringify({ jsonrpc: '2.0', id, method, ...(params !== undefined && { params }) }), id);
  const notify = (method, params) => child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', method, ...(params && { params }) })}\n`);
  const close = () => new Promise((resolve) => { child.on('exit', (code) => resolve(code)); child.stdin.end(); });
  return { request, notify, raw, close, unsolicited, get last() { return nextId - 1; }, forget(id) { clearTimeout(timers.get(id)); waiting.delete(id); } };
}

const text = (reply) => reply.result.content.map((c) => c.text).join('\n');
const call = (c, name, args = {}, params = {}) => c.request('tools/call', { name, arguments: args, ...params });

const c = client();

await test('legacy handshake: initialize echoes a supported version, initialized gets no reply, ping answers', async () => {
  const r = await c.request('initialize', { protocolVersion: '2025-11-25', capabilities: {}, clientInfo: { name: 'test', version: '1' } });
  assert.equal(r.result.protocolVersion, '2025-11-25');
  assert.equal(r.result.serverInfo.name, 'second-nature');
  for (const k of ['tools', 'prompts', 'resources']) assert.ok(r.result.capabilities[k], k);
  assert.match(r.result.instructions, /design/i);
  assert.equal(r.result.resultType, undefined, 'legacy results carry no resultType');
  c.notify('notifications/initialized');
  const ping = await c.request('ping');
  assert.deepEqual(ping.result, {});
  const older = await c.request('initialize', { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 't', version: '1' } });
  assert.equal(older.result.protocolVersion, '2025-03-26');
  const unknown = await c.request('initialize', { protocolVersion: '1999-01-01', capabilities: {}, clientInfo: { name: 't', version: '1' } });
  assert.equal(unknown.result.protocolVersion, '2025-11-25', 'offers its latest legacy version');
});

await test('modern era: server/discover, resultType on every result, unsupported version refused', async () => {
  const d = await c.request('server/discover', { _meta: MODERN });
  assert.equal(d.result.resultType, 'complete');
  assert.ok(d.result.supportedVersions.includes('2026-07-28') && d.result.supportedVersions.includes('2025-11-25'));
  assert.equal(d.result._meta['io.modelcontextprotocol/serverInfo'].name, 'second-nature');
  assert.ok(d.result.capabilities.tools && d.result.instructions);
  const list = await c.request('tools/list', { _meta: MODERN });
  assert.equal(list.result.resultType, 'complete');
  const bad = await c.request('tools/list', { _meta: { 'io.modelcontextprotocol/protocolVersion': '2099-01-01' } });
  assert.equal(bad.error.code, -32022);
  assert.ok(bad.error.data.supported.includes('2026-07-28'));
  const tool = await call(c, 'library_index', {}, { _meta: MODERN });
  assert.equal(tool.result.resultType, 'complete');
  assert.equal(tool.result.isError, false);
});

const EXPECTED = ['skill_instructions', 'library_index', 'library_read', 'library_search', 'palette', 'contrast', 'tokens', 'audit', 'improve', 'direction', 'effort', 'spring', 'mark', 'concept', 'widen', 'start', 'card', 'map', 'look', 'fix', 'next', 'try', 'states', 'chains', 'measure', 'rights', 'brand_check', 'host', 'sign', 'pdf_check', 'snippet', 'mail_check', 'icons', 'writing_system', 'gate', 'logo', 'motion', 'film', 'mesh', 'real', 'distinct', 'palettes', 'type', 'swatches', 'job', 'words', 'typecheck', 'page'];

await test('tools/list: the expected tools, in a fixed order, each with an object schema', async () => {
  const r = await c.request('tools/list', {});
  const names = r.result.tools.map((t) => t.name);
  assert.deepEqual(names, EXPECTED);
  for (const t of r.result.tools) {
    assert.match(t.name, /^[A-Za-z0-9_.-]{1,128}$/);
    assert.equal(t.inputSchema.type, 'object', t.name);
    assert.ok(t.description.length > 20, t.name);
  }
  const again = await c.request('tools/list', {});
  assert.deepEqual(again.result, r.result, 'deterministic');
});

const CALLS = [
  ['skill_instructions', {}, /second-nature|Second Nature/],
  ['library_index', {}, /\.md/],
  ['library_read', { path: 'color.md' }, /colou?r/i],
  ['library_search', { query: 'contrast', limit: 3 }, /:\d+: /],
  ['palette', { colour: '#D11F41' }, /--sn-/],
  ['contrast', { text: '#111111', background: '#ffffff' }, /WCAG 2 ratio/],
  ['tokens', { colour: '#D11F41', format: 'css' }, /light-dark\(/],
  ['audit', { paths: ['tests/fixtures/bad.css'] }, /\S/],
  ['improve', { paths: ['tests/fixtures/improve/poor.css'], diff: true, no_audit: true }, /^--- a\//m],
  ['direction', { action: 'list' }, /\S/],
  ['effort', { sequence: 'M P B' }, /\d/],
  ['spring', { preset: 'snappy' }, /stiffness|damping/i],
  ['mark', { action: 'grid', icon: true }, /<svg/],
  ['concept', { action: 'deal', medium: 'poster', subject: 'a tide mill', count: 2 }, /\S/],
  ['widen', { action: 'ask', what: 'headline', subject: 'a tide mill' }, /tide mill/],
  ['start', { request: 'a flex banner, 10 by 4 feet' }, /Large banner[\s\S]*3048 × 1219/],
  ['card', { card: 'poster', part: 'levels' }, /\S/],
  ['map', { need: 'colour' }, /Read, one at a time[\s\S]*color\.md[\s\S]*Laws that apply/],
  ['look', { design: 'tests/fixtures/plain.html' }, /first[\s\S]*holds/],
  ['fix', { action: 'for', input: 'nothing stands out', medium: 'poster' }, /rank/],
  ['next', { page: 'tests/fixtures/plain.html', quick: true }, /Works[\s\S]*Can be read/],
  ['try', { page: 'tests/fixtures/plain.html', quick: true }, /press/],
  ['states', { action: 'check', input: 'skills/second-nature/assets/flows/save.json' }, /holds together/],
  ['chains', { action: 'new', input: 'Field notes', tasks: 'log a visit' }, /contracts\/flows/],
  ['measure', { action: 'rate', values: ['16/20'] }, /80%/],
  ['rights', { path: 'tests/fixtures' }, /\S/],
  ['brand_check', { action: 'check', brand: 'skills/second-nature/templates/brand/brand.json' }, /\S/],
  ['host', { host: 'figma-plugin' }, /Figma/],
  ['sign', { action: 'plan', size: '6x2m', distance: '40m' }, /\d+ mm/],
  ['pdf_check', { file: 'tests/fixtures/one-page.pdf' }, /\S/],
  ['snippet', { action: 'find', input: 'one-time code' }, /code/],
  ['mail_check', { file: 'skills/second-nature/templates/email/ferry-in-doubt.html' }, /CLEAN/],
  ['icons', { action: 'match', input: 'Segoe UI', size: 16 }, /stroke-width/],
  ['writing_system', { language: 'tamil' }, /line height/],
  ['gate', { pages: ['tests/fixtures/plain.html'] }, /\S/],
  ['logo', { action: 'deal', input: 'bakery', name: 'Alder' }, /stretch/],
  ['motion', { action: 'deal', input: 'bakery', subject: 'a tide mill' }, /LEAD/],
  ['film', { page: 'tests/fixtures/plain.html' }, /MOVES|STOPPED/],
  ['mesh', { model: 'tests/fixtures/plane.gltf', for: 'small' }, /triangles/],
  ['real', { do: 'object', name: 'mug' }, /Mug, as it is[\s\S]*tips over when leaned more than 45\.4°/],
  ['distinct', { page: 'tests/fixtures/plain.html' }, /\d/],
  ['palettes', { action: 'find', input: 'harbour fog', count: 2 }, /#[0-9a-f]{6}/i],
  ['type', { action: 'pair', input: 'a tide mill' }, /\S/],
  ['swatches', { colours: ['ink=#1a2931', '#ecf3f5'], tool: 'procreate' }, /opens in procreate/],
  ['job', { action: 'status' }, /Its gate|every step of it is closed|steps closed/],
  ['words', { page: 'tests/fixtures/plain.html' }, /words on the page/],
  ['typecheck', { paths: ['tests/fixtures/plain.html'] }, /\S/],
  ['page', { format: 'a5' }, /mm/],
];

await test('every tool answers once without error', async () => {
  assert.deepEqual(CALLS.map((x) => x[0]), EXPECTED, 'the test calls every tool');
  for (const [name, args, pattern] of CALLS) {
    const r = await call(c, name, args);
    assert.ok(r.result, `${name}: ${JSON.stringify(r.error)}`);
    assert.equal(r.result.isError, false, `${name}: ${text(r).slice(0, 300)}`);
    assert.match(text(r), pattern, name);
  }
});

await test('script verdicts are results, not errors; bad arguments are reported', async () => {
  const weak = await call(c, 'contrast', { text: '#777777', background: '#ffffff' });
  assert.equal(weak.result.isError, false);
  assert.match(text(weak), /Exit status 1/);
  const strict = await call(c, 'audit', { paths: ['tests/fixtures/bad.css'], strict: true, json: true });
  assert.equal(strict.result.isError, false);
  const both = await call(c, 'effort', { sequence: 'M', hick: 3 });
  assert.equal(both.error.code, -32602);
  const missing = await call(c, 'palette', {});
  assert.equal(missing.error.code, -32602);
  const flagLike = await call(c, 'palette', { colour: '--help' });
  assert.equal(flagLike.error.code, -32602);
  const unknown = await call(c, 'no_such_tool', {});
  assert.equal(unknown.error.code, -32602);
  const badColour = await call(c, 'palette', { colour: 'not-a-colour' });
  assert.equal(badColour.result.isError, true);
});

await test('path traversal is refused everywhere', async () => {
  const attempts = [
    ['library_read', { path: '../SKILL.md' }],
    ['library_read', { path: '../../package.json' }],
    ['library_read', { path: 'references/../../../package.json' }],
    ['library_read', { path: '..\\..\\package.json' }],
    ['library_read', { path: '/etc/passwd' }],
    ['library_read', { path: 'C:\\Windows\\win.ini' }],
    ['library_read', { path: 'C:/Windows/win.ini' }],
    ['library_read', { path: '//server/share/x.md' }],
    ['library_read', { path: 'color.md\0.txt' }],
    ['audit', { paths: ['../'] }],
    ['gate', { pages: ['https://example.com/'] }],
    ['gate', { pages: ['file:///etc/hosts'] }],
    ['distinct', { page: '../x.html' }],
    ['look', { design: 'https://example.com/' }],
    ['look', { design: '../../x.png' }],
    ['rights', { path: '..' }],
    ['pdf_check', { file: 'C:/Windows/x.pdf' }],
    ['brand_check', { action: 'scan', brand: 'skills/second-nature/templates/brand/brand.json', paths: ['https://example.com/'] }],
    ['host', { panel: '../../x.html' }],
    ['sign', { action: 'check', size: '6x2m', distance: '40m', art: '../../x.svg' }],
    ['film', { page: 'https://example.com/' }],
    ['mesh', { model: '../../x.glb' }],
    ['audit', { paths: [ROOT] }],
    ['mark', { action: 'check', files: ['../../outside.svg'] }],
  ];
  for (const [name, args] of attempts) {
    const r = await call(c, name, args);
    assert.ok(r.result, `${name} ${JSON.stringify(args)} should be a tool error, got ${JSON.stringify(r.error)}`);
    assert.equal(r.result.isError, true, `${name} ${JSON.stringify(args)} was not refused`);
    assert.doesNotMatch(text(r), /"name": "second-nature"|\[fonts\]|root:/, 'no file content leaks');
  }
  for (const [name, args] of [['look', { design: 'tests/fixtures/plain.html', only: '--out' }], ['start', { request: '--dir' }], ['rights', { path: '--write' }]]) { const r = await call(c, name, args); assert.ok(r.error || r.result.isError, `${name}: an option cannot be smuggled in as a value`); }
  const res = await c.request('resources/read', { uri: 'sn://references/../../../package.json' });
  assert.ok(res.error, 'resource traversal refused');
  const fromRoot = await call(c, 'library_read', { path: 'SKILL.md' });
  assert.equal(fromRoot.result.isError, false, 'SKILL.md is readable');
  const nested = await call(c, 'library_read', { path: 'references/INDEX.md' });
  assert.equal(nested.result.isError, false, 'a references/ prefix is accepted');
});

await test('prompts: the seven commands, with the argument substituted and no placeholder left', async () => {
  const r = await c.request('prompts/list');
  assert.deepEqual(r.result.prompts.map((p) => p.name).sort(), ['audit', 'critique', 'direction', 'effort', 'flow', 'improve', 'palette']);
  for (const p of r.result.prompts) {
    const g = await c.request('prompts/get', { name: p.name, arguments: { input: 'TARGET-123' } });
    const body = g.result.messages[0].content.text;
    assert.equal(g.result.messages[0].role, 'user');
    assert.doesNotMatch(body, /\{\{(SN|DELEGATE|FALLBACK|CMD:[^}]*)\}\}|\$ARGUMENTS|\$\{CLAUDE_PLUGIN_ROOT\}/, p.name);
    assert.ok(body.includes('TARGET-123'), `${p.name} carries its argument`);
  }
  const bad = await c.request('prompts/get', { name: 'nope' });
  assert.equal(bad.error.code, -32602);
});

await test('the protocol of 2026-07-28: what may be kept and for how long, what is gone, and the new code for a resource that is not there', async () => {
  for (const [method, params] of [['server/discover', {}], ['tools/list', {}], ['prompts/list', {}], ['resources/list', {}], ['resources/templates/list', {}], ['resources/read', { uri: 'sn://skill/SKILL.md' }]]) {
    const now = await c.request(method, { ...params, _meta: MODERN }), then = await c.request(method === 'server/discover' ? 'tools/list' : method, params);
    assert.ok(Number.isInteger(now.result.ttlMs) && now.result.ttlMs > 0, `${method} says how long it may be kept`); assert.ok(['public', 'private'].includes(now.result.cacheScope), method);
    assert.equal(then.result.ttlMs, undefined, `${method}: an older client is not sent fields it does not know`);
  }
  for (const gone of ['ping', 'logging/setLevel']) { assert.equal((await c.request(gone, { _meta: MODERN })).error.code, -32601, gone); assert.deepEqual((await c.request(gone, {})).result, {}, `${gone} still answers an older client`); }
  assert.equal((await c.request('resources/read', { uri: 'sn://references/no-such.md', _meta: MODERN })).error.code, -32602);
  assert.equal((await c.request('resources/read', { uri: 'sn://references/no-such.md' })).error.code, -32002);
});

await test('every tool says whether it only reads and whether it reaches beyond this machine', async () => {
  const { tools } = (await c.request('tools/list')).result, by = Object.fromEntries(tools.map((t) => [t.name, t.annotations]));
  for (const t of tools) { assert.equal(typeof t.annotations?.readOnlyHint, 'boolean', t.name); assert.equal(typeof t.annotations.openWorldHint, 'boolean', t.name); }
  assert.deepEqual(tools.filter((t) => !t.annotations.readOnlyHint).map((t) => t.name).sort(), ['job', 'next', 'swatches'], 'three tools write into the project: versions, the record of a job, palette files; the rest only read');
  assert.deepEqual(by.next, { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false });
  assert.deepEqual(tools.filter((t) => t.annotations.openWorldHint).map((t) => t.name).sort(), ['distinct', 'film', 'gate', 'look', 'writing_system'], 'those that take an address');
  // the claim is held against the tools themselves: none hands a script a flag that writes
  for (const t of TOOLS) if (!t.writes && t.args) assert.doesNotMatch(t.args.toString(), /--(out|to|save|write|apply|yes|sheet|shots|mend|back)\b/, t.name);
});

await test('what was asked for as JSON also comes as data', async () => {
  const flow = { action: 'check', input: 'skills/second-nature/assets/flows/save.json' }, j = await call(c, 'states', { ...flow, json: true }), plain = await call(c, 'states', flow);
  assert.equal(typeof j.result.structuredContent, 'object'); assert.deepEqual(j.result.structuredContent, JSON.parse(j.result.content[0].text)); assert.equal(plain.result.structuredContent, undefined);
});

await test('a request that is cancelled stops its script and is not answered', async () => {
  const d = client(), began = Date.now(), slow = d.request('tools/call', { name: 'try', arguments: { page: 'demo/kit.html' } }); let answered = false; slow.then(() => { answered = true; });
  await new Promise((r) => { setTimeout(r, 400); }); d.notify('notifications/cancelled', { requestId: d.last, reason: 'the person went on' });
  const asked = d.last, after = await d.request('tools/list'); assert.ok(after.result.tools.length > 10, 'the server goes on answering');
  assert.equal(await d.close(), 0); d.forget(asked); assert.equal(answered, false); assert.ok(!d.unsolicited.some((m) => m.id === asked), 'no answer came for it'); assert.ok(Date.now() - began < 8000, `it stopped in ${Date.now() - began} ms`);
});

await test('resources: SKILL.md and the references, readable by uri', async () => {
  const r = await c.request('resources/list');
  const uris = r.result.resources.map((x) => x.uri);
  assert.ok(uris.includes('sn://skill/SKILL.md'));
  assert.ok(uris.includes('sn://references/INDEX.md'));
  assert.ok(uris.length > 10);
  const one = await c.request('resources/read', { uri: 'sn://references/INDEX.md' });
  assert.equal(one.result.contents[0].mimeType, 'text/markdown');
  assert.ok(one.result.contents[0].text.length > 100);
});

await test('protocol errors: unknown method, parse error, invalid request', async () => {
  const m = await c.request('no/such/method', {});
  assert.equal(m.error.code, -32601);
  const before = c.unsolicited.length;
  const parse = await c.raw('{not json', null).catch(() => null);
  const parseReply = parse ?? c.unsolicited[before];
  assert.equal(parseReply.error.code, -32700);
});

await test('exits cleanly when stdin closes', async () => {
  const code = await c.close();
  assert.equal(code, 0);
});

console.log(`${passed} passed`);
