// Run: node tests/typecheck.test.mjs   (the typesetting detectors: what they catch, and what they must leave alone)
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { RULES, check, rulesOf } from '../skills/second-nature/scripts/typecheck.mjs';

const SCRIPT = 'skills/second-nature/scripts/typecheck.mjs';
const TEMPLATE = 'skills/second-nature/templates/type/expressive.html';
let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log(`  ok  ${name}`); };
const ids = (text, file = 'a.html', more = {}) => check(text, { file, ...more }).map((f) => f.id);
const finds = (id, ...texts) => { for (const t of texts) assert.ok(ids(t).includes(id), `${id} missed: ${t}`); };
const quiet = (...texts) => { for (const t of texts) assert.deepEqual(ids(t), [], `false alarm: ${t}`); };
const css = (body) => `<style>${body}</style>`;

test('every finding carries a line, a known id, what is wrong and a fix', () => {
  const [f, ...rest] = check('<p>One</p>\n<p>It\u2019s "here"</p>', { file: 'a.html' });
  assert.deepEqual(rest, [], 'one finding for each rule and line');
  assert.deepEqual(f, { line: 2, id: 'straight-quote', ...RULES['straight-quote'] });
  for (const [id, r] of Object.entries(RULES)) assert.ok(r.said && r.fix, id);
});

test('straight quotes: words yes, attributes and code no', () => {
  finds('straight-quote', '<p>"Yes"</p>', "<p>the printer's proof</p>", '<li>He said <em>"no"</em></li>', "<p>rock 'n' roll</p>");
  quiet('<p title="it\'s">\u201CYes\u201D</p>', '<p>Type <code>a = "b"</code></p>', '<pre>"x"</pre>', '<script>const a = "it\'s"</script>',
    '<!-- "note" -->', '<p>{{ "slot" }}</p>', '<style>a::after{content:"x"}</style>', '<p data-a=\'{"b":"c d"}\'>Fine</p>');
});

test('ranges take an en dash; dates, codes, scores and phone numbers do not', () => {
  finds('hyphen-range', '<p>Open 9-11</p>', '<p>pages 45-75</p>', '<p>the 1914-1918 war</p>', '<p>1914-18</p>', '<p>10-12 people</p>', '<p>1.5-2.5 cm</p>');
  quiet('<p>9\u201311</p>', '<p>2026-12-22</p>', '<p>2026-10</p>', '<p>555-0123</p>', '<p>ISO 9241-210</p>', '<p>won 3-1</p>', '<p>call 020-7946-0958</p>',
    '<p>docket 25-449</p>', '<p>COVID-19</p>', '<p>A4-5</p>', '<p>https://a.b/10-20</p>', '<p>x-1-2</p>');
});

test('dashes: a spaced hyphen or two hyphens between words', () => {
  finds('hyphen-dash', '<p>One word - then another</p>');
  finds('double-hyphen', '<p>One word--then another</p>', '<p>One word -- then another</p>');
  quiet('<p>well-made</p>', '<p>5 - 3 = 2</p>', '<p>4 pi (1 - bounce)</p>', '<p>the + and - keys</p>', '<p>keys + and - zoom</p>', '<p>Pass --json to it</p>', '<p>one \u2013 two</p>', '<!-- a -- b -->');
});

test('spaces: after a stop, and stacked non-breaking', () => {
  finds('double-space', '<p>One.  Two.</p>', '<p>&nbsp;&nbsp;&nbsp;Indented</p>');
  quiet('<p>One. Two.</p>', '<p>One.\n    Two.</p>', '<p>10&nbsp;kg</p>', '<p>One.</p>  <p>Two.</p>');
});

test('apostrophes that stand for something left out', () => {
  finds('wrong-apostrophe', '<p>\u2018tis the season</p>', '<p>the \u201890s</p>', '<p>give \u2018em more</p>', '<p>&lsquo;twas</p>');
  quiet('<p>\u2019tis the \u201990s</p>', '<p>\u2018Tea\u2019 on the sign</p>', '<p>He wrote \u2018tis true\u2019 below</p>');
});

test('stretched type, in CSS, inline styles and SVG', () => {
  finds('stretched-type', css('h1{transform:scaleX(1.3)}'), css('.title{transform:scale(1,1.4)}'), css('.x{font-size:4rem;scale:1.2 1}'),
    '<h2 style="transform:scaleY(.8)">Hi</h2>', '<svg><text textLength="90" lengthAdjust="spacingAndGlyphs">Hi</text></svg>');
  quiet(css('h1{transform:scale(1.02)}'), css('h1{transform:scaleX(-1)}'), css('.bar{transform:scaleX(.4)}'), css('.title{transform:scaleX(0)}'),
    css('li::before{transform:scaleY(.5)}'), css('@keyframes a{from{font-size:1px;transform:scaleX(.5)}}'), '<svg><text textLength="90">Hi</text></svg>');
});

test('fake bold and italic, only for fonts the file itself loads', () => {
  const face = '@font-face{font-family:"Fig";src:url(f.woff2);font-weight:400}';
  finds('fake-style', css(`${face} h1{font-family:Fig,serif;font-weight:700}`), css(`${face} em{font:italic 400 1rem/1.4 "Fig",serif}`));
  quiet(css(`${face} p{font-family:Fig;font-weight:400}`), css('h1{font-family:Georgia;font-weight:700}'),
    css('@font-face{font-family:Fig;src:url(f.woff2);font-weight:300 800} h1{font-family:Fig;font-weight:700}'),
    css(`${face} @font-face{font-family:Fig;src:url(i.woff2);font-style:italic} em{font-family:Fig;font-style:italic}`),
    css('@font-face{font-family:F2;src:local("Arial");size-adjust:104%} h1{font-family:F2;font-weight:700}'));
});

test('justified text needs hyphenation', () => {
  finds('justify-no-hyphens', css('p{text-align:justify}'), '<p style="text-align:justify">Hi</p>');
  quiet(css('p{text-align:justify;hyphens:auto}'), css('p{text-align:left}'), css('.a{text-align-last:justify}'));
});

test('long centred text', () => {
  const long = 'word '.repeat(60);
  finds('long-centred', `<p style="text-align:center">${long}</p>`, `${css('.c{text-align:center}')}<p class="c">${long}</p>`);
  quiet(`<p>${long}</p>`, '<p style="text-align:center">Short and sweet.</p>', `${css('.c{text-align:center}')}<p class="cc">${long}</p>`);
});

test('tracking on lower case at reading sizes', () => {
  finds('tight-tracking', css('p{font-size:16px;letter-spacing:-.03em}'), css('body{letter-spacing:-0.02em}'), css('.x{font-size:14px;letter-spacing:-.5px}'));
  finds('loose-tracking', css('p{letter-spacing:.08em}'), css('.prose{font-size:1rem;letter-spacing:1px}'));
  quiet(css('h1{font-size:4rem;letter-spacing:-.04em}'), css('p{letter-spacing:.01em}'), css('p{text-transform:uppercase;letter-spacing:.1em}'),
    css('p{font-variant-caps:all-small-caps;letter-spacing:.08em}'), css('body h1{letter-spacing:-.03em}'), css('p{font-size:.5em;letter-spacing:-.02em}'));
});

test('tables of numbers want tabular figures', () => {
  const table = `<table>${'<tr><td>Rent</td><td>1,200</td><td>$14.50</td></tr>'.repeat(3)}</table>`;
  finds('table-figures', css('table{width:100%}') + table);
  quiet(css('td{font-variant-numeric:tabular-nums}') + table, table, `<link rel="stylesheet" href="a.css">${css('a{color:red}')}${table}`,
    css('table{width:100%}') + table.replace('<table>', '<table class="kit">'), `${css('table{width:100%}')}<table><tr><td>Yes</td><td>No</td></tr></table>`);
});

test('Markdown: words only, and its straight quotes only on request', () => {
  const md = '---\ndate: 9-11\n---\nSay "hi" at 9-11.\n\n```js\na = "b" - c;\n```\n\n    indented - code\n\n`x - y` and [a](b-1-2.md "t")\n';
  assert.deepEqual(check(md, { file: 'a.md' }).map((f) => [f.line, f.id]), [[4, 'hyphen-range']]);
  assert.deepEqual(ids(md, 'a.md', { quotes: true }), ['hyphen-range', 'straight-quote']);
});

test('program source and unknown files return nothing; CSS files get the style rules', () => {
  const bad = 'const a = "it\'s" - b; // 9-11 -- x';
  for (const f of ['a.js', 'a.ts', 'a.json', 'a.txt', 'a']) assert.deepEqual(ids(bad, f), []);
  assert.deepEqual(check('a{color:red}\n\nh1 {\n  transform: scaleX(1.2);\n}', { file: 'a.css' }).map((f) => [f.line, f.id]), [[3, 'stretched-type']]);
});

test('nested CSS, strings and line endings keep their place', () => {
  assert.deepEqual(rulesOf('@media print{p{a:b;c:"}"}}').map((r) => r.selector), ['p']);
  assert.equal(check('<p>a</p>\r\n<p>b</p>\r\n<p>"c"</p>', { file: 'a.html' })[0].line, 3);
  assert.equal(check('<style>\n\np{text-align:justify}</style>', { file: 'a.html' })[0].line, 3);
});

// References are left out: a file about type may print a wrong form in order to correct it.
test('shipped pages: no rule but the straight quote speaks', () => {
  const out = spawnSync(process.execPath, [SCRIPT, 'skills/second-nature/templates', 'demo', '--json'], { encoding: 'utf8', maxBuffer: 1e8 });
  const { files, findings } = JSON.parse(out.stdout);
  assert.ok(files > 30);
  assert.deepEqual(findings.filter((f) => f.id !== 'straight-quote'), []);
});

test('the expressive type page is clean, loads nothing, and every move can be copied', () => {
  const page = readFileSync(TEMPLATE, 'utf8');
  assert.deepEqual(check(page, { file: TEMPLATE }), []);
  assert.doesNotMatch(page, /<link\b|@import|url\(\s*["']?http|src\s*=\s*["']http/);
  const copies = [...page.matchAll(/data-copy="(\w+)"/g)].map((m) => m[1]);
  assert.ok(copies.length >= 20);
  for (const id of copies) assert.ok(page.includes(`<style id="css-${id}">`), id);
});

test('command line: exit codes and JSON', () => {
  assert.equal(spawnSync(process.execPath, [SCRIPT]).status, 2);
  assert.equal(spawnSync(process.execPath, [SCRIPT, 'no-such-file.html']).status, 2);
  assert.equal(spawnSync(process.execPath, [SCRIPT, TEMPLATE]).status, 0);
  assert.match(execFileSync(process.execPath, [SCRIPT, '--help'], { encoding: 'utf8' }), /Usage/);
});

console.log(`\n${passed} passed`);
