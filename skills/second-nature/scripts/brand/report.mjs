/**
 * second-nature · brand/report.mjs
 *
 * One readable page from a scan: what of the old brand is left and where, what is nearly right, and the evidence.
 *
 *   report(inventory, masters)   an HTML page with nothing to load
 *   sentence(inventory)          the first line: what a person needs if they read nothing else
 *
 * The page itself is black on white. All colour in it is evidence: the swatches, the marks and the pictures.
 */
import { crop, encodePNG, resize } from '../eye/raster.mjs';
import { esc, writeSVG } from '../logo/draw.mjs';
import { contrast } from '../../assets/color.js';
import { dateSay } from './guide.mjs';

const plural = (n, one, many = `${one}s`) => `${n.toLocaleString('en-GB')} ${n === 1 ? one : many}`, human = (s) => String(s || '').replace(/[_-]+/g, ' '), often = (n) => (n === 1 ? 'once' : n === 2 ? 'twice' : `${n.toLocaleString('en-GB')} times`);
export function sentence(r) {
  const old = r.places.filter((p) => p.old).length, all = r.places.length, near = r.colours.filter((c) => c.status === 'near').length; if (!all) return 'Nothing could be read.';
  if (old) return old === all ? (all === 1 ? 'The old brand is still here.' : `The old brand is still in ${all === 2 ? 'both' : `all ${all}`} places.`) : `The old brand is still in ${old} of ${all} places.`;
  if (r.counts.fail) return `No trace of the old brand, and ${plural(r.counts.fail, 'thing')} that ${r.counts.fail === 1 ? 'is' : 'are'} not right.`; return near ? 'No trace of the old brand, and some colours are not quite right.' : 'No trace of the old brand.';
}
const WORD = { fail: 'Wrong', look: 'Look', 'not read': 'Not read', excused: 'Allowed' }, shotWidth = 760, MOST = 14;

/** A page's picture, small enough to send, cut below the last thing that was found. */
function picture(p) {
  if (!p.image) return null; const { width, height } = p.image, low = Math.max(900, ...p.findings.filter((f) => f.box).map((f) => f.box[1] + f.box[3] + 60)), h = Math.min(height, low, 3200), k = Math.min(1, shotWidth / width), cut = h < height ? crop(p.image, 0, 0, width, h) : p.image, small = k < 1 ? resize(cut, Math.round(width * k), Math.round(h * k)) : cut; return { src: `data:image/png;base64,${encodePNG(small).toString('base64')}`, width, height: h, cut: h < height };
}
const quote = (t) => (t && typeof t === 'object' ? `<q>${esc(t.before)}<mark>${esc(t.hit)}</mark>${esc(t.after)}</q>` : '');

export function report(r, masters = []) {
  const groups = [['old', 'The old brand’s'], ['near', 'Nearly right'], ['other', 'Not in the file'], ['on', 'Right']], file = (id) => masters.find((m) => m.id === id)?.file || id, places = (list) => { const u = [...new Set(list)]; return u.length > 3 ? `${u.slice(0, 2).map(esc).join(', ')} and ${u.length - 2} more` : u.map(esc).join(', '); };
  const swatch = (c) => { const edge = contrast(c.hex, '#ffffff') < 1.35 ? ' edge' : ''; return c.status === 'near' ? `<div class="pair${edge}"><i style="background:${c.hex}"></i><i style="background:${c.right}"></i></div>` : `<div class="pair one${edge}"><i style="background:${c.hex}"></i></div>`; };
  const colours = groups.map(([k, name]) => { const all = r.colours.filter((c) => c.status === k || (k === 'on' && c.status === 'mix')); if (!all.length) return ''; const some = all.slice(0, k === 'on' ? 8 : 16); return `<div class="set"><h3>${name}</h3><ul class="chips">${some.map((c) => `<li>${swatch(c)}<b class="n">${c.hex}</b><span>${k === 'near' ? `${esc(human(c.name))} is ${c.right}` : k === 'on' ? esc(human(c.name)) : ''}</span><span>${c.share && !c.uses.some((u) => u !== 'a flat area') ? 'in a picture' : often(c.n)}</span></li>`).join('')}</ul>${all.length > some.length ? `<p class="small">And ${all.length - some.length} more, in the data.</p>` : ''}</div>`; }).join('');
  const marks = masters.filter((m) => m.layers).map((m) => ({ m, hit: r.marks.find((x) => x.id === m.id) })).sort((a, b) => (b.m.old ? 1 : 0) - (a.m.old ? 1 : 0) || (b.hit?.n || 0) - (a.hit?.n || 0)), dark = (m) => m.background === 'dark-bg' || m.fills.every((f) => contrast(f, '#ffffff') < 1.6);
  const marksHTML = marks.length ? `<ul class="marks">${marks.map(({ m, hit }) => `<li${hit ? '' : ' class="none"'}><div class="art${dark(m) ? ' dark' : ''}">${writeSVG(m.layers, { frame: m.box, title: '' }).trim()}</div><div><b>${hit ? `Seen ${often(hit.n)}` : 'Not seen'}</b><span>${m.old ? 'Retired' : 'Current'}: ${esc(m.file)}</span>${hit ? `<span>${places(hit.places)}</span>` : ''}</div></li>`).join('')}</ul>` : '<p>No mark in the brand file could be read as a drawing.</p>';
  const drawn = r.faces.filter((f) => f.chars), total = drawn.reduce((a, f) => a + f.chars, 0) || 1, faceWord = { on: 'Right', old: 'The old brand’s', 'stand-in': 'Stand-in', other: 'Not in the file', 'not read': 'Not read' };
  const faces = drawn.length ? `<table><thead><tr><th>Drawn in</th><th>Asked for</th><th class="r">Letters</th><th>Share</th><th></th></tr></thead><tbody>${drawn.slice(0, 12).map((f) => `<tr><td><b>${esc(f.drawn || 'unknown')}</b></td><td>${esc(f.asked)}</td><td class="r n">${f.chars.toLocaleString('en-GB')}</td><td><i class="bar${f.status === 'old' || f.status === 'other' ? ' full' : ''}" style="width:${Math.max(1, (f.chars / total) * 100).toFixed(1)}%"></i></td><td>${faceWord[f.status] || ''}</td></tr>`).join('')}</tbody></table>` : '<p>No page was opened in a browser, so nobody knows which typefaces are really drawn.</p>';
  const names = r.names.length ? `<ul class="names">${r.names.map((n) => `<li><div><b>${esc(n.term)}</b><span>${often(n.n)}, in ${places(n.places)}</span></div>${quote(n.text)}</li>`).join('')}</ul>` : '<p>The old name was not found.</p>';
  // Place by place. Numbers join the list to the picture.
  const order = { fail: 0, look: 1, 'not read': 2, excused: 3 }, busy = r.places.filter((p) => p.findings.length).sort((a, b) => b.old - a.old || b.findings.filter((f) => f.level === 'fail').length - a.findings.filter((f) => f.level === 'fail').length), clean = r.places.filter((p) => !p.findings.length); let shots = 0;
  const sheet = (p) => {
    const list = [...p.findings].sort((a, b) => order[a.level] - order[b.level]), shot = shots < MOST ? picture(p) : null; if (shot) shots++; const at = (v, all) => `${((v / all) * 100).toFixed(3)}%`, put = (f) => { const [x, y, w, h] = f.box, g = 3; return `left:${at(Math.max(0, x - g), shot.width)};top:${at(Math.max(0, y - g), shot.height)};width:${at(Math.min(w + 2 * g, shot.width - Math.max(0, x - g)), shot.width)};height:${at(Math.min(h, shot.height - y) + 2 * g, shot.height)}`; };
    // A number stands to the left of its box, never on what it points at, and never on another number
    const one = shot ? (26 * shot.width) / 660 : 0, tags = [], small = list.filter((f) => f.box && f.box[2] * f.box[3] < (shot ? shot.width * shot.height : 0) / 30).map((f) => f.box), place = (own) => { const [x, y, w, h] = own, tries = []; for (let i = 0; i < 12; i++) tries.push([x - 6 - one * (i + 1), y - 4], ...(i < 6 ? [[x + w + 6 + one * i, y - 4], [x + one * i, y + h + 5], [x + one * i, y - one - 5]] : [])); const free = ([px, py]) => px >= 0 && py >= 0 && px + one <= shot.width && py + one <= shot.height && !tags.some(([a, b]) => Math.abs(a - px) < one && Math.abs(b - py) < one) && !small.some(([a, b, c, d]) => px < a + c && px + one > a && py < b + d && py + one > b), [px, py] = tries.find(free) || [Math.max(0, x), Math.max(0, y)]; tags.push([px, py]); return `left:${at(px, shot.width)};top:${at(py, shot.height)}`; };
    const on = shot ? list.map((f, i) => [f, i]).filter(([f]) => f.box && f.box[1] < shot.height && f.box[2] >= 1) : [], boxes = on.map(([f]) => `<i class="box ${f.level.replace(' ', '-')}" style="${put(f)}"></i>`).join('') + on.map(([f, i]) => `<a class="num ${f.level.replace(' ', '-')}" href="#${id(p, i)}" style="${place(f.box)}">${i + 1}</a>`).join('');
    return `<article${shot ? '' : ' class="bare"'}><header><h3>${esc(p.target)}</h3><p>${p.title && p.title !== p.target ? `${esc(p.title)}. ` : ''}${p.old ? '' : p.findings.some((f) => f.level === 'excused' && /-old$/.test(f.id)) ? 'The old brand is here by permission. ' : 'Nothing of the old brand. '}${p.note ? esc(p.note) : ''}</p></header>${shot ? `<div class="shot"><div class="frame"><img src="${shot.src}" alt="The page ${esc(p.target)} with what was found on it" width="${shotWidth}" height="${Math.round((shot.height / shot.width) * shotWidth)}">${boxes}</div>${shot.cut ? '<p class="small">The page goes on. Nothing was found below.</p>' : ''}</div>` : ''}<ol>${list.map((f, i) => `<li id="${id(p, i)}" class="${f.level.replace(' ', '-')}"><span class="num">${i + 1}</span><div><em>${WORD[f.level]}</em> ${f.hex && f.id.startsWith('colour') ? `<i class="dot" style="background:${f.hex}"></i>${f.right && f.level !== 'excused' && f.id === 'colour-near' ? `<i class="dot" style="background:${f.right}"></i>` : ''}` : ''}${esc(f.say)}${f.level === 'excused' ? ` <span class="fix">An exception covers it${f.until ? ` until ${dateSay(f.until)}` : ''}: ${esc(f.exception)}.</span>` : f.fix ? ` <span class="fix">${esc(f.fix.replace(/^Allowed until [^.]*\. ?/, ''))}</span>` : ''}${quote(f.text)}${f.lines?.length ? `<span class="small">Line ${f.lines.join(', ')}</span>` : ''}</div></li>`).join('')}</ol></article>`;
  };
  const fails = r.counts.fail, rest = [fails ? `${plural(fails, 'thing')} ${fails === 1 ? 'is' : 'are'} wrong` : 'Nothing is certainly wrong', r.counts.look ? `${r.counts.look} ${r.counts.look === 1 ? 'needs' : 'need'} a person to look` : null, r.counts.excused ? `${r.counts.excused} ${r.counts.excused === 1 ? 'is' : 'are'} allowed by an exception` : null, r.counts['not read'] ? `${r.counts['not read']} could not be read` : null].filter(Boolean);
  const left = [...Object.entries(r.left), ...Object.entries(r.passed)];
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(r.brand.title)}: what is in use, ${r.date}</title>
<style>
:root { color-scheme: light; --line: #d9d9d9; --soft: #595959; --body: "Segoe UI Variable Text", "Segoe UI", system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif }
* { box-sizing: border-box; margin: 0; padding: 0 }
body { font: 16px/1.5 var(--body); color: #111; background: #fff; -webkit-print-color-adjust: exact; print-color-adjust: exact }
main { max-width: 1240px; margin: 0 auto; padding: 56px 40px 96px }
h1 { font-size: clamp(34px, 5.2vw, 68px); line-height: 1.02; letter-spacing: -.028em; font-weight: 650; max-width: 15ch; text-wrap: balance }
.sum { font-size: 20px; line-height: 1.42; margin-top: 24px; max-width: 46ch; text-wrap: pretty }
.meta { color: var(--soft); margin-top: 16px }
.band { display: grid; grid-template-columns: 200px 1fr; gap: 40px; border-top: 2px solid #111; padding-top: 16px; margin-top: 64px }
h2 { font-size: 20px; line-height: 1.2; font-weight: 650 }
h3 { font-size: 16px; font-weight: 650 }
.band > div > p { max-width: 62ch }
.small { font-size: 14px; color: var(--soft); display: block }
.n { font-variant-numeric: tabular-nums }
ul, ol { list-style: none }
.set + .set { margin-top: 32px }
.chips { display: grid; grid-template-columns: repeat(auto-fill, minmax(148px, 1fr)); gap: 20px 16px; margin-top: 12px }
.chips li { font-size: 14px; line-height: 1.4 } .chips b { font-weight: 600; font-size: 15px; display: block; margin-top: 8px } .chips span { display: block; color: var(--soft) } .chips span:empty { display: none }
.pair { display: flex; height: 72px } .pair i { flex: 1 } .edge i { box-shadow: inset 0 0 0 1px var(--line) } .pair.edge i + i { margin-left: -1px }
.marks { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 28px 24px }
.marks .art { height: 112px; display: flex; align-items: center; justify-content: flex-start; padding: 14px 0; border-top: 1px solid var(--line) } .marks .art.dark { background: #1c1c1c; padding: 14px; border: 0; margin-bottom: 8px }
.marks svg { max-width: 220px; max-height: 76px; width: auto; height: 76px } .marks span { display: block; font-size: 14px; color: var(--soft); overflow-wrap: anywhere } .marks b { font-weight: 600 } .none .art svg { opacity: .28 }
table { border-collapse: collapse; width: 100% } th { text-align: left; font-weight: 400; font-size: 14px; color: var(--soft) } th, td { padding: 8px 16px 8px 0; border-bottom: 1px solid var(--line) } td:nth-child(4) { width: 34% } .r { text-align: right } b { font-weight: 600 } .bar { display: block; height: 10px; border: 1.5px solid #111 } .bar.full { background: #111 }
.names li { display: grid; grid-template-columns: 220px 1fr; gap: 24px; padding: 12px 0; border-bottom: 1px solid var(--line) } .names li:first-child { padding-top: 0 } .names span { display: block; font-size: 14px; color: var(--soft); overflow-wrap: anywhere }
q { quotes: none; color: #333; display: block; font-size: 15px } mark { background: none; color: #000; font-weight: 650; text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 3px }
article { margin-top: 40px; border-top: 1px solid #111; padding-top: 14px; display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); gap: 20px 36px; align-items: start; break-inside: avoid-page } article.bare { grid-template-columns: 1fr } article.bare ol { max-width: 760px } article header { grid-column: 1 / -1; display: flex; gap: 6px 20px; flex-wrap: wrap; align-items: baseline } article header h3 { font-size: 20px } article header p { color: var(--soft); font-size: 15px }
.places { margin-top: 64px; border-top: 2px solid #111; padding-top: 16px } .places > p { max-width: 62ch; margin-top: 6px }
.frame { position: relative; line-height: 0 } .shot { outline: 1px solid var(--line) } .shot img { width: 100%; height: auto } .shot .small { padding: 8px 12px }
.box { position: absolute; border: 2px solid #111; box-shadow: 0 0 0 1.5px #fff, inset 0 0 0 1px rgb(255 255 255 / .8) } .box.look, .box.not-read { border-style: dashed } .box.excused { border: 2px dotted #595959 }
.num { display: inline-grid; place-items: center; min-width: 22px; height: 22px; padding: 0 4px; border-radius: 11px; font: 600 13px/1 var(--body); font-variant-numeric: tabular-nums; border: 2px solid #111; background: #111; color: #fff; text-decoration: none } a.num { position: absolute; box-shadow: 0 0 0 1.5px #fff } a.num:hover, a.num:focus-visible { outline: 3px solid #111; outline-offset: 3px; z-index: 2 }
.num.look, .look .num, .num.not-read, .not-read .num { background: #fff; color: #111 } .num.excused, .excused .num { background: #fff; color: #595959; border: 2px dotted #595959 }
article ol { display: grid; gap: 14px } article ol li { display: grid; grid-template-columns: 26px 1fr; gap: 10px; font-size: 15px; line-height: 1.45; scroll-margin: 24px } article ol li:target { outline: 2px solid #111; outline-offset: 8px } article ol q { margin-top: 3px; font-size: 14px }
em { font-style: normal; font-weight: 650 } .excused em, .excused div { color: var(--soft) } .fix { color: var(--soft) } .dot { display: inline-block; width: 14px; height: 14px; vertical-align: -2px; margin-right: 4px; box-shadow: inset 0 0 0 1px rgb(0 0 0 / .18) }
.plain li { padding: 6px 0; border-bottom: 1px solid var(--line); overflow-wrap: anywhere }
@media (max-width: 860px) { main { padding: 32px 20px 64px } .band { grid-template-columns: 1fr; gap: 16px; margin-top: 48px } article, .names li { grid-template-columns: minmax(0, 1fr) } .names li { gap: 6px } th:nth-child(4), td:nth-child(4) { display: none } .sum { font-size: 18px } a.num { min-width: 16px; height: 16px; padding: 0 2px; font-size: 10px; border-width: 1.5px } }
@media print { main { padding: 0; max-width: none } @page { margin: 14mm } .band, .places { margin-top: 36px } }
</style>
</head>
<body>
<main>
<h1>${esc(sentence(r))}</h1>
<p class="sum">${rest.join('. ').replace(/\. (\d)/g, '; $1')}.</p>
<p class="meta">${esc(r.brand.title)}, brand file ${esc(r.brand.version)}. Read on ${dateSay(r.date)}.${r.brand.ends ? ` The old brand ${r.brand.over ? 'ended' : 'ends'} on ${dateSay(r.brand.ends)}.` : ''}</p>
<section class="band"><h2>Colours</h2><div>${colours || '<p>No colour was found.</p>'}</div></section>
<section class="band"><h2>Marks</h2><div>${marksHTML}</div></section>
<section class="band"><h2>Typefaces</h2><div>${faces}</div></section>
<section class="band"><h2>Names</h2><div>${names}</div></section>
<section class="places"><h2>Place by place</h2><p>Wrong was measured and is certain. Look means a person has to decide. Allowed is covered by an exception in the brand file. The numbers are the same in the picture and in the list. Two colours that are 2 apart can just be told from each other.</p>${busy.map(sheet).join('')}${clean.length ? `<article class="bare"><header><h3>${plural(clean.length, 'place')} with nothing to say</h3></header><p>${places(clean.map((p) => p.target))}</p></article>` : ''}</section>
${r.notRead.length || left.length ? `<section class="band"><h2>Not read, and left out</h2><div>${r.notRead.length ? `<ul class="plain">${r.notRead.map((x) => `<li><b>${esc(x.target)}</b>: ${esc(x.why)}.</li>`).join('')}</ul>` : ''}${left.length ? `<p class="small" style="margin-top:12px">Left out on purpose: ${left.map(([k, n]) => `${n.toLocaleString('en-GB')} ${esc(k)}`).join('; ')}. Photographs were not compared with the colours, and a logo inside a photograph is not found.</p>` : ''}</div></section>` : ''}
</main>
</body>
</html>
`;
}
const id = (p, i) => `${p.target.replace(/[^\w]+/g, '-')}-${i + 1}`;
