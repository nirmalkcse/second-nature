// Run: node tests/snippet.test.mjs        the snippets and their tool: reading, finding, dressing, writing, and the proof in a browser
//      node tests/snippet.test.mjs 1/2    only half of the browser work, for a slow machine (then 2/2)
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as S from '../skills/second-nature/scripts/snippet.mjs';
import { findBrowser } from '../skills/second-nature/scripts/browser.mjs';

const skill = fileURLToPath(new URL('../skills/second-nature/', import.meta.url)), tool = join(skill, 'scripts', 'snippet.mjs'), all = S.load(), ids = [...all.keys()];
const cli = (...args) => spawnSync(process.execPath, [tool, ...args], { encoding: 'utf8', windowsHide: true });
let passed = 0;
const test = async (name, fn) => { await fn(); passed++; console.log(`  ok  ${name}`); };
const first = (wish) => S.find(wish).fits[0]?.id;

/** A small sound snippet to break in one place at a time. */
const SOUND = `<!doctype html>
<!--
  snippet: bell
  name: Bell
  group: web
  words: bell, ring, doorbell, chime
  for: A button that rings, and
    says so.
  needs: Nothing.
  states: still · rung
  change: The word.
  wrong: One.
  wrong: Two.
  proof: tab ; is at('button') ; press Enter ; is text('output') === 'Rung'
-->
<html lang="en" dir="ltr">
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Bell</title>
  <style>
    /* @vars */
    :where(:root) {
      --s-ink: var(--sn-label, light-dark(#111111, #eeeeee)); /* text */
      --s-paper: light-dark(#ffffff, #111111); /* page */
    }

    /* @own */
    .s-bell { color: var(--s-ink); background: var(--s-paper); font: inherit; border: 1px solid var(--s-ink); }
    .s-bell:focus-visible { outline: 2px solid var(--s-ink); }

    /* @page: only here */
    :root { color-scheme: light dark; }
    body { color: var(--s-ink); background: var(--s-paper); font-family: var(--sn-font, system-ui); }
  </style>
</head>
<body>
  <h1>Bell</h1>
  <!-- @html -->
  <button class="s-bell" type="button">Ring</button> <output></output>
  <!-- @end -->
  <script type="module">
    document.querySelector('.s-bell').addEventListener('click', () => { document.querySelector('output').textContent = 'Rung'; });

    /* @page: only here */
    document.title = 'Bell here';
  </script>
</body>
</html>
`;
const says = (source) => S.faults(S.read(source)).map((f) => `${f.at}: ${f.says}`).join('\n');
const broken = (from, to) => { assert.ok(SOUND.includes(from), from); return says(SOUND.replace(from, to)); };

/* ── Reading ─────────────────────────────────────────────────────────────── */

await test('a page is read into its card and its parts, and what belongs only to the page stays behind', () => {
  const p = S.read(SOUND);
  assert.equal(p.id, 'bell'); assert.equal(p.for, 'A button that rings, and says so.', 'a longer line goes on in the next one'); assert.deepEqual(p.states, ['still', 'rung']); assert.equal(p.wrong.length, 2);
  assert.equal(p.html, '<button class="s-bell" type="button">Ring</button> <output></output>');
  assert.ok(p.css.vars.startsWith(':where(:root)')); assert.ok(p.css.own.startsWith('.s-bell')); assert.ok(!p.css.own.includes('body')); assert.ok(p.js.includes('Rung') && !p.js.includes('Bell here'));
  assert.equal(S.read(SOUND.replace(/\n/g, '\r\n')).js, p.js, 'line ends of another system make no difference');
  assert.equal(S.read('<p>nothing here</p>').id, null);
});

await test('there are 26 or more, every group has one, and the name of the file is the name of the snippet', () => {
  assert.ok(ids.length >= 26); for (const g of Object.keys(S.GROUPS)) assert.ok([...all.values()].some((p) => p.group.includes(g)), g);
  for (const p of all.values()) assert.ok(p.file.endsWith(`${p.id}.html`), p.id);
  for (const id of ['code', 'header', 'cookies', 'steps', 'undo', 'dialog', 'table', 'theme', 'receipt', 'commands']) assert.ok(all.has(id), id);
});

await test('every snippet is sound as text: card, variables, directions, words, nothing loaded', () => {
  for (const p of all.values()) assert.deepEqual(S.faults(p), [], p.id);
  assert.deepEqual(S.clash(), [], 'the same variable or shared rule means the same in all of them');
});

await test('every place a card points at is there', () => {
  for (const p of all.values()) for (const line of [...p.see, p.instead || '', p.for]) for (const [path] of line.matchAll(/(?:references|assets|templates)\/[\w./-]*[\w/]/g)) assert.ok(existsSync(join(skill, path)), `${p.id}: ${path}`);
  for (const p of all.values()) for (const [, id] of `${p.instead || ''} ${p.see.join(' ')} ${p.change.join(' ')}`.matchAll(/sn snippet ([a-z-]+)/g)) assert.ok(all.has(id), `${p.id}: ${id}`);
  for (const [, file, use] of S.ELSEWHERE) {
    assert.ok(existsSync(join(skill, file)), file); if (!/\.(js|css)$/.test(file)) continue;
    const code = [file, ...use.match(/assets\/\w+\.js/g) || []].map((f) => readFileSync(join(skill, f), 'utf8')).join('\n'); for (const [name] of use.matchAll(/\b[a-z]+[A-Z]\w+\b/g)) assert.ok(code.includes(name), `${file}: ${name}`);
  }
});

/* ── What the reading catches ───────────────────────────────────────────── */

await test('a sound page has nothing to say, and each planted fault is found by name', () => {
  assert.equal(says(SOUND), '');
  assert.match(broken('border: 1px solid var(--s-ink)', 'border: 1px solid tomato'), /writes a colour: border/);
  assert.match(broken('border: 1px solid var(--s-ink)', 'border: 1px solid #abc'), /writes a colour/);
  assert.match(broken('font: inherit', 'font-family: Inter'), /writes a font/);
  assert.match(broken('font: inherit', 'font-size: 15px'), /writes a text size/);
  assert.match(broken('font: inherit', 'border-radius: 8px'), /writes a corner/);
  assert.match(broken('font: inherit', 'padding: 1rem'), /writes a distance/);
  assert.match(broken('font: inherit', 'margin-left: 0'), /does not turn round/);
  assert.match(broken('font: inherit', 'text-align: left'), /does not turn round/);
  assert.match(broken('font: inherit', 'gap: var(--s-gap)'), /--s-gap is used but not declared/);
  assert.match(broken('<h1>Bell</h1>', '<h1>Bell</h1><img src="https://example.com/a.png" alt="">'), /loads https/);
  assert.match(broken('<title>', '<link rel="stylesheet" href="a.css"><title>'), /loads a\.css/);
  assert.equal(broken('<title>', '<link rel="alternate" hreflang="de" href="?lang=de"><title>'), '', 'a pointer to another language loads nothing');
  assert.match(broken('  wrong: Two.\n', ''), /exactly two/);
  assert.match(broken('tab ; is at(\'button\') ; press Enter', 'focus button'), /presses no key/);
  assert.match(broken('press Enter', 'smash Enter'), /"smash Enter" is not a step/);
  assert.match(broken('says so.', 'is stunning.'), /says nothing/);
  assert.match(broken('says so.', 'says so \u2014 twice.'), /em dash/);
  assert.match(broken('<h1>Bell</h1>', '<h1>Bell</h1><h1>Again</h1>'), /one h1/);
  assert.match(broken('width=device-width, ', ''), /viewport/);
  assert.equal(broken('border: 1px solid var(--s-ink)', 'white-space: nowrap; border: 1px solid transparent'), '', 'a word with a colour in it is not a colour');
});

await test('two snippets that give one variable two meanings are told apart', () => {
  const a = S.read(SOUND), b = S.read(SOUND.replace('snippet: bell', 'snippet: gong').replace('#ffffff', '#fffffe'));
  assert.deepEqual(S.clash(new Map([['bell', a], ['gong', b]])).map((x) => x.says), ['--s-paper differs from the one in bell']);
});

await test('the steps of a proof are read, and a wrong one says what there is', () => {
  assert.deepEqual(S.steps("tab ; press End 2 ; is $('a;b') === 1"), [{ verb: 'tab', rest: '' }, { verb: 'press', rest: 'End 2' }, { verb: 'is', rest: "$('a;b') === 1" }]);
  assert.throws(() => S.steps('type'), /needs something after it/); assert.throws(() => S.steps('jump 3'), /is not a step\. Steps: focus/);
});

/* ── Finding ─────────────────────────────────────────────────────────────── */

await test('people find it in their own words, misspelt endings and all', () => {
  const wishes = { 'a CSS snippet for a sticky header': 'header', 'six digit code from an sms': 'code', 'type an OTP': 'code', 'login form with a passkey': 'sign-in', signup: 'sign-in', 'cookie banner': 'cookies', 'multi-step checkout': 'steps', 'undo after deleting': 'undo', 'a modal': 'dialog', 'Side Drawer': 'dialog', 'three dots menu': 'menu', 'tabs on mobile': 'tabs', 'responsive tables': 'table', 'infinite scroll': 'load-more', 'dark mode toggle': 'theme', 'language switcher': 'language', 'skip link': 'frame', 'empty state': 'list-states', 'before and after pictures': 'compare', 'pricing table': 'prices', 'print a receipt on a thermal printer': 'receipt', footnotes: 'notes', 'video with captions': 'video', 'cmd+k': 'commands', 'bottom navigation': 'bottom-bar', 'verification email': 'mail-code', 'credit card number': 'payment', 'drag and drop files': 'upload', 'postal address': 'address', 'filters in the url': 'filters', 'search with suggestions': 'search' };
  for (const [wish, id] of Object.entries(wishes)) assert.equal(first(wish), id, wish);
  assert.match(S.find('sticky header').fits[0].why, /sticky header/);
});

await test('it admits when nothing fits, and sends people to what the library already has', () => {
  for (const wish of ['invoice tax calculator', 'kanban board', 'weather radar', 'xyzzy', 'the and of']) assert.deepEqual(S.find(wish).fits, [], wish);
  for (const [wish, file] of [['drag to reorder a list', 'assets/fidget.js'], ['date picker', 'assets/calendar.js'], ['faq section', 'assets/kit.css'], ['newsletter', 'templates/email/newsletter.html']]) { const r = S.find(wish); assert.deepEqual(r.fits, [], wish); assert.equal(r.elsewhere[0].file, file, wish); }
  assert.deepEqual(S.find('sign in', { group: 'print' }).fits, [], 'a group keeps the others out');
  assert.throws(() => S.snippet('heeder'), (e) => e.code === 'EUSAGE');
});

/* ── Dressing and handing over ───────────────────────────────────────────── */

await test('it can be dressed on the way out, and only with a variable it has', () => {
  const vars = all.get('undo').css.vars, out = S.dress(vars, { act: 'var(--brand)', '--s-corner': '0' });
  assert.match(out, /--s-act: var\(--brand\);/); assert.match(out, /--s-corner: 0;/); assert.equal(out.split('\n').length, vars.split('\n').length);
  assert.throws(() => S.dress(vars, { shoe: 'red' }), /no variable called --s-shoe\. It has: ink/); assert.throws(() => S.dress(vars, { act: 'red; } body { display: none' }), /is not a value/);
});

await test('only what is pasted is handed over: no page around it, no film, no words of the tool', () => {
  for (const p of all.values()) {
    const code = S.parts(p).map((x) => x.code).join('\n'); assert.ok(code.length > 200, p.id); assert.doesNotMatch(code, /@page:|<!-- @|^\s*proof:/m, p.id); if (!p.group.includes('mail')) assert.doesNotMatch(code, /<!doctype|<body/i, p.id); assert.ok(!/data:video/.test(code), p.id);
    const t = S.text(p); assert.ok(t.startsWith(`${p.name}  (${p.id})`)); assert.match(t, /^Mistakes 1\. /m); assert.match(t, /^ {9}2\. /m); assert.match(t, /--- (HTML|HEAD)/);
  }
  assert.match(S.parts(all.get('video')).find((x) => x.part === 'html').code, /src="your-file\.webm"/);
  assert.match(S.parts(all.get('theme'))[0].title, /^HEAD/, 'what goes first is said first');
});

await test('a letter leaves with its values written in, light and dark', () => {
  const m = S.mail(all.get('mail-code'), { act: '#0a5c44', 'on-act': 'light-dark(#fff, #000)' });
  assert.doesNotMatch(m, /var\(|light-dark\(|calc\(|\drem|<script/); assert.match(m, /background-color:#0a5c44/); assert.match(m, /^<!doctype html>/);
  const [light, dark] = [m.replace(/@media[\s\S]*?\n {4}\}/, ''), /@media[\s\S]*?\n {4}\}/.exec(m)[0]]; assert.match(light, /color:#fff/); assert.match(dark, /color: #000 !important/);
  assert.match(S.parts(all.get('mail-code')).find((x) => x.part === 'text').code, /482 913/);
});

await test('it writes files, and never over one that is there', () => {
  const dir = mkdtempSync(join(tmpdir(), 'sn snippet ')), to = join(dir, 'new folder');
  try {
    const files = S.write(all.get('undo'), to); assert.deepEqual(readdirSync(to).sort(), ['undo.css', 'undo.html', 'undo.js']); assert.equal(files.length, 3); assert.match(readFileSync(join(to, 'undo.css'), 'utf8'), /--s-ink[\s\S]*\.s-button[\s\S]*\.s-undo/);
    rmSync(join(to, 'undo.html')); writeFileSync(join(to, 'undo.js'), 'mine');
    assert.throws(() => S.write(all.get('undo'), to), /Nothing was written/); assert.equal(readFileSync(join(to, 'undo.js'), 'utf8'), 'mine'); assert.ok(!existsSync(join(to, 'undo.html')), 'not even the ones that were free');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

await test('the command line answers, and its exits mean what they say', () => {
  const none = cli(); assert.equal(none.status, 2); assert.match(none.stdout, /node snippet\.mjs find/); assert.equal(cli('--help').status, 0);
  assert.equal(JSON.parse(cli('list', '--json').stdout).length, ids.length); assert.match(cli('list', '--group', 'mail').stdout, /mail-code[\s\S]*\n1 snippet/);
  assert.equal(cli('find', 'kanban', 'board').status, 1); assert.equal(JSON.parse(cli('find', 'sticky header', '--json').stdout).fits[0].id, 'header');
  assert.match(cli('undo', '--part', 'js').stdout, /^const /); assert.equal(cli('frame', '--part', 'js').status, 2); assert.match(cli('undo', '--set', 'shade=0 1px rgb(0, 0, 0),corner=0', '--part', 'css').stdout, /--s-shade: 0 1px rgb\(0, 0, 0\);[\s\S]*--s-corner: 0;/);
  for (const bad of [['nothing-like-it'], ['undo', '--sett', 'a=b'], ['undo', '--set', 'a'], ['list', '--group', 'shoes'], ['undo', '--part', 'php'], ['find']]) { const r = cli(...bad); assert.equal(r.status, 2, bad.join(' ')); assert.equal(r.stderr.trim().split('\n').length, 1, 'one plain line'); }
});

await test('the audit of this library finds nothing in them', () => {
  const r = spawnSync(process.execPath, [join(skill, 'scripts', 'audit.mjs'), S.OWN, '--json'], { encoding: 'utf8', windowsHide: true }), out = JSON.parse(r.stdout), list = out.findings || out.issues || out; assert.equal(r.status, 0); assert.equal(Array.isArray(list) ? list.length : Object.keys(list).length, 0, r.stdout.slice(0, 400));
});

/* ── The proof ───────────────────────────────────────────────────────────── */

if (!findBrowser()) console.log('  --  no browser here: the proof was skipped');
else {
  await test('the proof can tell: a page with nine faults is caught at each of them', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'sn-snippet-bad-'));
    try {
      const bad = SOUND.replace('</output>', `</output><button type="button"><i></i></button><p style="inline-size:900px">wide</p><p id="faint">faint words</p><div style="block-size:1.2rem;overflow:hidden">Words that need two lines at the least and are given only one line of room</div><div id="run">.</div>`)
        .replace("document.title = 'Bell here';", "").replace('/* @page: only here */\n    :root', '/* @page: only here */\n    #faint { color: color-mix(in srgb, var(--s-ink) 25%, var(--s-paper)); } #run { inline-size: 9px; animation: r 1s infinite linear; } @keyframes r { to { transform: translateX(9px); } } .s-bell { outline: none !important; }\n    :root')
        .replace("= 'Rung'; });", "= 'Rang'; });\n    console.error('oh no'); fetch('/gone').catch(() => {}); document.querySelector('h1').style.color = 'rgb(200, 0, 0)';");
      writeFileSync(join(dir, 'bell.html'), bad); const [r] = await S.check(['bell'], { all: S.load(dir), sizes: S.SIZES.slice(0, 1) }), at = new Set(r.faults.map((f) => f.at));
      for (const k of ['names', 'sideways', 'contrast', 'cut', 'motion', 'focus', 'errors', 'network', 'clothes', 'keys']) assert.ok(at.has(k), `${k} was not caught: ${[...at]}`);
      writeFileSync(join(dir, 'bell.html'), SOUND.replace('inherit; border', 'inherit; min-block-size: 2rem; border')); const [ok] = await S.check(['bell'], { all: S.load(dir) }); assert.deepEqual(ok.faults, [], 'and a sound one passes');
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });

  await test('a page whose storage goes nowhere is loaded again before it is judged', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'sn-snippet-dead-'));
    try { // the first load of this page saves nothing, as happens in Chrome now and then
      writeFileSync(join(dir, 'bell.html'), SOUND.replace(/  proof: .*/, "  proof: clear ; fresh ; is !localStorage.setItem('mine', 'yes') ; reload ; is localStorage.getItem('mine') === 'yes'").replace('<title>', "<script>if (!sessionStorage.getItem('second')) { sessionStorage.setItem('second', '1'); Object.defineProperty(window, 'localStorage', { value: { length: 0, setItem() {}, getItem: () => null, removeItem() {}, clear() {} } }); }</script>\n  <title>"));
      const [r] = await S.check(['bell'], { all: S.load(dir) }); assert.deepEqual(r.faults.filter((f) => f.at === 'keys' || f.at === 'page'), []);
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });

  await test('two pages proved at the same time keep their storage apart', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'sn-snippet-two-')), as = (id, proof) => writeFileSync(join(dir, `${id}.html`), SOUND.replace('snippet: bell', `snippet: ${id}`).replace(/  proof: .*/, `  proof: ${proof}`));
    try {
      as('keeps', "is !localStorage.setItem('mine', 'yes') ; wait 1200 ; is localStorage.getItem('mine') === 'yes'"); as('clears', Array(30).fill('clear ; wait 60').join(' ; ') + ' ; is true');
      const out = await S.check(['keeps', 'clears'], { all: S.load(dir), sizes: S.SIZES.slice(1) }); assert.deepEqual(out.flatMap((r) => r.faults.filter((f) => f.at === 'keys' || f.at === 'page')), []);
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });

  const [n, of] = (process.argv[2] || '1/1').split('/').map(Number), mine = ids.filter((_, i) => i % of === n - 1), began = Date.now();
  await test(`${mine.length} snippets hold at 320 and 1280 px: keyboard, names, contrast, twice the text, less motion, right to left`, async () => {
    const bad = (await S.check(mine)).filter((r) => r.faults.length); assert.deepEqual(bad.map((r) => ({ id: r.id, faults: r.faults })), []);
  });
  console.log(`      in ${Math.round((Date.now() - began) / 1000)} s`);
}

console.log(`\n${passed} passed`);
