#!/usr/bin/env node
/**
 * second-nature · proof.mjs
 *
 * What a redesign changed, measured. Opens both versions in a browser at desk and phone size and
 * compares facts; --out writes a page with both screenshots that can be sent to a client.
 *
 *   node proof.mjs <before> <after> [--out proof.html] [--title "…"] [--json]
 *   (each a file, a dev server address or a live address)
 *
 * It reports what a browser can measure. It does not claim that people prefer the new one or that it
 * sells more: that takes people, or an experiment.
 *
 * Exports: rows(before, after), proof(before, after, options).
 */
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';
import { measure } from './browser.mjs';
import { marks, score } from './distinct.mjs';

const facts = (m) => ({ d: m.views[0].facts, p: m.views.at(-1).facts });

// name, how to read it off, which way is better (-1 fewer, 0 no direction), unit, and a level at or under
// which a rise is not worse: going from 5 text sizes to 7 is a choice, going to 14 is a fault
const ROWS = [
  ['What people meet', [
    ['Text too faint to read comfortably', ({ d }) => d.lowContrast, -1],
    ['Smallest text on a phone', ({ p }) => p.smallest, 1, 'px'],
    ['Controls under 44 px on a phone', ({ p }) => p.small44, -1],
    ['Controls with no name for a screen reader', ({ d }) => d.unnamed, -1],
    ['Pictures with no description', ({ d }) => d.noAlt, -1],
    ['Wider than the phone screen by', ({ p }) => p.overflow, -1, 'px'],
    ['Lines too long to follow', ({ d }) => d.longLines, -1],
  ]],
  ['Focus', [
    ['Buttons competing in the first screen', ({ d }) => d.first.actions, -1, '', 2],
    ['Words in the first screen', ({ d }) => d.first.words, 0],
    ['Length on a phone', ({ p }) => p.screens, 0, 'screens'],
  ]],
  ['Its own', [
    ['Sameness score (0 its own, 100 typical)', (x) => score(marks(x.d, x.p)), -1],
    ['Typical choices found', (x) => marks(x.d, x.p).length, -1],
  ]],
  ['One system', [
    ['Text sizes in use', ({ d }) => Object.keys(d.sizes).length, -1, '', 8],
    ['Corner sizes in use', ({ d }) => Object.keys(d.radii).length, -1, '', 5],
    ['Different shadows', ({ d }) => d.shadows.length, -1, '', 4],
  ]],
  ['Speed and stillness', [
    ['Weight, unpacked', ({ d }) => Math.round(d.bytes / 1024), -1, 'KB', 1500],
    ['Files loaded', ({ d }) => d.requests, -1, '', 40],
    ['Elements on the page', ({ d }) => d.nodes, -1, '', 1200],
    ['Page jumps while loading (layout shift)', ({ d, p }) => Math.max(d.shift, p.shift), -1, '', 0.05],
    ['Animations that never stop', ({ d }) => d.endless, -1, '', 1],
  ]],
];

/** The comparison as data: [{ group, name, before, after, unit, better: true | false | null }]. */
export function rows(before, after) {
  const b = facts(before), a = facts(after);
  return ROWS.flatMap(([group, list]) => list.map(([name, get, way, unit = '', fine = null]) => {
    const x = get(b), y = get(a);
    return { group, name, before: x, after: y, unit, better: way === 0 || x === y || (fine !== null && Math.max(x, y) <= fine) ? null : way < 0 ? y < x : y > x };
  }));
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const NOTE = 'Measured in a browser at 1440 × 900 and 390 × 844. These numbers say what changed on the page. They do not say that people prefer it or that it sells more; for that, watch five people use it, or run an experiment.';

function page(r, title, shots) {
  const img = (f) => (f ? `data:image/png;base64,${readFileSync(f).toString('base64')}` : '');
  const groups = [...new Set(r.map((x) => x.group))];
  const pair = (v, w, h) => `<div class="pair ${v}">${['before', 'after'].map((k) => (shots[k]?.[v] ? `<figure><div style="aspect-ratio:${w}/${h}"><img src="${img(shots[k][v])}" alt="${k === 'before' ? 'Before' : 'After'}, ${v === 'desk' ? 'desk' : 'phone'} size"></div><figcaption>${k === 'before' ? 'Before' : 'After'}</figcaption></figure>` : '')).join('')}</div>`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><style>
:root{color-scheme:light dark;--g:light-dark(#f4f4f2,#141414);--i:light-dark(#1a1a19,#ecece9);--q:light-dark(#5d5d59,#a3a39e);--l:light-dark(#d7d7d3,#343432)}
*{box-sizing:border-box}body{margin:0;background:var(--g);color:var(--i);font:17px/1.5 system-ui,sans-serif;padding:clamp(24px,5vw,72px)}main{max-width:1160px;margin:auto}
h1{font-size:clamp(32px,5vw,56px);line-height:1.05;letter-spacing:-.025em;margin:0 0 clamp(28px,4vw,56px);max-width:18ch;text-wrap:balance}
.pair{display:grid;grid-template-columns:1fr 1fr;gap:clamp(12px,2vw,28px);margin-bottom:28px}.phone{max-width:640px}figure{margin:0}figure div{overflow:hidden;border-radius:4px;background:#fff}img{display:block;width:100%}.phone img{width:128.2%;max-width:none}figcaption{color:var(--q);padding-top:8px}
table{border-collapse:collapse;width:100%;margin-top:48px;font-variant-numeric:tabular-nums}th,td{text-align:right;padding:9px 0 9px 24px;font-weight:400}th:first-child{text-align:left;padding-left:0}thead th{color:var(--q)}tbody tr:first-child th{font-weight:600;padding-top:32px}tbody tr:not(:first-child){border-top:1px solid var(--l)}
td b{font-weight:650}td span{color:var(--q)}.note{color:var(--q);max-width:30em;margin-top:40px}@media(max-width:560px){th,td{padding-left:12px}}
</style></head><body><main><h1>${esc(title)}</h1>${pair('desk', 1440, 900)}${pair('phone', 390, 844)}
<table><thead><tr><th scope="col">Measured</th><th scope="col">Before</th><th scope="col">After</th></tr></thead>${groups.map((g) => `<tbody><tr><th colspan="3" scope="colgroup">${esc(g)}</th></tr>${r.filter((x) => x.group === g).map((x) => `<tr><th scope="row">${esc(x.name)}</th><td><span>${x.before} ${x.unit}</span></td><td>${x.better ? `<b>${x.after} ${x.unit}</b>` : `${x.after} ${x.unit}`}${x.better === false ? ' <span>(worse)</span>' : ''}</td></tr>`).join('')}</tbody>`).join('')}</table>
<p class="note">${NOTE}</p></main></body></html>\n`;
}

/** Measure two versions. With `out`, also writes the page. */
export async function proof(before, after, { out = null, title = 'Before and after' } = {}) {
  const dir = out ? mkdtempSync(join(tmpdir(), 'sn-proof-')) : null;
  try {
    const b = await measure(before, { shots: dir && join(dir, 'before') });
    const a = await measure(after, { shots: dir && join(dir, 'after') });
    const r = rows(b, a);
    if (out) writeFileSync(resolve(out), page(r, title, { before: b.shots, after: a.shots }));
    return { before, after, rows: r, better: r.filter((x) => x.better).length, worse: r.filter((x) => x.better === false).length, note: NOTE, out: out && resolve(out) };
  } finally { if (dir) rmSync(dir, { recursive: true, force: true }); }
}

export function report(p) {
  const w = Math.max(...p.rows.map((r) => r.name.length)); let g = '';
  return [...p.rows.flatMap((r) => { const head = r.group !== g ? ['', r.group] : []; g = r.group; return [...head, `  ${r.name.padEnd(w)}  ${`${r.before} ${r.unit}`.trim().padStart(10)}  →  ${`${r.after} ${r.unit}`.trim().padEnd(10)} ${r.better === null ? '' : r.better ? 'better' : 'worse'}`.trimEnd()]; }),
    '', `${p.better} better, ${p.worse} worse. ${p.note}`].join('\n').trimStart();
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const argv = process.argv.slice(2);
  const take = (n, d) => { const i = argv.indexOf(`--${n}`); return i >= 0 ? argv.splice(i, 2)[1] : d; };
  const out = take('out'), title = take('title'); const [before, after] = argv.filter((a) => !a.startsWith('--'));
  if (!after) { console.log('node proof.mjs <before> <after> [--out proof.html] [--title "…"] [--json]'); process.exitCode = 2; } else {
    try { const p = await proof(before, after, { out, title }); console.log(argv.includes('--json') ? JSON.stringify(p, null, 2) : report(p)); if (out && !argv.includes('--json')) console.log(`\nwrote ${out}`); } catch (e) { console.error(e.message); process.exitCode = e.code === 'ENOBROWSER' ? 3 : 2; }
  }
}
