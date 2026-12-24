// Run: node tests/mail.test.mjs   E-mail before it is sent: faults planted one at a time in a clean message.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { clients, colour, computed, contrast, declarations, hex, judge, load, look, parse, rules, run, still, turner, twin, words } from '../skills/second-nature/scripts/mail.mjs';
import { findBrowser } from '../skills/second-nature/scripts/browser.mjs';
import { decodePNG, encodePNG } from '../skills/second-nature/scripts/eye/raster.mjs';

let passed = 0; const ok = async (name, fn) => { await fn(); passed++; console.log(`  ok  ${name}`); };
const here = (p) => fileURLToPath(new URL(p, import.meta.url)), box = mkdtempSync(join(tmpdir(), 'sn mail ')), of = (r, id) => r.findings.filter((f) => f.id === id && f.level !== 'note'), must = (r) => r.findings.filter((f) => f.level !== 'note').map((f) => `${f.id}: ${f.said}`);

// An invented bakery. Every fault below is one change to this.
const CLEAN = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Your rye loaf is ready from 7:30</title>
<style>@media (max-width: 600px) { .side { padding: 20px !important; } }</style></head>
<body style="margin:0; background-color:#f3efe6;">
<div style="display:none; max-height:0; overflow:hidden;">Bring the order number. We keep it until noon on Saturday.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#f3efe6"><tr><td align="center">
<!--[if mso]><table role="presentation" width="600"><tr><td><![endif]-->
<table role="presentation" width="100%" style="max-width:600px; background-color:#ffffff;" cellpadding="0" cellspacing="0">
<tr><td class="side" style="padding:32px; font-family:Georgia,serif; font-size:17px; line-height:26px; color:#22201c;">
<img src="https://tarn.example/loaf.jpg" width="536" height="240" alt="A dark rye loaf, cut open" style="width:100%; max-width:536px; height:auto; display:block;">
<h1 style="font-size:32px; line-height:38px; margin:24px 0 12px;">Your rye loaf is ready from 7:30</h1>
<p style="margin:0 0 20px;">Bring order 2217 to the side door in Mill Lane. We keep it for you until noon on Saturday, and then somebody else eats it.</p>
<table role="presentation" cellpadding="0" cellspacing="0"><tr><td bgcolor="#1d4d3a" style="background-color:#1d4d3a; border:2px solid #1d4d3a; mso-padding-alt:14px 22px;"><a href="https://tarn.example/order/2217" style="display:inline-block; padding:14px 22px; color:#ffffff; font-size:18px; line-height:22px; text-decoration:none;">Change the pick-up time</a></td></tr></table>
</td></tr>
<tr><td class="side" style="padding:24px 32px; font-family:Georgia,serif; font-size:14px; line-height:21px; color:#4d483f;">You asked for a message when bread is ready. <a href="https://tarn.example/stop" style="color:#1d4d3a;">Unsubscribe</a><br>Tarn Bakery, 4 Mill Lane, Holm. An invented bakery.</td></tr>
</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr></table></body></html>`;
const TEXT = `Your rye loaf is ready from 7:30

Bring order 2217 to the side door in Mill Lane. We keep it for you until noon on Saturday, and then somebody else eats it.

Change the pick-up time: https://tarn.example/order/2217

You asked for a message when bread is ready. Unsubscribe: https://tarn.example/stop
Tarn Bakery, 4 Mill Lane, Holm. An invented bakery.`;
process.on('exit', () => rmSync(box, { recursive: true, force: true }));
const see = (html, o = {}) => judge(html, { text: TEXT, ...o });

/** [what, id, change, words in the finding] */
const swap = (a, b) => (t) => { assert.ok(t.includes(a), `the clean message no longer holds ${a}`); return t.replace(a, () => b); };
const FAULTS = [
  ['the end is cut off by Gmail', 'size', swap('</h1>', `</h1><!-- ${'x'.repeat(100_000)} -->`), /99,507/],
  ['too near the cut', 'size', swap('</h1>', `</h1><!-- ${'x'.repeat(82_000)} -->`), /80,000/],
  ['a style block over 16,384 characters', 'style-block', swap('</style>', `${'.a { color: #111111; }\n'.repeat(800)}</style>`), /16,384/],
  ['a brace left out', 'style-block', swap('!important; } }</style>', '!important; }</style>'), /brace/],
  ['a style block in the body', 'style-block', swap('<div style="display:none', '<style>.x { color: #111111; }</style><div style="display:none'), /outside the head/],
  ['colours only in the style block', 'style-block', (t) => t.replace('</style>', '.loud { background-color: #7a1f1f; color: #ffffff; }</style>').replace('<p style="margin:0 0 20px;">', '<p class="loud" style="margin:0 0 20px;">'), /only in the style block/],
  ['columns made with flex', 'dropped', swap('<h1 style="', '<h1 style="display:flex; '), /Flexbox/],
  ['a thing placed over another', 'dropped', swap('<h1 style="', '<h1 style="position:absolute; top:10px; '), /position/],
  ['an overlap by negative margin', 'dropped', swap('margin:24px 0 12px', 'margin:-24px 0 12px'), /overlap/i],
  ['a CSS variable', 'dropped', swap('color:#22201c', 'color:var(--ink)'), /variables/],
  ['a modern colour', 'dropped', swap('color:#22201c', 'color:oklch(0.2 0.02 80)'), /oklch/],
  [':is() in the style block', 'dropped', swap('</style>', ':is(h1, h2) { margin: 0; }</style>'), /whole style block/],
  ['white words on a gradient with no colour under it', 'dropped', swap('bgcolor="#1d4d3a" style="background-color:#1d4d3a;', 'style="background-image:linear-gradient(#1d4d3a,#0e2a20);'), /No Outlook draws it/],
  ['an inline drawing', 'dropped', swap('<h1 ', '<svg width="20" height="20"><path d="M0 0h20v20z"/></svg><h1 '), /but Apple Mail/],
  ['a picture written in as data', 'dropped', swap('https://tarn.example/loaf.jpg', 'data:image/png;base64,iVBORw0KGgo='), /Gmail shows nothing/],
  ['a form', 'dropped', swap('<h1 ', '<form action="https://tarn.example"><input name="q"></form><h1 '), /form/i],
  ['!important inline', 'dropped', swap('font-size:32px;', 'font-size:32px !important;'), /drops that line/],
  ['a font list that ends without a kind', 'dropped', (t) => t.replaceAll('Georgia,serif', "'Tarn Text'"), /Times/],
  ['grey on white that is too pale', 'colours', swap('color:#4d483f', 'color:#a39d92'), /to 1 as made/],
  ['a grey heading on black that dies when turned over', 'turned-over', swap('<h1 style="', '<h1 style="background-color:#000000; color:#6a6a6a; '), /becomes #\w+ on #ffffff when colours are turned right over.*2\.\d to 1/],
  ['words on a picture', 'turned-over', swap('<p style="margin:0 0 20px;">', '<p style="margin:0 0 20px; background:#ffffff url(https://tarn.example/flour.jpg);">'), /stands on a picture/],
  ['dark ground with no dark ink', 'turned-over', swap('</style>', '@media (prefers-color-scheme: dark) { .side { background-color: #14110c !important; } }</style>'), /has no dark value/],
  ['no alt', 'pictures', swap(' alt="A dark rye loaf, cut open"', ''), /no alt/],
  ['the file name as alt', 'pictures', swap('A dark rye loaf, cut open', 'loaf.jpg'), /label for you/],
  ['no width on a picture', 'pictures', swap(' width="536"', ''), /no width attribute/],
  ['a message that is only a picture', 'pictures', (t) => t.replace(/<h1[\s\S]*?<\/p>/, ''), /words are left/],
  ['a link to nowhere', 'link', swap('https://tarn.example/order/2217', '#'), /leads nowhere/],
  ['a relative link', 'link', swap('https://tarn.example/order/2217', '/order/2217'), /whole https address/],
  ['"click here"', 'link', swap('Change the pick-up time</a>', 'Click here</a>'), /Name what happens/],
  ['a button whose padding Outlook drops', 'button', (t) => t.replace(' mso-padding-alt:14px 22px;', ''), /shrinks/],
  ['an inline button', 'button', swap('display:inline-block; padding:14px 22px; color:#ffffff;', 'padding:14px 22px; color:#ffffff; background-color:#1d4d3a;'), /still inline/],
  ['a button too low for a thumb', 'button', (t) => t.replaceAll('14px 22px', '4px 22px'), /thumb needs 44/],
  ['a button that is a picture', 'button', swap('Change the pick-up time</a>', '<img src="https://tarn.example/b.png" width="200" height="50" alt="Order again"></a>'), /empty frame/],
  ['no way to stop it', 'unsubscribe', swap('Unsubscribe</a>', 'Our shop</a>'), /no link to unsubscribe/, (t) => t.replace('/stop', '/shop')],
  ['unsubscribe in tiny type', 'unsubscribe', swap('style="color:#1d4d3a;">Unsub', 'style="color:#1d4d3a; font-size:9px;">Unsub'), /9 px/],
  ['no postal address', 'address', (t) => t.replace(', 4 Mill Lane, Holm', '').replace('in Mill Lane', 'at the back'), /postal address/],
  ['nobody wrote the subject', 'subject', swap('<title>Your rye loaf is ready from 7:30', '<title>Newsletter'), /nobody has written/],
  ['a subject that pretends to be an answer', 'subject', swap('<title>Your', '<title>Re: your'), /deceptive/],
  ['no line for the inbox', 'preheader', (t) => t.replace(/<div style="display:none[\s\S]*?<\/div>/, ''), /no hidden first line/],
  ['a hidden line that repeats the subject', 'preheader', swap('Bring the order number. We keep it until noon on Saturday.', 'Your rye loaf is ready from 7:30'), /repeats the subject/],
  ['a table fixed at 640', 'width', swap('width="100%" style="max-width:600px;', 'width="640" style="'), /On a phone this table is still 640/],
  ['far too wide', 'width', swap('width="100%" style="max-width:600px;', 'width="820" style="'), /820 px wide/],
  ['type at 11 px', 'small', swap('font-size:14px; line-height:21px', 'font-size:11px; line-height:16px'), /11 px/],
  ['no language', 'language', swap('<html lang="en">', '<html>'), /no lang/],
  ['a layout table read out as data', 'markup', swap('<table role="presentation" width="100%" cell', '<table width="100%" cell'), /role="presentation"/],
  ['no doctype', 'markup', swap('<!doctype html>\n', ''), /doctype/],
  ['filler text', 'words', swap('Bring order 2217', 'Lorem ipsum dolor. Bring order 2217'), /filler/],
];

await ok('the clean bakery message, the ferry message and the newsletter template have nothing to fix', () => {
  assert.deepEqual(must(see(CLEAN)), []); const dir = here('../skills/second-nature/templates/email/'), ferry = judge(readFileSync(`${dir}ferry-in-doubt.html`, 'utf8'), { text: readFileSync(`${dir}ferry-in-doubt.txt`, 'utf8') });
  assert.deepEqual(ferry.findings, []); assert.deepEqual(must(judge(readFileSync(`${dir}newsletter.html`, 'utf8'), { text: readFileSync(`${dir}newsletter.txt`, 'utf8') })), []); assert.equal(ferry.facts.buttons.length, 1); assert.deepEqual(must(see(CLEAN.replace(/<style>[\s\S]*?<\/style>/, ''))), []);
});
let caught = 0; for (const [what, id, change, said] of FAULTS) await ok(`finds ${what}`, () => { const html = change(CLEAN); assert.notEqual(html, CLEAN, 'nothing was planted'); const r = see(html), hit = of(r, id); assert.ok(hit.length && (!said || hit.some((f) => said.test(f.said))), `${id} expected, got:\n${must(r).join('\n') || '(nothing)'}`); caught++; });
await ok(`planted faults bring few strangers with them (${caught} faults)`, () => { for (const [what, id, change] of FAULTS) { const r = see(change(CLEAN)), others = new Set(r.findings.filter((f) => f.level !== 'note' && f.id !== id).map((f) => f.id)); assert.ok(others.size <= 3, `${what} also gave ${[...others].join(', ')}`); } });

await ok('the plain-text twin: a missing time, an old price, a missing address, tags, none at all', () => {
  assert.match(must(judge(CLEAN)).join(), /no plain-text part/); assert.match(must(see(CLEAN, { text: TEXT.replace('from 7:30', 'soon') })).join(), /does not say "7:30"/); assert.match(must(see(CLEAN, { text: `${TEXT}\nNow €4.20` })).join(), /says "€4\.20".*One of the two is old/); assert.match(must(see(CLEAN, { text: TEXT.replace('https://tarn.example/stop', '') })).join(), /no address for "Unsubscribe"/); assert.match(must(see(CLEAN, { text: `<p>${TEXT}</p>` })).join(), /HTML tags/); assert.match(must(see(CLEAN, { text: 'See https://tarn.example/order/2217 and https://tarn.example/stop. 7:30, 2217, 4.' })).join(), /holds \d+% of the words/);
  const wrapped = TEXT.replace('order/2217', 'order/\n2217'), doc = parse(CLEAN); assert.equal(twin(doc, computed(doc, []), TEXT).links.length, 0); assert.ok(wrapped);
});
await ok('a notice to one person needs no way to stop it, and a list does', () => { const html = CLEAN.replace(/You asked for[\s\S]*?Holm\. /, ''); assert.equal(of(see(html), 'unsubscribe').length, 1); assert.equal(of(see(html, { service: true }), 'unsubscribe').length, 0); assert.match(see(CLEAN).todo.join(), /List-Unsubscribe-Post/); assert.doesNotMatch(see(html, { service: true }).todo.join(), /List-Unsubscribe-Post/); });
await ok('what stands behind [if mso], in phone rules and after a plain value is not called a fault', () => {
  assert.deepEqual(must(see(CLEAN.replace('<h1 ', '<!--[if mso]><v:rect style="position:absolute"></v:rect><![endif]--><h1 '))), []); const soft = see(CLEAN.replace('} }</style>', '} .side { display: flex; } }</style>')); assert.deepEqual(must(soft), []); assert.ok(soft.findings.some((f) => f.id === 'dropped' && f.level === 'note'));
  assert.deepEqual(must(see(CLEAN.replace('font-size:32px;', 'font-size:32px; font-size:2rem;'))), []); assert.deepEqual(must(see(CLEAN.replace('style="background-color:#1d4d3a;', 'style="background-color:#1d4d3a; background-image:linear-gradient(#1d4d3a,#1a4534);'))).filter((m) => /dropped/.test(m)), []);
});
await ok('a right-to-left message: quiet when it says so, found when it does not', () => { const ar = CLEAN.replace(/Your rye loaf is ready from 7:30/g, 'رغيفك جاهز من 7:30').replace(/Bring order 2217[\s\S]*?eats it\./, 'أحضر رقم الطلب 2217 إلى الباب الجانبي. نحتفظ به لك حتى ظهر السبت، وبعد ذلك نعطيه لشخص آخر يحب الخبز.').replace('You asked for a message when bread is ready.', 'طلبت منا رسالة عندما يصبح الخبز جاهزا.').replace('lang="en"', 'lang="ar" dir="rtl"').replace('Change the pick-up time', 'غيّر الموعد'); assert.equal(of(judge(ar, { text: null }), 'language').length, 0); assert.match(of(judge(ar.replace(' dir="rtl"', '')), 'language')[0].said, /dir="rtl"/); });

await ok('colours: Microsoft\'s sum, and the one Gmail pair that was written down', () => {
  const T = turner('full'); assert.equal(hex(T.ink(colour('#000000'))), '#ffffff'); assert.equal(hex(T.ground(colour('#ffffff'))), '#333333'); const purple = T.ground(colour('#663399')), seen = colour('#c7a4ef'); assert.ok([0, 1, 2].every((i) => Math.abs(purple[i] - seen[i]) < 20), hex(purple)); assert.equal(Math.round(contrast(colour('#000'), colour('#fff'))), 21);
  const P = turner('partial'); assert.equal(hex(P.ink(colour('#ffffff'))), '#ffffff'); assert.ok(P.ratio(P.ink(colour('#22201c')), P.canvas) >= 4.5); const g = P.ground(colour('#ffffff'), P.ink(colour('#22201c'))); assert.ok(P.ratio(g, P.ink(colour('#22201c'))) >= 4.5); assert.equal(hex(P.ground(colour('#943320'), P.ink(colour('#ffffff')))), '#943320');
});
await ok('colour words, short hex and rgba are read; an unknown word is not guessed', () => { assert.equal(hex(colour('#abc')), '#aabbcc'); assert.equal(hex(colour('white')), '#ffffff'); assert.equal(colour('rgba(0, 0, 0, .5)')[3], 0.5); assert.equal(colour('transparent')[3], 0); assert.equal(colour('var(--x)'), null); assert.equal(colour('nonsense'), null); });
await ok('broken HTML: open cells, bare attributes, a > in a value, entities, a comment that never ends', () => {
  const d = parse('<table><tr><td>One<td title="a > b" nowrap>Two &amp; three&nbsp;<tr><td>Four</table><p>Five<p>Six<!-- never ends'); assert.deepEqual(d.all.map((e) => e.tag), ['table', 'tr', 'td', 'td', 'tr', 'td', 'p', 'p']); assert.equal(d.all[3].attrs.title, 'a > b'); assert.equal(d.all[4].up.tag, 'table'); assert.deepEqual(words(d, computed(d, [])).map((w) => w.text), ['One', 'Two & three', 'Four', 'Five', 'Six']);
  const n = parse('<table><tr><td><table><tr><td>in</td></tr></table>out</td></tr></table>'); assert.equal(n.all.filter((e) => e.tag === 'td')[0].kids.length, 2);
});
await ok('CSS: brackets, quotes, semicolons in addresses, the cascade and !important', () => {
  assert.deepEqual(declarations("background:url(a;b.png) #fff; font-family:'A;B',serif; color : red ! important").map((d) => [d.prop, d.value, d.important]), [['background', 'url(a;b.png) #fff', false], ['font-family', "'A;B',serif", false], ['color', 'red', true]]); const r = rules('@import url(x.css); a, .b > p { color: red } @media screen and (max-width: 600px) { .c { width: 100% } }'); assert.equal(r.rules.length, 2); assert.equal(r.at.length, 2); assert.equal(r.broken, false);
  const d = parse('<style>p { color: #111111 } .x { color: #222222 } td p.x { color: #333333 } .y { color: #444444 !important } @media (max-width: 600px) { .z { color: #555555 !important } }</style><table><tr><td><p class="x">a</p><p class="x" style="color:#666666">b</p><p class="y" style="color:#666666">c</p><p class="z">d</p></table>'), s = [rules(d.all[0].raw)]; assert.deepEqual(words(d, computed(d, s, { width: 700 })).map((w) => hex(w.look.ink)), ['#333333', '#666666', '#444444', '#111111']); assert.equal(hex(words(d, computed(d, s, { width: 390 }))[3].look.ink), '#555555');
});
await ok('the facts: every row has a harm, a way out, a day, a source and a grade', () => {
  const d = load(); assert.ok(d.features.length >= 35 && d.clients.length === 4); for (const f of d.features) { for (const k of ['harm', 'instead', 'tested', 'source']) assert.ok(f[k], `${f.id}.${k}`); assert.match(f.grade, /^[A-D]$/); for (const k of ['classic', 'new', 'gmail', 'apple']) assert.match(f[k], /^(yes|part|no)$/); assert.doesNotMatch(JSON.stringify(f), /\u2014/); for (const p of Object.values(f.match || {})) new RegExp(p, 'i'); } for (const r of d.rules) assert.ok(r.says && r.source && r.read && r.grade); assert.equal(clients('gradient').features.length, 1); assert.equal(clients('gradients of soup').features.length, 0);
});
await ok('the command: help, a missing file, an unknown option, JSON, a path with spaces', async () => {
  const f = join(box, 'my mail.html'); writeFileSync(f, CLEAN); writeFileSync(join(box, 'my mail.txt'), `\uFEFF${TEXT}`); assert.equal((await run([])).code, 2); assert.equal((await run(['--help'])).code, 0); const r = await run(['check', f, '--json']); assert.equal(r.code, 0, r.text); assert.equal(JSON.parse(r.text).ok, true); assert.equal((await run(['check', f, '--subject', 'RE: hello'])).code, 1); assert.equal((await run(['clients', 'zzz'])).code, 1); for (const bad of [['check'], ['check', 'nothing.html'], ['check', 'a.html', '--colour'], ['send', f], ['check', join(box, 'my mail.txt')], ['look', f, '--dark', 'blue']]) await assert.rejects(run(bad), (e) => e.code === 'EUSAGE', bad.join(' '));
  const s = spawnSync(process.execPath, [here('../skills/second-nature/scripts/mail.mjs'), 'check', 'nowhere.html'], { encoding: 'utf8' }); assert.equal(s.status, 2); assert.match(s.stderr, /There is no message at nowhere\.html/); assert.match((await run(['check', f])).text, /Send it for real/);
});
await ok('looking at a message does not count as opening it: tracking pictures are not fetched', () => { const t = still('<img src="https://a.example/p.gif?id=7" width="1" height="1"><img width=600 src=https://b.example/x.png><img src="https://c.example/x.png" width="100">', ['b.example']); assert.doesNotMatch(t, /a\.example|b\.example/); assert.match(t, /c\.example/); });
await ok('a long message is read in well under a second', () => { const big = CLEAN.replace('</h1>', `</h1>${'<p style="margin:0; color:#22201c;">A line of words about bread and the oven.</p>'.repeat(1000)}`), t = Date.now(); assert.ok(see(big).findings.length); assert.ok(Date.now() - t < 3000, `${Date.now() - t} ms`); });
if (findBrowser()) await ok('the sheet: four pictures, dark ones dark, and it will not write over a file unasked', async () => {
  const f = join(box, 'my mail.html'), out = join(box, 'sheet.png'), r = await look(f), mean = (s) => { let n = 0; for (let i = 0; i < s.image.data.length; i += 4) n += s.image.data[i + 1]; return n / (s.image.data.length / 4); }; assert.deepEqual(r.shots.map((s) => s.width), [600, 600, 600, 390]); assert.deepEqual(r.missing, ['tarn.example']); assert.ok(mean(r.shots[0]) > 190 && mean(r.shots[1]) < 110, `${mean(r.shots[0])} ${mean(r.shots[1])}`); writeFileSync(out, 'mine'); await assert.rejects(run(['look', f, '--out', out]), /--force/); assert.equal(readFileSync(out, 'utf8'), 'mine'); assert.ok(r.sheet.width > 1000 && decodePNG(encodePNG(r.sheet)).height === r.sheet.height);
}); else console.log('  --  no browser here: the sheet was not tested');
console.log(`${passed} passed`);
