/**
 * second-nature · logo/kit.mjs
 *
 * From a finished symbol and name to files somebody else can use.
 *
 *   lockup(symbol, name, { form })    the two together: beside or stacked, spaced from the capital height
 *   kit({ … })                        every file as { path: text | Buffer }: logos, icons, avatars, print, guide, README
 *   sheet(marks)                      an HTML page with every mark in the same conditions
 *   recall(mark, others)              an HTML page: five seconds, then find it in a line-up
 */
import { balance, fitCircle, outline } from '../../assets/logo.js';
import { contrast, onColor } from '../../assets/color.js';
import { readSVG, writeSVG, boxOf, toD, paint, png, ico, esc, inkOf } from './draw.mjs';
import { USUAL } from './usual.mjs';

const shift = (layers, k, x, y) => layers.map((l) => ({ ...l, points: undefined, subs: l.subs.map((s) => ({ start: [s.start[0] * k + x, s.start[1] * k + y], closed: s.closed, segments: s.segments.map(([t, ...v]) => [t, ...v.map((q, i) => q * k + (i % 2 ? y : x))]) })) }));
const dAll = (layers) => layers.map((l) => toD(l.subs, { decimals: 3 })).join('');
const r2 = (v) => +v.toFixed(2);

/**
 * Symbol and name together. The capital height is 100 units. `ratio` is the symbol's height against it, `space`
 * the gap in capital heights. Returns { layers, box, cap, clear, symbol, name }.
 */
export function lockup(symbolSource, nameSource, { form = 'beside', ratio = form === 'beside' ? 1.6 : 2.8, space = form === 'beside' ? 0.5 : 0.75 } = {}) {
  const s = typeof symbolSource === 'string' ? readSVG(symbolSource) : symbolSource, n = typeof nameSource === 'string' ? readSVG(nameSource) : nameSource, sb = boxOf(s.layers), nb = boxOf(n.layers), cap = n.cap || nb[3] - nb[1], base = n.baseline ?? nb[3], low = n.low ? (n.low + cap) / 2 : cap, k = 100 / cap;
  const words = shift(n.layers, k, -nb[0] * k, -base * k), wb = boxOf(words), height = 100 * ratio, m = height / (sb[3] - sb[1]), eye = balance(dAll(s.layers), 0, 0).centre; let symbol, x = 0;
  if (form === 'beside') { symbol = shift(s.layers, m, -sb[0] * m, -(low * k) / 2 - eye[1] * m); x = (sb[2] - sb[0]) * m + space * 100; } else { const middle = (wb[0] + wb[2]) / 2; symbol = shift(s.layers, m, middle - eye[0] * m, -100 - space * 100 - sb[3] * m); }
  const layers = [...symbol, ...(x ? shift(words, 1, x, 0) : words)]; return { layers, box: boxOf(layers), cap: 100, clear: 100, form, symbol: boxOf(symbol), name: boxOf(layers.slice(symbol.length)) };
}

/* ── Print ── */

/** One page, the size of the artwork at `mm` wide, with real curves. Black is 100% K; colours stay RGB for the printer to match. */
function pdf(layers, { mm = 100, flat = null, title = 'Logo' }) {
  const b = boxOf(layers), k = ((mm / 25.4) * 72) / (b[2] - b[0]), h = (b[3] - b[1]) * k, n = (v) => +v.toFixed(3), at = (v) => v.map((q, i) => n(i % 2 ? h - (q - b[1]) * k : (q - b[0]) * k)).join(' ');
  const body = layers.map((l) => `${flat === 'black' ? '0 0 0 1 k' : flat === 'white' ? '0 0 0 0 k' : `${[1, 3, 5].map((i) => n(parseInt(l.fill.slice(i, i + 2), 16) / 255)).join(' ')} rg`}\n${l.subs.map((s) => `${at(s.start)} m\n${s.segments.map(([t, ...v]) => `${at(v)} ${t === 'C' ? 'c' : 'l'}`).join('\n')}\nh`).join('\n')}\n${l.rule === 'evenodd' ? 'f*' : 'f'}`).join('\n');
  const objects = ['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [3 0 R] /Count 1 >>', `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${n((b[2] - b[0]) * k)} ${n(h)}] /Contents 4 0 R /Resources << >> >>`, `<< /Length ${Buffer.byteLength(body)} >>\nstream\n${body}\nendstream`, `<< /Title (${title.replace(/[^\x20-\x7e]|[()\\]/g, '')}) >>`];
  let out = '%PDF-1.4\n'; const at0 = objects.map((o, i) => { const p = out.length; out += `${i + 1} 0 obj\n${o}\nendobj\n`; return p; }), x = out.length; return `${out}xref\n0 6\n0000000000 65535 f \n${at0.map((p) => `${String(p).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size 6 /Root 1 0 R /Info 5 0 R >>\nstartxref\n${x}\n%%EOF\n`;
}

/* ── The kit ── */

/** A symbol on a square: inside a circle that takes `share` of the side, centred by eye. */
function tile(layers, size, { share, back, flat }) {
  const c = fitCircle(dAll(layers)), eye = balance(dAll(layers), 0, 0).centre, mid = [c.x * 0.6 + eye[0] * 0.4, c.y * 0.6 + eye[1] * 0.4], half = c.r / share; return png(paint(layers, { width: size, frame: [mid[0] - half, mid[1] - half, mid[0] + half, mid[1] + half], background: back, flat }), size);
}
const pad = (b, p) => [b[0] - p, b[1] - p, b[2] + p, b[3] + p];

/**
 * Every file. `symbol` and `name` are SVG sources (one of them may be missing); `small` is a simpler symbol for
 * 32 px and under; `back` is the colour behind app icons.
 */
export function kit({ symbol = null, name = null, small = null, title = 'Logo', back = '#ffffff', dark = '#111111', favicon = 'plain', contact = '' } = {}) {
  if (!symbol && !name) throw new Error('Give a symbol, a name, or both.');
  const files = {}, S = symbol && readSVG(symbol), N = name && readSVG(name), mark = S || N, tiny = small ? readSVG(small) : mark, versions = [];
  for (const [what, v] of [['symbol', S], ['name', N], ['small symbol', small && tiny]]) if (v && inkOf(v.layers).includes(0)) throw new Error(`The ${what} has light shapes lying on dark ones. Cut real holes first (cut() in assets/logo.js), or it cannot be printed in one colour.`);
  const add = (id, layers, use) => { const box = boxOf(layers), wide = box[2] - box[0], tall = box[3] - box[1]; versions.push({ id, layers, use, box }); for (const [c, flat] of [['colour', null], ['black', '#000000'], ['white', '#ffffff']]) { files[`logo/${id}-${c}.svg`] = writeSVG(layers, { frame: box, title, flat }); const w = 2048, h = Math.max(1, Math.round((w * tall) / wide)), scale = Math.min(1, 2048 / h), W = Math.round(w * scale), H = Math.round(h * scale); files[`logo/${id}-${c}.png`] = png(paint(layers, { width: W, height: H, frame: box, flat, fine: 4 }), W, H); } files[`print/${id}-colour.pdf`] = pdf(layers, { title }); files[`print/${id}-black.pdf`] = pdf(layers, { flat: 'black', title }); files[`print/${id}-white.pdf`] = pdf(layers, { flat: 'white', title }); };
  if (S) add('symbol', S.layers, 'where the name is already there: avatars, app icons, a corner'); if (N) add('name', N.layers, 'headers and documents, where there is width');
  const both = S && N ? { beside: lockup(S, N), stacked: lockup(S, N, { form: 'stacked' }) } : null; if (both) { add('beside', both.beside.layers, 'the first choice: signs, headers, first meetings'); add('stacked', both.stacked.layers, 'square and tall spaces'); }
  // Icons. The colours of the mark stay if each can be seen on the tile, otherwise it turns to one that can.
  const holds = mark.layers.every((l) => contrast(l.fill, back) >= 3), flat = holds ? null : onColor(back), t = tiny.layers, m = mark.layers, darkHolds = t.every((l) => contrast(l.fill, dark) >= 3);
  // Safari ignores the colour scheme inside an SVG icon (WebKit bug 309949, open in December 2026), so a dark mark needs a tile there.
  if (!['plain', 'tile'].includes(favicon)) throw new Error('--favicon is plain or tile.');
  const onTile = favicon === 'tile', tb = boxOf(t), ts = Math.max(tb[2] - tb[0], tb[3] - tb[1]), tp = ts * 0.14, tw = ts + 2 * tp, small3 = onTile ? { share: 0.86, back, flat } : { share: 1, back: null, flat: null };
  files['icons/favicon.svg'] = onTile ? writeSVG(t, { square: true, pad: tp, flat, before: `<rect width="${r2(tw)}" height="${r2(tw)}" rx="${r2(tw * 0.2)}" fill="${back}"/>` }) : writeSVG(t, { square: true, pad: 0, ...(darkHolds ? {} : { style: '@media (prefers-color-scheme:dark){path{fill:#fff}}' }) });
  files['icons/favicon.ico'] = ico([16, 32, 48].map((size) => ({ size, data: tile(t, size, small3) }))); files['icons/icon-96.png'] = tile(t, 96, small3);
  files['icons/apple-touch-icon.png'] = tile(m, 180, { share: 0.72, back, flat }); for (const n of [192, 512]) files[`icons/icon-${n}.png`] = tile(m, n, { share: 0.78, back, flat }); files['icons/icon-maskable-512.png'] = tile(m, 512, { share: 0.62, back, flat }); files['icons/app-icon-1024.png'] = tile(m, 1024, { share: 0.68, back, flat }); files['icons/android-foreground-432.png'] = tile(m, 432, { share: 0.56, back: null, flat }); files['icons/android-monochrome-432.png'] = tile(m, 432, { share: 0.56, back: null, flat: '#000000' });
  files['icons/site.webmanifest'] = `${JSON.stringify({ name: title, short_name: title.slice(0, 12), icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }, { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] }, null, 2)}\n`;
  files['icons/head.html'] = '<link rel="icon" href="/favicon.ico" sizes="32x32">\n<link rel="icon" href="/favicon.svg" type="image/svg+xml">\n<link rel="icon" href="/icon-96.png" type="image/png" sizes="96x96">\n<link rel="apple-touch-icon" href="/apple-touch-icon.png">\n<link rel="manifest" href="/site.webmanifest">\n';
  files['social/avatar-1024.png'] = tile(m, 1024, { share: 0.68, back, flat }); { const l = both?.beside.layers || m, b = boxOf(l), w = b[2] - b[0], h = b[3] - b[1], k = Math.max(w / 720, h / 260), mid = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]; files['social/link-preview-1200x630.png'] = png(paint(l, { width: 1200, height: 630, frame: [mid[0] - 600 * k, mid[1] - 315 * k, mid[0] + 600 * k, mid[1] + 315 * k], background: back, flat }), 1200, 630); }
  { const b = fitCircle(dAll(m)), k = 180 / b.r; files['social/email-bimi.svg'] = `<svg xmlns="http://www.w3.org/2000/svg" version="1.2" baseProfile="tiny-ps" width="512" height="512" viewBox="0 0 512 512"><title>${esc(title)}</title><rect width="512" height="512" fill="${back}"/>${m.map((l) => `<path fill="${flat || l.fill}"${l.rule === 'evenodd' ? ' fill-rule="evenodd"' : ''} d="${toD(l.subs, { k, x: 256 - b.x * k, y: 256 - b.y * k })}"/>`).join('')}</svg>\n`; }
  const colours = [...new Set([...(S?.layers || []), ...(N?.layers || [])].map((l) => l.fill))]; files['guide.html'] = guide({ title, versions, both, colours, back, dark, mark }); files['README.md'] = readme({ title, versions, small: !!small, pale: !darkHolds && !onTile, contact, files: Object.keys(files) }); return files;
}

function readme({ title, versions, small, pale, contact, files }) {
  return `# ${title}: logo files

Which file do I need?

| You want to | Use |
| --- | --- |
${versions.map((v) => `| ${v.id === 'symbol' ? 'Put the symbol alone somewhere' : v.id === 'name' ? 'Show the name alone' : v.id === 'beside' ? 'Show the whole logo in a wide space' : 'Show the whole logo in a square or tall space'} | \`logo/${v.id}-colour.svg\`: ${v.use} |`).join('\n')}
| Put it on a dark or busy background | the \`-white\` version of the same file |
| Print in one ink, stamp, engrave, embroider | the \`-black\` file in \`print/\` |
| Send it to a printer or a sign maker | the PDF in \`print/\`. Black is 100% K. Agree the colour from a printed sample |
| Set up a website | everything in \`icons/\` goes in the site's root; paste \`icons/head.html\` into the page head |
| Change a profile picture | \`social/avatar-1024.png\`: it survives a round crop |
| Show the logo beside your email | \`social/email-bimi.svg\`, once the domain has DMARC and a certificate |
| Submit an app | \`icons/app-icon-1024.png\` (square on purpose: the system rounds it) and the two \`android-\` layers |
| Use it in a document or slides | the PNG in \`logo/\`, 2048 px on its longer side, no background |

SVG first wherever it is accepted: it is sharp at every size.${small ? ' At 32 px and under the icons use a simpler drawing on purpose.' : ''}${pale ? '\n\nThe favicon turns white on dark tabs in Chrome and Firefox. Safari does not follow (December 2026), so on a dark tab it stays dark there. Ask for the tile version if that matters.' : ''}

Leave clear space round it, keep it above its smallest size, and do not redraw, stretch, recolour or outline it. \`guide.html\` shows each of these.

Not done here: a trademark search, a printed proof, and a test with the people it is for.
${contact ? `\nQuestions: ${contact}\n` : ''}
${files.length + 1} files.
`;
}

const inline = (layers, { flat = null, frame = boxOf(layers), style = '', cls = '' } = {}) => writeSVG(layers, { frame, flat }).replace('<svg', `<svg${cls ? ` class="${cls}"` : ''}${style ? ` style="${style}"` : ''}`).trim();
const HEAD = (title, css) => `<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><style>*{box-sizing:border-box}body{margin:0;font:15px/1.5 system-ui,sans-serif;color:#1b1b1b;background:#fff;-webkit-font-smoothing:antialiased}h1,h2,p,ul,figure{margin:0}svg{display:block}${css}</style></head><body>`;

/** One page of rules, drawn from the marks themselves. */
function guide({ title, versions, both, colours, back, dark, mark }) {
  const main = versions.find((v) => v.id === 'beside') || versions[0], b = main.box, clear = both ? 100 : (b[3] - b[1]) / 2, big = pad(b, clear), w = big[2] - big[0], h = big[3] - big[1], black = (o) => inline(main.layers, { flat: '#000000', ...o });
  const wrong = [['Stretched', 'transform:scaleX(1.35)'], ['Tilted', 'transform:rotate(-9deg)'], ['Outlined', 'fill:none;stroke:#000;stroke-width:2.5'], ['Faded', 'opacity:.25'], ['With a shadow', 'filter:drop-shadow(3px 4px 3px #0008)']];
  return `${HEAD(`${title}: how to use the logo`, `main{max-width:1080px;margin:0 auto;padding:72px 32px 96px}h1{font-size:15px;font-weight:600;margin-bottom:72px}h2{font-size:15px;font-weight:600}section{display:grid;grid-template-columns:220px 1fr;gap:16px 40px;padding:40px 0;border-top:1px solid #0002}section p{color:#555;max-width:34em}.on{padding:clamp(24px,6vw,72px);display:grid;place-items:center}.on svg{width:min(100%,520px);max-height:320px}.row{display:flex;flex-wrap:wrap;gap:24px 40px;align-items:flex-end}.row figure{display:grid;gap:12px}.row figcaption{font-size:13px;color:#555}.wrong{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:32px}.wrong figure{display:grid;gap:16px}.wrong div{height:88px;display:grid;place-items:center;overflow:hidden}.wrong svg{width:112px;max-height:72px;overflow:visible}.sw{display:flex;flex-wrap:wrap;gap:24px}.sw i{display:block;width:120px;height:72px;margin-bottom:8px;box-shadow:inset 0 0 0 1px #0001}@media(max-width:720px){section{grid-template-columns:1fr}main{padding:32px 20px}h1{margin-bottom:32px}}`)}
<main><h1>${esc(title)}</h1>
<div class="on" style="background:${back};margin-bottom:56px">${inline(main.layers, { flat: main.layers.every((l) => contrast(l.fill, back) >= 3) ? null : onColor(back) })}</div>
<section><div><h2>Versions</h2></div><div class="row">${versions.map((v) => { const W = v.box[2] - v.box[0], H = v.box[3] - v.box[1], t = v.id === 'stacked' ? 128 : v.id === 'symbol' ? 88 : v.id === 'beside' ? 72 : 44, k = Math.min(1, 380 / ((W / H) * t)); return `<figure>${inline(v.layers, { style: `height:${r2(t * k)}px;width:${r2((W / H) * t * k)}px` })}<figcaption>${esc(v.id === 'beside' ? 'Side by side' : v.id[0].toUpperCase() + v.id.slice(1))}: ${esc(v.use)}</figcaption></figure>`; }).join('')}</div></section>
<section><div><h2>Clear space</h2><p>${both ? 'The height of a capital letter' : 'Half its own height'} on every side. Nothing enters it: no text, no edge, no other logo.</p></div><svg viewBox="${big.map(r2)[0]} ${r2(big[1])} ${r2(w)} ${r2(h)}" style="width:min(100%,560px)"><rect x="${r2(big[0])}" y="${r2(big[1])}" width="${r2(w)}" height="${r2(h)}" fill="#f1f1f1"/><rect x="${r2(b[0])}" y="${r2(b[1])}" width="${r2(b[2] - b[0])}" height="${r2(b[3] - b[1])}" fill="#fff"/>${main.layers.map((l) => `<path fill="${l.fill}"${l.rule === 'evenodd' ? ' fill-rule="evenodd"' : ''} d="${toD(l.subs)}"/>`).join('')}</svg></section>
<section><div><h2>Smallest size</h2><p>Below these, use the symbol, or nothing.</p></div><div class="row">${[...versions].sort((p, q) => (q.box[2] - q.box[0]) / (q.box[3] - q.box[1]) - (p.box[2] - p.box[0]) / (p.box[3] - p.box[1])).map((v) => { const ratio = (v.box[2] - v.box[0]) / (v.box[3] - v.box[1]), H = v.id === 'symbol' ? 16 : v.id === 'stacked' ? 48 : v.id === 'beside' ? 20 : 12; return `<figure>${inline(v.layers, { style: `height:${H}px;width:${r2(H * ratio)}px` })}<figcaption>${v.id}: ${H} px high, ${r2(Math.max(4, H * 0.3))} mm in print</figcaption></figure>`; }).join('')}</div></section>
<section><div><h2>Colour</h2><p>These values are for screens. Agree print colours from a sample.</p></div><div class="sw">${colours.map((c) => `<div><i style="background:${c}"></i>${c}</div>`).join('')}<div><i style="background:${back}"></i>${back} behind it</div></div></section>
<section><div><h2>Backgrounds</h2><p>In colour on light and even grounds. In white on dark ones and on photographs. In black where there is one ink.</p></div><div class="row"><div class="on" style="background:#fff;box-shadow:inset 0 0 0 1px #0001;width:240px">${inline(main.layers)}</div><div class="on" style="background:${dark};width:240px">${inline(main.layers, { flat: '#ffffff' })}</div><div class="on" style="background:#e9e9e9;width:240px">${black()}</div></div></section>
<section><div><h2>Leave it as it is</h2></div><div class="wrong">${wrong.map(([n, s]) => `<figure><div>${black({ style: s })}</div><figcaption>${n}</figcaption></figure>`).join('')}</div></section>
</main></body></html>\n`;
}

/* ── Looking at it ── */

/** Every mark in the same conditions. `marks`: [{ name, source, report }], `rivals`: [{ name, source }]. */
export function sheet(marks, { title = 'Marks, side by side', word = '', rivals = [] } = {}) {
  const all = marks.map((m) => ({ ...m, layers: readSVG(m.source).layers })).map((m) => ({ ...m, flat: !inkOf(m.layers).includes(0) })), square = (l) => { const b = boxOf(l), s = Math.max(b[2] - b[0], b[3] - b[1]) / 2, c = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]; return [c[0] - s, c[1] - s, c[0] + s, c[1] + s]; }, at = (m, px, o = {}) => inline(m.layers, { frame: square(m.layers), ...o, flat: m.flat ? o.flat ?? null : null, style: `width:${px}px;height:${px}px;${o.style || ''}` }), round = (m, px, share, o) => { const c = fitCircle(dAll(m.layers)), h = c.r / share; return inline(m.layers, { frame: [c.x - h, c.y - h, c.x + h, c.y + h], ...o, flat: m.flat ? o?.flat ?? null : null, style: `width:${px}px;height:${px}px` }); };
  const STEMS = 'Ashby Barlow Corwin Denby Elmore Farrow Gorton Hadley Ingram Jarvis Kendal Lowther Marlow Norwood Orton Penrose Quill Radley Selby Thorley Upton Varley Weston Xander Yarrow Zeller'.split(' '), stem = STEMS[(String(word || 'S').toUpperCase().match(/[A-Z]/)?.[0] || 'S').charCodeAt(0) - 65];
  let all_ = all; const row = (name, note, cell) => `<tr><th><b>${name}</b>${note ? `<span>${note}</span>` : ''}</th>${all_.map((m) => `<td>${cell(m)}</td>`).join('')}</tr>`, others = rivals.map((r) => ({ ...r, layers: readSVG(r.source).layers, flat: true })).map((r) => ({ ...r, flat: !inkOf(r.layers).includes(0) }));
  return `${HEAD(title, `body{padding:40px clamp(16px,4vw,56px) 80px}h1{font-size:20px;font-weight:600;margin-bottom:32px}.wrap{overflow-x:auto}.wrap+.wrap{margin-top:64px}table{border-collapse:collapse}th{text-align:left;font-weight:400;width:200px;min-width:160px;padding:24px 32px 24px 0;vertical-align:middle}th b{display:block;font-weight:600}th span{font-size:13px;color:#666}td{padding:24px 28px;min-width:260px;border-left:1px solid #0001}tr+tr{border-top:1px solid #0001}.s{display:flex;gap:20px;align-items:center}.b{padding:20px;display:inline-grid}.tab{display:inline-flex;gap:8px;align-items:center;background:#fff;border-radius:8px 8px 0 0;padding:8px 40px 8px 12px;font-size:12px}.tabs{background:#dfe1e5;padding:8px 8px 0;display:inline-block;border-radius:6px 6px 0 0}.home{display:grid;grid-template-columns:repeat(3,60px);gap:18px;background:#8d99a8;padding:18px;border-radius:14px;width:max-content}.home i{width:60px;height:60px;border-radius:14px;background:#fff3}.home i.me{background:#fff;display:grid;place-items:center;overflow:hidden}.head{display:flex;gap:12px;align-items:center;border-bottom:1px solid #0002;padding:12px 0;font-weight:600;width:300px}ul{list-style:none;padding:0;font-size:13px;max-width:320px;display:grid;gap:8px}li.fail{color:#b3261e}li.warn{color:#7a5200}li.ok{color:#555}`)}
<h1>${esc(title)}</h1>${Array.from({ length: Math.ceil(all.length / 3) }, (_, part) => { all_ = all.slice(part * 3, part * 3 + 3); return `<div class="wrap"><table>
${row('Large', '', (m) => `${at(m, 200)}<p style="margin-top:16px;font-size:13px">${esc(m.name)}</p>`)}
${row('Small', '64, 32, 24 and 16 px', (m) => `<div class="s">${[64, 32, 24, 16].map((n) => at(m, n)).join('')}</div>`)}
${row('Black, then white', 'No colour to help', (m) => `<div class="s"><div class="b">${at(m, 88, { flat: '#000000' })}</div><div class="b" style="background:#111">${at(m, 88, { flat: '#ffffff' })}</div></div>`)}
${row('Blurred', 'What is left when nobody is looking', (m) => at(m, 110, { flat: '#000000', style: 'filter:blur(6px)' }))}
${row('16 px, enlarged', 'The real pixels: is each part still a part?', (m) => { const n = 16, v = paint(readSVG(m.source).layers, { width: n, ink: true }); return `<svg viewBox="0 0 ${n} ${n}" width="128" height="128" shape-rendering="crispEdges">${[...v].map((a, i) => (a > 0.02 ? `<rect x="${i % n}" y="${Math.floor(i / n)}" width="1" height="1" fill-opacity="${a.toFixed(2)}"/>` : '')).join('')}</svg>`; })}
${row('In a tab', '', (m) => `<div class="tabs"><div class="tab">${at(m, 16)}<span>${esc(word || m.name)}</span></div></div>`)}
${row('In a round crop', 'Profile pictures', (m) => `<div class="s"><div style="border-radius:50%;overflow:hidden;background:#f0f0f0">${round(m, 96, 0.68, {})}</div><div style="border-radius:50%;overflow:hidden;background:#f0f0f0">${round(m, 36, 0.68, {})}</div></div>`)}
${row('On a home screen', '', (m) => `<div class="home">${Array.from({ length: 6 }, (_, i) => (i === 4 ? `<i class="me">${round(m, 60, 0.7, {})}</i>` : '<i></i>')).join('')}</div>`)}
${row('In a header', '', (m) => `<div class="head">${at(m, 24)}<span>${esc(word || m.name)}</span></div>`)}
${word ? row('Under other names', 'If it fits these as well, it belongs to nobody', (m) => ['Dental', 'Insurance', 'Fitness'].map((t) => `<div class="head">${at(m, 24)}<span>${stem} ${t}</span></div>`).join('')) : ''}
${row('Mirrored', 'Faults show up backwards', (m) => at(m, 88, { style: 'transform:scaleX(-1)' }))}
${others.length ? row('With its neighbours', others.map((o) => esc(o.name)).join(', '), (m) => { const l = [...others]; l.splice(Math.ceil(l.length / 2), 0, m); return `<div style="display:grid;grid-template-columns:repeat(4,44px);gap:20px">${l.slice(0, 16).map((o) => at(o, 44, { flat: '#000000' })).join('')}</div>`; }) : ''}
${all_.some((m) => m.report) ? row('Measured', '', (m) => `<ul>${(m.report?.found || []).map((f) => `<li class="${f.level}">${esc(f.say)}</li>`).join('')}</ul>`) : ''}
</table></div>`; }).join('')}</body></html>\n`;
}

/** Five seconds with the mark, a pause, then a line-up. Results stay on the page. */
export function recall(source, others = [], { title = 'Do you remember it?', closest = [] } = {}) {
  const own = readSVG(source).layers, plain = (layers) => { const b = boxOf(layers), s = Math.max(b[2] - b[0], b[3] - b[1]) / 2, c = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]; return inline(layers, { frame: [c[0] - s, c[1] - s, c[0] + s, c[1] + s], flat: inkOf(layers).includes(0) ? null : '#000000' }); }, list = others.map((o) => ({ name: o.name, svg: plain(readSVG(o.source).layers) }));
  for (const id of closest) { if (list.length >= 5) break; const u = USUAL.find((x) => x.id === id); if (u) list.push({ name: u.name, svg: plain(readSVG(`<svg viewBox="0 0 1000 1000"><path d="${outline(u.shape(), { detail: 160 }).d}"/></svg>`).layers) }); }
  for (const u of USUAL) { if (list.length >= 5) break; if (!closest.includes(u.id)) list.push({ name: u.name, svg: plain(readSVG(`<svg viewBox="0 0 1000 1000"><path d="${outline(u.shape(), { detail: 160 }).d}"/></svg>`).layers) }); }
  const all = [{ name: 'this mark', own: true, svg: plain(own) }, ...list.slice(0, 7)];
  return `${HEAD(title, 'body{min-height:100vh;display:grid;place-items:center;padding:24px}main{width:min(100%,640px);display:grid;gap:32px;justify-items:center;text-align:center}button{font:inherit;padding:12px 20px;border:1px solid #1b1b1b;background:#fff;color:inherit;border-radius:8px;min-height:44px;cursor:pointer}button:focus-visible{outline:3px solid #2563eb;outline-offset:3px}.one svg{width:240px;height:240px}.line{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:16px;width:100%}.line button{border-color:#0002;aspect-ratio:1;display:grid;place-items:center}.line svg{width:72px;height:72px}textarea{font:inherit;width:100%;min-height:96px;padding:12px;border:1px solid #767676;border-radius:8px}pre{white-space:pre-wrap;text-align:left;font:13px/1.6 ui-monospace,monospace;width:100%;margin:0}')}
<main aria-live="polite"></main><script>
const marks=${JSON.stringify(all).replace(/</g, '\\u003c')},main=document.querySelector('main'),log=[];
const show=(h)=>{main.innerHTML=h;main.querySelector('button,textarea')?.focus()};
const start=()=>{show('<p>You will see a mark for five seconds.</p><button>Show it</button>'+(log.length?'<pre>'+log.map((l,i)=>(i+1)+'. '+l).join('\\n').replace(/</g,'&lt;')+'</pre>':''));main.querySelector('button').onclick=()=>{show('<div class="one">'+marks[0].svg+'</div>');setTimeout(ask,5000)}};
const ask=()=>{show('<label for="t">What did you see? Describe it, or draw it on paper.</label><textarea id="t"></textarea><button>Next</button>');main.querySelector('button').onclick=()=>pick(main.querySelector('textarea').value.trim())};
const pick=(said)=>{const l=marks.map((m,i)=>({i,r:Math.random()})).sort((a,b)=>a.r-b.r);show('<p>Which one was it?</p><div class="line">'+l.map((x,k)=>'<button aria-label="Mark '+(k+1)+'" data-i="'+x.i+'">'+marks[x.i].svg+'</button>').join('')+'</div>');main.querySelectorAll('.line button').forEach(b=>b.onclick=()=>{const m=marks[+b.dataset.i];log.push((m.own?'found it':'chose '+m.name)+(said?': "'+said+'"':''));start()})};
start();
</script></body></html>\n`;
}
