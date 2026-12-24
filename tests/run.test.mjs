// Run: node tests/run.test.mjs   — run.mjs and eye/cache.mjs: keys, two writers, order, early stop, a crash, resuming, and two real pages
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as cache from '../skills/second-nature/scripts/eye/cache.mjs';
import { STAGES, duration, find, line, order, page, pool, report, run, unfinished } from '../skills/second-nature/scripts/run.mjs';
import { findBrowser } from '../skills/second-nature/scripts/browser.mjs';

let passed = 0;
const test = async (name, fn) => { await fn(); passed++; console.log(`  ok  ${name}`); };
const root = mkdtempSync(join(tmpdir(), 'sn-runs-')); process.on('exit', () => rmSync(root, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }));
let folders = 0; const folder = () => { const d = join(root, `p${folders++}`); mkdirSync(d); return d; };
const put = (dir, files) => { for (const [name, text] of Object.entries(files)) { mkdirSync(dirname(join(dir, name)), { recursive: true }); writeFileSync(join(dir, name), text); } return dir; };
const script = fileURLToPath(new URL('../skills/second-nature/scripts/run.mjs', import.meta.url)), cacheUrl = new URL('../skills/second-nature/scripts/eye/cache.mjs', import.meta.url).href;
const cli = (args, cwd = root) => spawnSync(process.execPath, [script, ...args], { cwd, encoding: 'utf8', windowsHide: true });
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

/* ── cache.mjs ──────────────────────────────────────────────────────────── */

const site = {
  'index.html': `<!doctype html><link rel=stylesheet href=css/a.css?v=2><p>It's Anna's</p><img srcset="one.png 1x, two%20b.png 2x"><a href="other.html">next</a><script type="module" src="js/app.js"></script>`,
  'other.html': '<p>other', 'css/a.css': "@import 'b.css';h1{background:url(../pic.svg#x)}", 'css/b.css': '@font-face{src:url("../fonts/f.woff2")}', 'fonts/f.woff2': 'font', 'pic.svg': '<svg/>',
  'one.png': '1', 'two b.png': '2', 'js/app.js': "import './part.js'; fetch('data.json'); for (const n of [1]) new Image().src = `frames/${n}.jpg`;", 'js/part.js': '1', 'data.json': '{}', 'frames/1.jpg': 'f',
};
await test('a key holds everything the page loads, however deep, and nothing it only links to', () => {
  const dir = put(folder(), site), at = join(dir, 'index.html'), key = () => cache.keyFor(at, { tool: 'x' });
  assert.deepEqual(cache.filesOf(at).list.map((f) => f.name), ['', 'css/a.css', 'css/b.css', 'data.json', 'fonts/f.woff2', 'frames/', 'js/app.js', 'js/part.js', 'one.png', 'pic.svg', 'two b.png']);
  let was = key(); assert.equal(key(), was);
  for (const f of ['css/b.css', 'fonts/f.woff2', 'pic.svg', 'one.png', 'two b.png', 'js/part.js', 'data.json', 'frames/1.jpg', 'index.html']) { put(dir, { [f]: `${site[f]} ` }); const now = key(); assert.notEqual(now, was, f); was = now; }
  put(dir, { 'other.html': 'changed' }); assert.equal(key(), was, 'a page it links to is not part of it');
  put(dir, { 'frames/2.jpg': 'new' }); assert.notEqual(key(), was, 'a new file in a folder a script picks from');
});

await test('a copy elsewhere has the same key; another tool, option or swapped picture does not', () => {
  const a = put(folder(), site), b = put(folder(), site), k = (d, o) => cache.keyFor(join(d, 'index.html'), o); const same = Date.now() / 1000 - 60; for (const d of [a, b]) utimesSync(join(d, 'frames/1.jpg'), same, same);
  assert.equal(k(a, { tool: 't', options: { x: 1, y: { b: 1, a: 2 } } }), k(b, { tool: 't', options: { y: { a: 2, b: 1 }, x: 1, z: undefined } }));
  assert.notEqual(k(a, { tool: 't' }), k(a, { tool: 'u' })); assert.notEqual(k(a, { tool: 't', options: { x: 1 } }), k(a, { tool: 't', options: { x: 2 } }));
  put(b, { 'one.png': '2', 'two b.png': '1' }); assert.notEqual(k(a, { tool: 't' }), k(b, { tool: 't' }));
  const tool = put(folder(), { 'tool.mjs': "import { n } from './deep.mjs';", 'deep.mjs': '1' }), with_ = () => k(a, { tool: join(tool, 'tool.mjs') }), was = with_();
  put(tool, { 'deep.mjs': '22' }); assert.notEqual(with_(), was, 'a change in what the tool imports'); assert.throws(() => k(a, { tool: 'gone.mjs' }), /No such tool/);
});

await test('an address has no key unless asked, and a missing design is said plainly', () => {
  assert.equal(cache.keyFor('https://example.com/', { tool: 't' }), null); assert.match(cache.keyFor('https://example.com/', { tool: 't', remote: true }), /^[0-9a-f]{40}$/);
  assert.throws(() => cache.keyFor(join(root, 'nope.html'), { tool: 't' }), /No such file/);
  const d = put(folder(), { 'a.html': '<link rel="stylesheet" href="https://fonts.example/x.css">', 'b.html': '<svg xmlns="http://www.w3.org/2000/svg"/><a href="https://x.example">x</a>', 'c/d.html': '<link rel=stylesheet href="../up.css">', 'up.css': 'a{}' });
  assert.equal(cache.filesOf(join(d, 'a.html')).network, true); assert.equal(cache.filesOf(join(d, 'b.html')).network, false); assert.deepEqual(cache.filesOf(join(d, 'c/d.html')).above, ['../up.css']);
});

await test('a value is made once, shared by two who ask at once, and not kept after an error or a change', async () => {
  const dir = folder(), key = 'a'.repeat(40); let n = 0; const make = async () => { n++; await pause(10); return { n, gone: undefined }; };
  const [a, b] = await Promise.all([cache.remember(key, make, { dir }), cache.remember(key, make, { dir })]); assert.deepEqual([a, b, await cache.remember(key, make, { dir })], [{ n: 1 }, { n: 1 }, { n: 1 }]); assert.equal(n, 1);
  assert.equal((await cache.remember(key, make, { dir, fresh: true })).n, 2); assert.equal(cache.recall(key, { dir }).value.n, 2);
  const other = 'b'.repeat(40); await assert.rejects(cache.remember(other, async () => { throw new Error('no'); }, { dir }), /no/); assert.equal(cache.recall(other, { dir }), null);
  await cache.remember(other, () => 1, { dir, still: () => false }); assert.equal(cache.recall(other, { dir }), null);
  await cache.remember(null, () => 1, { dir }); assert.equal(cache.stats({ dir }).entries, 1);
  const file = join(dir, cache.FOLDER, `${key}.json`); for (const bad of ['', readFileSync(file, 'utf8').slice(0, -9), '[]', '{"format":1,"key":"other","value":3}']) { writeFileSync(file, bad); assert.equal(cache.recall(key, { dir }), null); }
  assert.equal((await cache.remember(key, make, { dir })).n, 3, 'a damaged entry is made again'); assert.equal(cache.clear({ dir }), 1); assert.equal(cache.stats({ dir }).entries, 0);
});

await test('two processes writing the same results at once leave whole ones and no scraps', async () => {
  const dir = folder(), code = `import { remember, recall } from ${JSON.stringify(cacheUrl)};
    for (let i = 0; i < 120; i++) { const k = String(i % 12).padStart(40, '0'); await remember(k, () => ({ by: process.pid, fill: 'x'.repeat(60000) }), { dir: process.argv[1], fresh: true }); const v = recall(k, { dir: process.argv[1] }); if (!v || v.value.fill.length !== 60000) { console.error('half a file'); process.exit(4); } }`;
  const codes = await Promise.all([0, 1].map(() => new Promise((r) => { const c = spawn(process.execPath, ['--input-type=module', '-e', code, dir], { stdio: ['ignore', 'ignore', 'inherit'], windowsHide: true }); c.on('close', r); })));
  assert.deepEqual(codes, [0, 0]); const all = readdirSync(join(dir, cache.FOLDER)); assert.equal(all.filter((f) => f.endsWith('.json')).length, 12); assert.deepEqual(all.filter((f) => f.endsWith('.tmp')), []);
});

await test('past the limit, what was used longest ago goes first', async () => {
  const dir = folder(), keys = ['1', '2', '3', '4'].map((c) => c.repeat(40)); for (const k of keys) await cache.remember(k, () => 'x'.repeat(1000), { dir });
  keys.forEach((k, i) => utimesSync(join(dir, cache.FOLDER, `${k}.json`), 1000 + i, 1000 + i)); cache.recall(keys[0], { dir }); // the oldest, but just used
  assert.equal(cache.sweep({ dir, total: 3000, after: 2300 }), 2); assert.deepEqual(keys.map((k) => !!cache.recall(k, { dir })), [true, false, false, true]);
});

await test('git ignores the folder, no other file is touched, and an owner who wants it kept is obeyed', () => {
  const a = put(folder(), { '.gitignore': 'dist/\n', '.git/HEAD': '' }); assert.match(cache.prepare({ dir: a }), /git ignores/); assert.equal(cache.prepare({ dir: a }), null, 'said once');
  assert.equal(readFileSync(join(a, cache.FOLDER, '.gitignore'), 'utf8'), '*\n'); assert.equal(readFileSync(join(a, '.gitignore'), 'utf8'), 'dist/\n');
  const b = put(folder(), { '.gitignore': '!.second-nature/cache/\n', '.git/HEAD': '' }); assert.match(cache.prepare({ dir: b }), /not ignored/); assert.ok(!existsSync(join(b, cache.FOLDER, '.gitignore')));
  const c = put(folder(), { [`${cache.FOLDER}/.keep`]: '' }); assert.equal(cache.prepare({ dir: c }), null); assert.ok(!existsSync(join(c, cache.FOLDER, '.gitignore')), 'removed by its owner: stays removed');
});

/* ── run.mjs with checks that cost nothing ──────────────────────────────── */

/** Three stages that read what to do from the page itself, and keep a record of what ran beside what. */
function fakes(log = []) {
  let now = 0; const row = (id, more) => ({
    id, about: 0.01, limit: 20, ...more, tool: `${id}-1`,
    take: async (t, o, { signal } = {}) => { const text = /^https/.test(t) ? '' : readFileSync(t, 'utf8'); now++; log.push({ id, t: t.split(/[\\/]/).pop(), beside: now - 1 }); await pause(text.includes(`${id}:slow`) ? 3000 : 5); now--; return { text }; },
    read: ({ text }) => ({ stops: text.includes(`${id}:stop`) ? [{ id: 'bad', said: `${id} says no` }] : [], looks: text.includes(`${id}:look`) ? [{ id: 'odd', said: `${id} is unsure` }] : [], note: id, weigh: Number(/w(\d+)/.exec(text)?.[1] ?? 0) }),
  });
  return { log, rows: [row('cheap'), row('dear', { browser: true }), row('film', { browser: true, alone: true })] };
}
const designs = (dir, o) => Object.entries(o).map(([n, text]) => { put(dir, { [`${n}.html`]: `${n} ${text}` }); return join(dir, `${n}.html`); });

await test('the cheapest check goes first, a stopped design goes no further, and film is always alone', async () => {
  const dir = folder(), { log, rows } = fakes(), told = [], t = designs(dir, { a: 'w5', b: 'cheap:stop', c: 'dear:stop', d: 'film:look', e: 'w1', f: 'cheap:stop dear:stop' });
  const r = await run(t, { rows, dir, jobs: 3, say: (x, n, of) => told.push([x.name, n, of]) });
  assert.deepEqual(r.results.map((x) => [x.name, x.status, x.reason]), [['e.html', 'through', ''], ['a.html', 'through', ''], ['d.html', 'needs eyes', ''], ['c.html', 'stopped', 'at dear'], ['b.html', 'stopped', 'at cheap'], ['f.html', 'stopped', 'at cheap']]);
  assert.deepEqual(['cheap', 'dear', 'film'].map((s) => log.filter((l) => l.id === s).length), [6, 4, 3]);
  assert.ok(log.filter((l) => l.id === 'film').every((l) => l.beside === 0)); assert.ok(log.every((l) => l.beside < 6)); assert.ok(log.some((l) => l.beside > 0), 'the others share the machine');
  assert.ok(log.findLastIndex((l) => l.id === 'dear') < log.findIndex((l) => l.id === 'film')); assert.deepEqual(told.map((x) => x[1]), [1, 2, 3, 4, 5, 6]); assert.equal(told[0][0], 'b.html', 'told as they finish, not at the end');
  assert.equal(unfinished({ dir }).length, 0, 'nothing is left behind by a finished run');
});

await test('nothing unchanged is made twice: a changed stylesheet costs one design, and so does a copy', async () => {
  const dir = put(folder(), { 'a.css': 'h1{}' }), t = designs(dir, { a: '<link rel=stylesheet href=a.css>', b: '', c: '' }), go = async (more = {}) => { const f = fakes(), r = await run(t, { rows: f.rows, dir, ...more }); assert.equal(r.made, f.log.length); return r; };
  assert.equal((await go()).made, 9); const again = await go(); assert.deepEqual([again.made, again.kept], [0, 9]); assert.ok(again.results.every((x) => x.status === 'through' && x.stages.every((s) => s.kept)));
  put(dir, { 'a.css': 'h1{color:red}' }); assert.equal((await go()).made, 3); assert.equal((await go({ fresh: true })).made, 9);
  t.push(...designs(dir, { d: '' })); writeFileSync(t[3], readFileSync(t[1])); assert.equal((await go()).made, 0, 'the same content under another name');
});

await test('facts that something else may have caused are used and not kept', async () => {
  const dir = folder(), t = designs(dir, { a: 'odd', b: '' }), go = async () => { const f = fakes(); f.rows[1].sure = ({ text }) => !text.includes('odd'); return run(t, { rows: f.rows, dir }); };
  assert.equal((await go()).counts.through, 2); assert.deepEqual([(await go()).made, (await go()).kept], [1, 5]);
  const floor = STAGES.find((s) => s.id === 'floor'), facts = { low: [], sizes: { 16: 9 }, radii: {}, smallest: 16, bytes: 1000, overflow: 0, unnamed: 0, small24: 0, small44: 0, targets: 0, noAlt: 0, broken: 0, lang: 'en', title: 'x', headings: [1], shift: 0, busy: 0, endless: 0, first: { actions: 0, choices: 0 }, unknownContrast: 0 }, at = (more, load) => ({ load, views: [{ facts: { ...facts, ...more } }, { facts }] });
  assert.deepEqual([at({}, 95), at({ busy: 900 }, 30), at({ busy: 900 }, 95), at({ shift: 0.2 }, 95), at({ bytes: 9e6 }, 95)].map(floor.sure), [true, true, false, false, true]);
  assert.match(floor.read(at({ busy: 900 }, 95), { kind: 'page' }).stops[0].said, /95% busy/); assert.doesNotMatch(floor.read(at({ bytes: 9e6 }, 95), { kind: 'page' }).stops[0].said, /95%/);
});

await test('three good ones are enough: nothing new is started after them', async () => {
  const dir = folder(), { log, rows } = fakes(), t = designs(dir, Object.fromEntries([...'abcdefghij'].map((c, i) => [c, i === 1 ? 'film:stop' : '']))), r = await run(t, { rows, dir, jobs: 1, firstGood: 3 });
  assert.equal(r.over, 'first-good'); assert.equal(r.counts.through, 3); assert.equal(log.filter((l) => l.id === 'film').length, 4); assert.equal(r.counts['not reached'], 6); assert.match(r.results.at(-1).reason, /3 designs came through first/); assert.ok(r.unfinished);
});

await test('when the time is up, work in hand is ended and the rest is named', async () => {
  const dir = folder(), { rows } = fakes(), t = designs(dir, { a: 'cheap:stop', b: 'dear:slow' }), began = Date.now(), r = await run(t, { rows, dir, budget: 900 });
  assert.ok(Date.now() - began < 2600); assert.deepEqual([r.over, r.results.map((x) => x.status)], ['budget', ['stopped', 'not reached']]); assert.match(r.results[1].reason, /passed cheap; the time was up/);
});

await test('a run that was cut short goes on where it was, for files and for addresses', async () => {
  const dir = folder(), first = fakes(), stop = new AbortController(), t = [...designs(dir, { a: '', b: '', c: '' }), 'https://example.com/x']; let films = 0;
  first.rows[2].read = ((read) => (v, o) => { if (++films === 2) stop.abort(); return read(v, o); })(first.rows[2].read);
  const r = await run(t, { rows: first.rows, dir, jobs: 1, signal: stop.signal }); assert.equal(r.over, 'interrupted'); assert.equal(r.counts['not reached'], 2);
  const [u] = unfinished({ dir }); assert.deepEqual(u.head.stages, ['cheap', 'dear', 'film']); assert.deepEqual(u.head.targets, ['a.html', 'b.html', 'c.html', 'https://example.com/x']);
  writeFileSync(u.file, `${readFileSync(u.file, 'utf8')}{"target":"c.html","sta`); // ended in the middle of a line
  const second = fakes(), done = await run(t, { rows: second.rows, dir, before: unfinished({ dir })[0] }); assert.equal(done.counts.through, 4); assert.deepEqual(second.log.map((l) => l.id), ['film', 'film'], 'only what was missing'); assert.equal(unfinished({ dir }).length, 0);
});

await test('a crash, an endless loop and a missing file each cost one design', async () => {
  const dir = folder(), mod = join(folder(), 'rows.mjs'); writeFileSync(mod, `import { readFileSync } from 'node:fs';
    export const STAGES = [{ id: 'wild', about: 0.01, limit: 4, browser: false, apart: import.meta.url, tool: 'wild', take: async (t) => { const s = readFileSync(t, 'utf8');
      if (s.includes('throws')) throw new Error('it threw'); if (s.includes('later')) { setTimeout(() => { throw new TypeError('nobody caught this'); }, 5); await new Promise(() => {}); } if (s.includes('exits')) process.exit(7); if (s.includes('loops')) for (;;); return s.length; }, read: () => ({ stops: [], looks: [] }) }];`);
  const { STAGES: rows } = await import(pathToFileURL(mod)), t = [...designs(dir, { a: 'fine', b: 'throws', c: 'later', d: 'exits', e: 'loops', f: 'fine too' }), join(dir, 'gone.html')], began = Date.now(), r = await run(t, { rows, dir }), by = Object.fromEntries(r.results.map((x) => [x.name[0], x]));
  assert.equal(by.a.status, 'through'); assert.equal(by.f.status, 'through'); assert.equal(r.counts['not checked'], 5);
  assert.match(by.b.reason, /it threw/); assert.match(by.c.reason, /crashed.*nobody caught this/); assert.match(by.d.reason, /crashed \(exit 7\)/); assert.match(by.e.reason, /no answer in 4 s/); assert.match(by.g.reason, /No such file/);
  assert.ok(Date.now() - began < 20_000, 'given up at its limit'); assert.ok(r.unfinished, 'they are tried again with --resume');
});

await test('designs are found in folders and by glob, and a wrong name is not passed over', () => {
  const d = put(folder(), { 'x/a.html': '', 'x/b.htm': '', 'x/c.css': '', 'y/one/index.html': '', 'y/two/index.html': '', 'y/two/part.html': '', 'y/node_modules/index.html': '', 'e.html': '' }), got = (...a) => find(a, { cwd: d }).targets.map((f) => f.slice(d.length + 1).replace(/\\/g, '/'));
  assert.deepEqual(got('x'), ['x/a.html', 'x/b.htm']); assert.deepEqual(got('y'), ['y/one/index.html', 'y/two/index.html']); assert.deepEqual(got('x/*.html', 'x/a.html'), ['x/a.html']);
  assert.deepEqual(got('**/*.html'), ['e.html', 'x/a.html', 'y/one/index.html', 'y/two/index.html', 'y/two/part.html']); assert.deepEqual(got('y/{one,two}/i*.html'), ['y/one/index.html', 'y/two/index.html']); assert.deepEqual(got('y\\*\\part.html'), ['y/two/part.html']);
  put(d, { 'x/p.png': '', 'pics/1.png': '', 'pics/2.png': '' }); const both = (...a) => find(a, { cwd: d, fits: (t) => /\.(html?|png)$/.test(t) }).targets.length; assert.equal(both('x'), 2, 'a picture beside a page belongs to it'); assert.equal(both('pics'), 2); assert.equal(both('x/*'), 3);
  assert.deepEqual(find(['x/*.svg', 'zz', 'https://example.com/'], { cwd: d }), { targets: ['https://example.com/'], missing: ['x/*.svg', 'zz'] });
});

await test('the pool fits the machine, and times are read as people write them', () => {
  const gb = 2 ** 30, on = (cores, free, more) => pool({ cores, free: free * gb, total: 16 * gb, platform: 'linux', ...more });
  assert.deepEqual(on(12, 8), { light: 8, browsers: 3 }); assert.equal(on(64, 64).browsers, 3); assert.equal(on(12, 2.5).browsers, 2); assert.deepEqual(on(2, 0.3), { light: 1, browsers: 1 }); assert.deepEqual(on(2, 0.3, { jobs: 5 }), { light: 5, browsers: 5 }); assert.equal(on(12, 0.2, { platform: 'darwin' }).browsers, 3);
  assert.deepEqual(['60s', '2m', '1.5h', '500ms', '90'].map(duration), [60_000, 120_000, 5_400_000, 500, 90_000]); assert.throws(() => duration('soon'), /60s/); assert.throws(() => duration('0'), /60s/);
});

await test('the reports lead with what is left, give the reason, and trust no file name', async () => {
  const dir = folder(), t = designs(dir, { a: 'cheap:stop', b: 'film:look', c: '' }), r = await run(t, { rows: fakes().rows, dir }), text = report(r, { cwd: dir });
  assert.match(text, /^THROUGH +c\.html[\s\S]*NEEDS EYES +b\.html +film is unsure[\s\S]*STOPPED +a\.html +at cheap +cheap says no[\s\S]*1 through, 1 needs eyes, 1 stopped/); assert.match(text, /gate\.mjs c\.html b\.html --blind/);
  assert.match(line(r.results[2], 3, 12, 8, 80), /^ 3 of 12 {2}stopped {6}a\.html {4}at cheap: cheap says no {2}/); assert.ok(line({ ...r.results[2], stops: [{ said: 'x'.repeat(300) }] }, 1, 1, 0, 80).length <= 80);
  const html = page({ ...r, results: r.results.map((x) => ({ ...x, name: '<b>"', looks: [{ said: '<script>' }] })) }, { from: join(dir, 'out') }); assert.ok(!html.includes('<b>"') && !html.includes('<li><script>')); assert.match(html, /1 of 3 came through/); assert.match(html, /data-src="\.\.\/c\.html"/);
  assert.deepEqual(order([{ status: 'stopped', stages: [1], stops: [1], looks: [], weigh: 0, name: 'a' }, { status: 'stopped', stages: [1, 2], stops: [1], looks: [], weigh: 0, name: 'b' }]).map((x) => x.name), ['b', 'a']);
});

await test('every stage has what a stage needs, and a wrong command exits 2 before any work', () => {
  for (const s of STAGES) { for (const k of ['fits', 'take', 'read']) assert.equal(typeof s[k], 'function', `${s.id} ${k}`); assert.ok(s.limit > s.about && existsSync(fileURLToPath(s.tool)), s.id); }
  assert.ok(STAGES.find((s) => s.id === 'film').alone && STAGES.find((s) => s.id === 'floor').alone);
  const d = put(folder(), { 'a.html': '', 'r.html': '' }), bad = (re, ...a) => { const r = cli(a, d); assert.equal(r.status, 2, a.join(' ')); assert.match(r.stderr + r.stdout, re); };
  bad(/node run\.mjs/); bad(/No page found at nope/, 'nope'); bad(/no option --nope/, 'a.html', '--nope'); bad(/no stage called stare/, 'a.html', '--stages', 'stare'); bad(/--budget is a time/, 'a.html', '--budget', 'soon'); bad(/whole number/, 'a.html', '--jobs', '0'); bad(/--reach is/, 'a.html', '--reach', 'far'); bad(/--force/, 'a.html', '--out', 'r.html'); bad(/No unfinished run/, '--resume');
  assert.ok(!existsSync(join(d, '.second-nature')), 'and leaves nothing behind');
});

await test('the source check works without a browser, and names the line', () => {
  const d = put(folder(), { 'good.html': '<!doctype html><p>Fine</p>', 'bad.html': '<!doctype html>\n<link rel=stylesheet href=s.css>', 's.css': 'a{}\nbutton:focus{outline:none}' }), r = cli(['*.html', '--stages', 'audit', '--json'], d); assert.equal(r.status, 0, r.stderr);
  const [good, bad] = JSON.parse(r.stdout).results; assert.deepEqual([good.name, good.status, bad.name, bad.status], ['good.html', 'through', 'bad.html', 'stopped']); assert.match(bad.stops[0].said, /Focus outline.*s\.css line 2/); assert.equal(cli(['bad.html', '--stages', 'audit'], d).status, 1);
});

/* ── Two real pages ─────────────────────────────────────────────────────── */

if (!findBrowser()) console.log('  --  no browser here: the real run was skipped');
else await test('two real pages: one through, one stopped with its reason, and the second time from what was kept', () => {
  const d = put(folder(), { 'shared/s.css': 'body{margin:0;background:#0b3d2e;color:#f6f3ea;font:20px/1.5 Georgia}h1{font-size:110px;margin:40px}p{margin:40px}', 'one/index.html': '<!doctype html><html lang="en"><title>Tide</title><link rel="stylesheet" href="../shared/s.css"><h1>High at six</h1><p>Low again by noon.</p></html>', 'two/index.html': '<!doctype html><html lang="en"><title>Faint</title><body style="background:#fff"><h1>Plain</h1><p style="color:#ccc">Too faint to read</p></html>' });
  const go = () => { const r = cli(['.', '--json'], d); assert.ok(r.stdout, r.stderr); return JSON.parse(r.stdout); }, a = go(), [one, two] = a.results;
  assert.deepEqual([one.name, two.name, two.status, two.reason], ['one/index.html', 'two/index.html', 'stopped', 'at floor']); assert.match(two.stops[0].said, /too faint.*Too faint to read/); assert.equal(a.made, 5);
  assert.ok(['through', 'needs eyes'].includes(one.status), JSON.stringify(one.stops)); assert.ok(one.looks.every((l) => l.id === 'light'), 'the stylesheet above its folder was reached');
  const kept = readdirSync(join(d, cache.FOLDER)).map((f) => join(d, cache.FOLDER, f)).filter((f) => f.endsWith('.json')).map((f) => readFileSync(f, 'utf8')); assert.ok(kept.some((s) => s.includes('#0b3d2e')));
  const b = go(); if (one.looks.length) return assert.ok(b.made <= 1); // blocked time on a busy computer: rightly not kept
  assert.equal(b.made, 0); assert.deepEqual(b.results.map((x) => [x.name, x.status, x.stops]), a.results.map((x) => [x.name, x.status, x.stops]));
});
console.log(`\n${passed} passed`);
