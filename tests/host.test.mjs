// Run: node tests/host.test.mjs  host.mjs: the facts, the shells it writes, and what its checks see and leave alone
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { findBrowser } from '../skills/second-nature/scripts/browser.mjs';
import { decodePNG } from '../skills/second-nature/scripts/eye/raster.mjs';
import * as C from '../skills/second-nature/scripts/host/checks.mjs';
import { shell, icon, slug } from '../skills/second-nature/scripts/host/shell.mjs';
import { load, find, guess, card, views, seenIn, check, run } from '../skills/second-nature/scripts/host.mjs';

const skill = new URL('../skills/second-nature/', import.meta.url), template = (f) => readFileSync(new URL(`templates/host/${f}`, skill), 'utf8');
const { hosts, art } = load(), host = (id) => hosts.find((h) => h.id === id), drawn = hosts.filter((h) => h.template);
let passed = 0; const ok = (name) => { passed++; console.log(`  ok  ${name}`); };
const test = (name, fn) => { fn(); ok(name); }, ids = (list) => list.map((f) => f.id);

/* ── the facts ───────────────────────────────────────────────────────────── */

test('every host says its size, who sets the width, where that was read and when', () => {
  assert.equal(new Set(hosts.map((h) => h.id)).size, hosts.length);
  for (const h of hosts) {
    assert.ok(h.name && h.first && h.owns.length && h.gives.says && h.icons.length && h.unsure, h.id); assert.match(h.checked, /^\d{4}-\d\d-\d\d$/, h.id); assert.ok(['host', 'person', 'panel'].includes(h.width.who), h.id);
    assert.ok(h.source.length && h.source.every((u) => /^https:\/\//.test(u)), h.id); assert.ok(['documented', 'reported', 'convention', 'estimate'].includes(h.confidence), `${h.id} ${h.confidence}`);
    const { smallest: s, usual: u, largest: l } = h.size; if (s && l) for (const i of [0, 1]) assert.ok(s[i] <= u[i] && u[i] <= l[i], `${h.id}: sizes out of order`);
    if (h.template && h.kind !== 'blocks') assert.ok(h.themes.light, h.id);
  }
});

test('store art is shaped like the rows of formats.json, with what a machine can check', () => {
  const formats = JSON.parse(readFileSync(new URL('assets/formats.json', skill), 'utf8')).entries, like = ['id', 'name', 'group', 'medium', 'width', 'height', 'unit', 'aspect', 'bleed', 'safe', 'colour', 'file', 'notes', 'source', 'checked', 'status', 'aka'];
  for (const a of art) {
    for (const k of like) assert.ok(k in a, `${a.id} has no ${k}`); assert.match(a.id, /^[a-z0-9]+(-[a-z0-9]+)*$/); assert.ok(/^https:\/\//.test(a.source) || (a.status === 'convention' && a.source), `${a.id}: ${a.source}`); assert.ok(a.width > 0 && a.height > 0);
    const [x, y] = a.aspect.split(':').map(Number); assert.ok(Math.abs(x / y - a.width / a.height) < 0.01 * (a.width / a.height), `${a.id}: ${a.aspect}`);
    assert.equal(typeof a.noText, 'boolean', a.id); assert.ok(Array.isArray(a.format) && a.format.length, a.id); assert.ok(a.maxBytes === null || a.maxBytes > 1000, a.id); for (const h of a.hosts || []) assert.ok(host(h), `${a.id}: ${h}`);
  }
  assert.equal(new Set(art.map((a) => a.id)).size, art.length); assert.ok(!art.some((a) => formats.some((f) => f.id === a.id)), 'an id is taken in formats.json');
});

test('one host fits in 600 tokens', () => { for (const h of hosts) { const text = card(h, art); assert.ok(text.length < 2100, `${h.id}: ${text.length} letters`); assert.match(text, /source/); } });

test('a host is found by what people call it, and an unclear word is asked back', () => {
  for (const [said, id] of [['vscode', 'vscode-view'], ['VS Code', 'vscode-view'], ['figma', 'figma-plugin'], ['excel add-in', 'office-task-pane'], ['google sheets', 'google-sidebar'], ['slack', 'slack-modal'], ['chrome side', 'chrome-side-panel'], ['electron', 'windows-window'], ['tray', 'windows-tray']]) assert.equal(find(said, hosts).id, id, said);
  assert.throws(() => find('chrome', hosts), /chrome-popup, chrome-side-panel/); assert.throws(() => find('netscape', hosts), /host list/); assert.throws(() => find('', hosts), /No host/);
});

/* ── the shells ──────────────────────────────────────────────────────────── */

test('every map uses only names the host really gives, and sets every name the panel needs', () => {
  const needs = (css) => new Set([...css.matchAll(/var\(--([hw])-([\w-]+)(?=\))/g)].map((m) => `--${m[1]}-${m[2]}`)), sets = (css) => new Set([...css.matchAll(/(--[hw]-[\w-]+)\s*:/g)].map((m) => m[1]));
  for (const h of drawn.filter((x) => x.kind === 'panel')) {
    const css = shell(h, template).files, text = Object.entries(css).filter(([n]) => /host\.css$|\.html$/.test(n)).map(([, t]) => t).join('\n'), base = template('panel/panel.css'), have = new Set([...sets(text), ...sets(base)]);
    for (const n of needs(base)) assert.ok(have.has(n), `${h.id} does not set ${n}`);
    const given = new Set(Object.values(h.themes).flatMap((t) => Object.keys(t.vars || {}))); for (const m of text.matchAll(/var\((--(?:vscode|figma|uxp)-[\w-]+)/g)) assert.ok(given.has(m[1]), `${h.id}: the host gives no ${m[1]}`);
    for (const m of text.matchAll(/var\((--(?:vscode|figma|uxp)-[\w-]+)\s*\)/g)) assert.fail(`${h.id}: ${m[1]} has no fallback`);
  }
  for (const os of ['windows', 'macos', 'gnome']) { const have = sets(template(`window/maps/${os}.css`)); for (const n of needs(template('window/window.css'))) assert.ok(have.has(n), `${os} does not set ${n}`); }
});

const sizeOf = (files) => (n) => { const b = files[n]; return Buffer.isBuffer(b) && b.readUInt32BE(0) === 0x89504e47 ? [b.readUInt32BE(16), b.readUInt32BE(20)] : null; };
const textOnly = (files) => Object.fromEntries(Object.entries(files).filter(([, v]) => typeof v === 'string'));
test('each shell is recognised, complete, and loads nothing from elsewhere that its host forbids', () => {
  for (const h of drawn) {
    const { files, next, open } = shell(h, template), texts = textOnly(files); assert.equal(guess(texts), h.id); assert.ok(files[open], h.id); assert.ok(next.length, h.id);
    for (const [n, t] of Object.entries(texts)) { assert.ok(!/\{\{|maps\//.test(t), `${h.id} ${n}`); if (/\.json$/.test(n)) JSON.parse(t); }
    if (h.kind === 'blocks') assert.deepEqual(C.blocks(h, { 'modal.json': files['modal.json'], 'message.json': files['message.json'] }), []); else { assert.deepEqual(C.pack(h, files, sizeOf(files)), [], h.id); assert.deepEqual(C.code(h, texts), [], h.id); }
  }
});

test('a name with quotes and signs is written the way each file needs', () => {
  const name = 'Tide & "Slip" <1>\'s', at = (id, f) => shell(host(id), template, { name }).files[f];
  assert.equal(JSON.parse(at('vscode-view', 'package.json')).displayName, name); assert.equal(JSON.parse(at('vscode-view', 'package.json')).name, 'tide-slip-1-s'); assert.match(at('vscode-view', 'media/panel.html'), /Tide &amp; &quot;Slip&quot; &lt;1&gt;'s/); assert.doesNotThrow(() => new Function('figma', '__html__', at('figma-plugin', 'code.js')));
  assert.ok(!/Kestle/.test(at('chrome-popup', 'manifest.json'))); assert.equal(slug('Ferry Ünd Größe!'), 'ferry-und-gro-e'); assert.equal(slug('渡船'), 'panel');
});

test('icons are the size they say, with clear space where the store wants it', () => {
  for (const s of [16, 24, 32, 128]) { const i = decodePNG(icon(s)); assert.deepEqual([i.width, i.height], [s, s]); assert.equal(i.data[3], 255); }
  const store = decodePNG(icon(128, { clear: 16 })), alpha = (x, y) => store.data[(y * 128 + x) * 4 + 3]; assert.equal(alpha(15, 64), 0); assert.equal(alpha(16, 64), 255); assert.equal(alpha(111, 64), 255); assert.equal(alpha(112, 64), 0);
  const line = decodePNG(icon(32, { kind: 'line', ink: [255, 255, 255], clear: 4 })); for (let i = 0; i < line.data.length; i += 4) if (line.data[i + 3]) assert.ok(line.data[i] > 250 && line.data[i + 1] > 250 && line.data[i + 2] > 250, 'an outline icon is white only');
});

/* ── the checks, without a browser ───────────────────────────────────────── */

const facts = (more = {}) => ({ page: { w: 300, h: 600, over: 0, tall: 600, scrolls: 0 }, body: { w: 300, h: 600, words: 40 }, texts: [], controls: [], areas: [], wide: [], inner: [], covered: [], ground: [255, 255, 255], font: { family: 'Arial', size: 13 }, pictures: 0, ...more });
const button = (more) => ({ x: 10, y: 10, w: 100, h: 30, at: 'button', role: '', name: 'Save', inline: false, art: null, off: false, away: false, reach: true, field: false, main: false, ...more });
const line = (more) => ({ x: 10, y: 10, w: 100, h: 18, size: 13, weight: 400, ink: [0, 0, 0, 1], text: 'Next sailing', at: 'p', cut: null, away: false, family: 'Arial', off: false, ...more });
const paper = (w, h, [r, g, b]) => { const data = new Uint8ClampedArray(w * h * 4); for (let i = 0; i < data.length; i += 4) data.set([r, g, b, 255], i); return { width: w, height: h, data }; };
const box = (image, x, y, w, h, c) => { for (let v = y; v < y + h; v++) for (let u = x; u < x + w; u++) image.data.set([...c, 255], (v * image.width + u) * 4); return image; };
const see = (h, more, view = {}) => C.layout(host(h), { facts: facts(more), width: 300, height: 600, size: 'usual', ...view });

test('a sound panel says nothing', () => assert.deepEqual(see('vscode-view', { texts: [line()], controls: [button(), button({ y: 60 })] }), []));

test('small controls: 24 px, or room around; a link in a sentence is let off', () => {
  assert.deepEqual(ids(see('vscode-view', { controls: [button({ w: 18, h: 18 }), button({ x: 30, w: 18, h: 18 })] })), ['small']);
  assert.deepEqual(see('vscode-view', { controls: [button({ w: 20, h: 20 }), button({ x: 60, w: 20, h: 20 })] }), [], 'far enough apart');
  assert.deepEqual(ids(see('vscode-view', { controls: [button({ w: 14, h: 14 })] })), ['small'], 'nobody hits 14 px, however lonely');
  assert.deepEqual(see('vscode-view', { controls: [button({ w: 40, h: 14, inline: true, at: 'a' }), button({ y: 28 })] }), []);
});

test('the corner a host keeps is measured from the side it is on', () => {
  assert.deepEqual(ids(see('office-task-pane', { controls: [button({ x: 250, y: 4, w: 40 })] })), ['keep-free']); assert.deepEqual(see('office-task-pane', { controls: [button({ x: 200, y: 4, w: 60 })] }), []);
  assert.deepEqual(ids(see('macos-window', { controls: [button({ x: 40, y: 4, w: 30 })] })), ['keep-free']); assert.deepEqual(see('macos-window', { controls: [button({ x: 90, y: 4, w: 30 })] }), []);
});

test('text that is cut, text that ends in dots with its whole in a title, and text that cannot be reached', () => {
  const cut = { by: 'div', side: 'side', soft: false }; assert.equal(see('vscode-view', { texts: [line({ cut })] })[0].stop, true);
  assert.equal(see('vscode-view', { texts: [line({ cut: { ...cut, soft: true, titled: false } })] })[0].stop, false); assert.deepEqual(see('vscode-view', { texts: [line({ cut: { ...cut, soft: true, titled: true } })] }), []);
  assert.deepEqual(ids(see('vscode-view', { texts: [line({ cut: { by: 'the panel', side: 'under', soft: false } })] })), ['hidden']);
});

test('a popup taller than 600 is told so; one with a list that scrolls inside is not', () => {
  assert.deepEqual(ids(see('chrome-popup', { page: { w: 300, h: 600, over: 0, tall: 840, scrolls: 0 }, body: { w: 300, h: 840, words: 9 }, texts: [line()] })), ['height']);
  assert.deepEqual(see('chrome-popup', { page: { w: 300, h: 400, over: 0, tall: 400, scrolls: 300 }, body: { w: 300, h: 400, words: 9 }, texts: [line()] }), []);
});

test('contrast is read from the pixels, and forgiven where nothing can be seen', () => {
  const white = paper(300, 600, [255, 255, 255]), at = (t, more = {}) => C.colour(host('vscode-view'), { facts: facts({ texts: [t] }), image: white, bare: white, ...more });
  assert.match(at(line({ ink: [150, 150, 150, 1] }))[0].said, /too faint: "Next sailing" at 3 to 1/); assert.deepEqual(at(line({ ink: [90, 90, 90, 1] })), []); assert.deepEqual(at(line({ ink: [140, 140, 140, 1], size: 26 })), [], 'large text needs 3');
  assert.deepEqual(at(line({ ink: [250, 250, 250, 1], away: true })), []); assert.deepEqual(at(line({ ink: [250, 250, 250, 1], off: true })), []); assert.deepEqual(at(line({ ink: [250, 250, 250, 1], text: '...' })), []);
});

test('focus counts wherever it shows, and must be seen, not only drawn', () => {
  const rest = paper(200, 100, [255, 255, 255]), ring = (c) => { const i = paper(200, 100, [255, 255, 255]); for (const [x, y, w, h] of [[18, 18, 64, 2], [18, 50, 64, 2], [18, 18, 2, 34], [80, 18, 2, 34]]) box(i, x, y, w, h, c); return i; }, stop = (after) => [{ at: 'button', name: 'Save', x: 20, y: 20, w: 60, h: 30, before: rest, after }];
  assert.deepEqual(C.focus(stop(ring([0, 95, 184]))), []); assert.deepEqual(ids(C.focus(stop(rest))), ['focus']); assert.deepEqual(ids(C.focus(stop(ring([244, 244, 244])))), ['focus'], 'a ring nobody can see');
  assert.deepEqual(C.focus(stop(box(paper(200, 100, [255, 255, 255]), 0, 70, 200, 20, [200, 220, 255]))), [], 'a whole row lit for one button');
});

test('what stays the same when the host turns dark', () => {
  const h = host('vscode-view'), view = (c, areas = []) => ({ image: paper(100, 100, c), facts: facts({ areas }) });
  assert.match(C.themes(h, view([255, 255, 255]), view([255, 255, 255]))[0].said, /100% of the panel/); assert.deepEqual(C.themes(h, view([255, 255, 255]), view([24, 24, 24])), []);
  const card = { at: 'div.card', bg: [255, 244, 214], share: 0.3, press: false }; assert.equal(C.themes(h, view([255, 255, 255], [card]), view([24, 24, 24], [card]))[0].stop, true); assert.deepEqual(C.themes(h, view([255, 255, 255], [card]), view([24, 24, 24], [card]), { given: [[[255, 244, 214]], []] }), [], 'a colour the host gave is the host\'s business');
});

test('code from elsewhere, and what a content policy will not run', () => {
  const at = (id, files) => C.code(host(id), files), page = (inside) => ({ 'panel.html': `<html><body>\n${inside}</body></html>` });
  assert.deepEqual(ids(at('chrome-popup', page('<script src="https://cdn.example.com/a.js"></script>'))), ['remote']); assert.equal(at('chrome-popup', page('<script src="https://cdn.example.com/a.js"></script>'))[0].where, 'panel.html:2');
  assert.deepEqual(at('office-task-pane', page('<script src="https://appsforoffice.microsoft.com/lib/1/hosted/office.js"></script>')), []); assert.deepEqual(ids(at('office-task-pane', page('<script src="https://appsforoffice.microsoft.com.example.org/office.js"></script>'))), ['remote'], 'a name that only begins like the right one');
  assert.deepEqual(ids(at('chrome-popup', page('<script>go()</script><a href="#" onclick="go()">x</a>'))), ['blocked', 'blocked']); assert.deepEqual(at('figma-plugin', page('<script>go()</script>')), []); assert.deepEqual(at('chrome-popup', page('<script type="application/json">{}</script>')), []);
  assert.deepEqual(at('chrome-popup', page('<!-- <script src="https://cdn.example.com/a.js"></script> --><a href="https://example.com">site</a>')), [], 'a comment and a plain link load nothing');
  assert.deepEqual(ids(at('vscode-view', { 'a.css': '@font-face{font-family:x;src:url(https://fonts.example.com/x.woff2)}', 'b.js': 'const f = new Function("return 1")' })), ['remote', 'blocked']); assert.deepEqual(at('vscode-view', { 'b.js': '// eval("no")\nmy.evaluate(1); retrieval(2)' }), []);
});

test('manifests and icons', () => {
  const { files } = shell(host('chrome-side-panel'), template), at = (change, h = 'chrome-side-panel', from = files) => { const f = { ...from }; change(f); return C.pack(host(h), f, sizeOf(f)); }, edit = (f, n, fn) => { const m = JSON.parse(f[n]); fn(m); f[n] = JSON.stringify(m); };
  assert.match(at((f) => { delete f['icons/48.png']; })[0].said, /named and is not there/); assert.match(at((f) => { f['icons/128.png'] = icon(96); })[0].said, /96 x 96 px and is named as 128/); assert.match(at((f) => edit(f, 'manifest.json', (m) => { delete m.icons['32']; }))[0].said, /No 32 px/);
  assert.match(at((f) => edit(f, 'manifest.json', (m) => { m.permissions = []; }))[0].said, /sidePanel/); assert.match(at((f) => { f['manifest.json'] = '{'; })[0].said, /not valid JSON/);
  const vs = shell(host('vscode-view'), template).files; assert.match(at((f) => edit(f, 'package.json', (m) => { m.icon = 'media/icon.svg'; }), 'vscode-view', vs)[0].said, /refuses an SVG/); const fig = shell(host('figma-plugin'), template).files; assert.match(at((f) => { f['code.js'] = 'figma.showUI(__html__)'; }, 'figma-plugin', fig)[0].said, /themeColors/);
});

test('Slack limits are counted in letters, not bytes', () => {
  const h = host('slack-modal'), modal = (more) => ({ 'm.json': JSON.stringify({ type: 'modal', title: { type: 'plain_text', text: 'Sailings' }, blocks: [], ...more }) });
  assert.deepEqual(C.blocks(h, modal({ title: { text: '\u{10348}'.repeat(24) } })), []); assert.match(C.blocks(h, modal({ title: { text: 'Which crossing are you taking' } }))[0].said, /29 characters; the limit is 24/); assert.match(C.blocks(h, modal({ blocks: [{ type: 'input' }] }))[0].said, /no submit/);
  assert.match(C.blocks(h, modal({ blocks: Array.from({ length: 101 }, () => ({ type: 'divider' })) }))[0].said, /101 blocks/); assert.match(C.blocks(h, { 'x.json': '{"blocks":[]}' })[0].said, /no text beside/);
});

test('the same fault in nine views is one line, and the worst comes first', () => {
  const at = (theme, w) => ({ id: 'cut', stop: true, where: 'p', said: 'cut', fix: '', view: { theme, w, h: 600 } }), got = C.gather([{ id: 'tiny', stop: false, where: 'p', said: 'x' }, at('light', 300), at('dark', 170), at('contrast', 300), { id: 'remote', stop: true, where: 'a:1', said: 'r' }]);
  assert.deepEqual(ids(got), ['remote', 'cut', 'tiny']); assert.equal(seenIn(got[1].views), 'every theme at 170, 300'); assert.equal(seenIn([{ theme: 'dark', w: 300, state: 'empty' }]), 'dark at 300, state empty');
});

test('sizes: the smallest, usual and largest, or the panel\'s own', () => {
  assert.deepEqual(views(host('vscode-view')).map((v) => v.w), [170, 300, 640]); assert.deepEqual(views(host('figma-plugin'), { files: { 'code.ts': 'figma.showUI(__html__, { height: 500, width: 360, themeColors: true })' } }), [{ name: 'its own', w: 360, h: 500 }]); assert.deepEqual(views(host('figma-plugin'), { files: { 'code.js': 'figma.showUI(__html__)' } })[0], { name: 'its own', w: 300, h: 200 });
  assert.deepEqual(views(host('chrome-popup'), { own: [340, 900] }).map((v) => [v.w, v.h]), [[340, 600], [340, 400]]);
});

/* ── the command, and a real browser when there is one ───────────────────── */

const folder = mkdtempSync(join(tmpdir(), 'sn host test ')), say = []; const cli = async (...argv) => { say.length = 0; try { return await run(argv, (t) => say.push(t)); } catch (e) { say.push(e.message); return e.code === 'EUSAGE' ? 2 : 3; } };
try {
  const to = join(folder, 'my panel');
  assert.equal(await cli(), 2); assert.match(say[0], /host start/); assert.equal(await cli('list'), 0); assert.equal(await cli('figma', '--json'), 0); assert.equal(JSON.parse(say[0]).id, 'figma-plugin'); assert.equal(await cli('check'), 2); assert.equal(await cli('list', '--colour'), 2);
  assert.equal(await cli('start', 'chrome', to), 2, 'Chrome has two'); assert.equal(await cli('start', 'chrome-side-panel', to), 0); writeFileSync(join(to, 'panel.css'), 'mine'); assert.equal(await cli('start', 'chrome-side-panel', to), 2); assert.match(say[0], /10 of these files are already in/); assert.equal(readFileSync(join(to, 'panel.css'), 'utf8'), 'mine', 'nothing was touched');
  assert.equal(await cli('start', 'chrome-side-panel', to, '--force'), 0); assert.notEqual(readFileSync(join(to, 'panel.css'), 'utf8'), 'mine'); assert.equal(await cli('start', 'windows-tray', to), 2); assert.equal(await cli('check', join(folder, 'nowhere')), 2);
  const slack = join(folder, 'slack'); await cli('start', 'slack', slack); assert.equal(await cli('check', slack), 0, say.join('\n')); writeFileSync(join(slack, 'modal.json'), readFileSync(join(slack, 'modal.json'), 'utf8').replace('Where are you going?', 'Where would you like to go today?')); assert.equal(await cli('check', slack), 1);
  ok('the command answers, refuses to overwrite, and says what to do next');

  if (!findBrowser()) console.log('  --  no browser here: the panels were not opened');
  else {
    const quiet = await check(to, { states: ['empty', 'denied'] }); assert.deepEqual(quiet.found, []); assert.equal(quiet.host, 'chrome-side-panel'); assert.equal(quiet.views, 13); ok('the shell itself is quiet in three themes, three widths and two more states');

    const form = join(folder, 'form.html'); writeFileSync(form, `<!doctype html><html lang="en"><meta charset="utf-8"><title>Tide alarms</title><style>
      body{margin:0;padding:12px 16px;font:var(--vscode-font-size) var(--vscode-font-family);color:var(--vscode-foreground);background:var(--vscode-sideBar-background)}label{display:block;margin:10px 0 4px}
      input[type=text]{width:100%;box-sizing:border-box;padding:5px 7px;font:inherit;color:var(--vscode-input-foreground);background:var(--vscode-input-background);border:1px solid var(--vscode-input-border)}::placeholder{color:var(--vscode-input-placeholderForeground);opacity:1}
      a{color:var(--vscode-textLink-foreground)}.row{display:flex;align-items:center;gap:8px;min-height:26px}.path{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}button{width:100%;margin-top:14px;padding:6px;font:inherit;color:var(--vscode-button-foreground);background:var(--vscode-button-background);border:1px solid var(--vscode-button-border,transparent)}:focus-visible{outline:1px solid var(--vscode-focusBorder);outline-offset:2px}</style>
      <label for="n">Gauge</label><input id="n" type="text" placeholder="orrin-quay"><label class="row"><input type="checkbox" checked> Warn under 1.4 m</label><label class="row"><input type="checkbox"> Warn over 38 knots</label><p class="path" title="/harbour/boards/orrin-quay/tide.json">/harbour/boards/orrin-quay/tide.json</p><p>Heights come from <a href="#a">the harbour board</a> and are kept for a day.</p><button>Save</button></html>`);
    assert.deepEqual((await check(form, { host: 'vscode' })).found, []); ok('a plain form somebody else wrote is quiet too');

    const bad = join(folder, 'bad'); mkdirSync(join(bad, 'media'), { recursive: true }); const vs = shell(host('vscode-view'), template).files; for (const [n, t] of Object.entries(vs)) if (n !== 'icon.png') writeFileSync(join(bad, n), t);
    writeFileSync(join(bad, 'media/panel.html'), `<!doctype html><html lang="en"><meta charset="utf-8"><title>x</title><link rel="stylesheet" href="https://fonts.example.com/css?family=X"><style>
      body{margin:0;background:#fff;color:#222;font:13px Georgia}*{outline:none!important}.wide{width:760px}.cut{height:9px;overflow:hidden;font-size:22px}.dim{color:#b5b5b5}.tiny{font-size:8px}.dot{width:14px;height:14px;padding:0}.bar{position:fixed;left:0;right:0;bottom:0;height:60px;background:#eee}</style>
      <div class="wide">A table that is far too wide</div><h2 class="cut">Heading</h2><p class="dim">Read at 12:52</p><p class="tiny">Small print</p><button class="dot"></button><button onclick="go()">Save</button><div style="height:1200px"></div><p>The last line of the panel</p><div class="bar">Bar</div><script>window.x=1</script></html>`);
    assert.equal(await cli('check', bad, '--json'), 1); const r = JSON.parse(say[0]), found = new Set(ids(r.found)); for (const id of ['remote', 'blocked', 'sideways', 'cut', 'covered', 'contrast', 'ignores-host', 'focus', 'small', 'names', 'icons', 'own-font', 'tiny']) assert.ok(found.has(id), `${id} was missed`); assert.equal(r.host, 'vscode-view');
    const stops = r.found.map((f) => f.stop); assert.deepEqual(stops, [...stops].sort((a, b) => b - a), 'what must be fixed comes first'); assert.ok(ids(r.found).indexOf('remote') < ids(r.found).indexOf('small')); ok('thirteen kinds of fault planted in one panel, all of them named');

    const png = join(folder, 'look.png'); assert.equal(await cli('sheet', form, '--host', 'vscode', '--out', png), 0); assert.match(say[0], /9 views of form\.html/); const pic = decodePNG(readFileSync(png)); assert.ok(pic.width > 1100 && pic.height > 1000); assert.equal(await cli('sheet', form, '--host', 'vscode', '--out', png), 2); ok('one picture holds nine views, and is not written over');
  }
} finally { rmSync(folder, { recursive: true, force: true }); }
console.log(`${passed} passed`);
