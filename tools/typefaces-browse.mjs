/**
 * The type browser: one page that sets every pairing as a small sheet, with words from its own subject,
 * in the first of its palettes. Typefaces come from Google Fonts as a sheet scrolls near; until then,
 * and offline, a system font scaled to the same width holds the place. Click a sheet for its CSS.
 */
import { contrast } from '../skills/second-nature/assets/color.js';
import { labelOn } from '../skills/second-nature/assets/palettes.js';
import { readFileSync } from 'node:fs';
import { css, link, scale } from '../skills/second-nature/scripts/type.mjs';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const lib = JSON.parse(readFileSync(new URL('../skills/second-nature/assets/palettes.json', import.meta.url), 'utf8'));

/** A palette as the custom properties a sheet uses. Large coloured type needs 3:1, small type is always ink. */
function paint(p) {
  const pick = (on, list, min) => list.find((c) => contrast(c, on) >= min);
  const strong = pick(p.ground, [p.main, p.accent], 3) ?? p.ink;
  const spark = pick(p.ground, [p.accent, p.main], 3) ?? p.ink;
  const onMain = labelOn(p.main, p);
  return Object.entries({
    g: p.ground, i: p.ink, m: p.main, s: p.support, a: p.accent, hs: strong, hk: spark, om: onMain, os: labelOn(p.support, p), oa: labelOn(p.accent, p),
    ok: pick(p.main, [p.accent, p.support, p.ground, p.ink], 3) ?? onMain,
  }).map(([k, v]) => `--${k}:${v}`).join(';');
}

const head = (p, tag = 'h3') => `<${tag} class="h">${p.words.head.map((l) => `<span>${esc(l)}</span>`).join(' ')}</${tag}>`;
const text = (p) => `<p class="t">${esc(p.words.text)}</p>`;
const data = (p) => `<p class="d">${p.words.data.map((d) => `<span>${esc(d)}</span>`).join(' ')}</p>`;
const table = (p) => `<ul class="rows">${p.words.data.map((d) => `<li>${d.split(' / ').map((x) => `<span>${esc(x)}</span>`).join(' ')}</li>`).join('')}</ul>`;

const ART = {
  'freight-yard': '<svg class="art" viewBox="0 0 100 15" aria-hidden="true"><path d="M0 0h100v2.5H0z" fill="var(--m)"/><path d="M-6 3.5h31v8H-6zM28 3.5h31v8H28zM62 3.5h31v8H62zM96 3.5h31v8H96z" fill="var(--a)"/><path d="M25 9h3v1h-3zM59 9h3v1h-3zM93 9h3v1h-3zM0 14h100v1H0z" fill="var(--i)"/><g fill="var(--i)"><circle cx="2" cy="12" r="2"/><circle cx="18" cy="12" r="2"/><circle cx="35" cy="12" r="2"/><circle cx="52" cy="12" r="2"/><circle cx="69" cy="12" r="2"/><circle cx="86" cy="12" r="2"/><circle cx="101" cy="12" r="2"/></g></svg>',
  'reading-room': '<svg class="art" viewBox="0 0 60 42" aria-hidden="true"><path d="M8 0h52v34H8z" fill="var(--s)"/><path d="M0 8h52v34H0z" fill="var(--a)"/><path d="m0 8 26 19L52 8" fill="none" stroke="var(--g)" stroke-width="1.6"/></svg>',
  'plain-dealing': '<svg class="art" viewBox="0 0 60 60" aria-hidden="true"><path d="M0 0h26v24H0zM30 0h30v14H30zM0 28h18v32H0zM40 20h20v40H40z" fill="var(--s)"/><path d="M4 58c12-10 26-6 27-20S24 18 38 16 52 8 56 2" fill="none" stroke="var(--a)" stroke-width="2.6" stroke-dasharray="5 3.4"/></svg>',
  'chalk-path': '<svg class="art" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0h100v3L82 9l-9-2-13 9-16-6-11 8-19-9L0 14z" fill="var(--m)"/></svg>',
  'common-ground': '<svg class="art" viewBox="3 3 94 14" aria-hidden="true"><g fill="var(--a)"><circle cx="9" cy="10" r="6"/><circle cx="25.4" cy="10" r="6"/><circle cx="41.8" cy="10" r="6"/><circle cx="58.2" cy="10" r="6"/><circle cx="74.6" cy="10" r="6"/></g><circle cx="91" cy="10" r="5.4" fill="none" stroke="var(--a)" stroke-width="1.2" stroke-dasharray="2 1.6"/></svg>',
  'late-final': '<svg class="art" viewBox="0 0 100 34" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0h100v34H0z" fill="var(--s)"/><path d="M0 34V21q8-5 16.6 0t16.7 0 16.7 0 16.7 0 16.7 0 16.6 0v13z" fill="var(--m)"/><path d="M12 24V8q26-9 52 0v16h-5V13H17v11zM88 24V4h4v20z" fill="var(--i)"/></svg>',
  'signal-path': '<svg class="art" viewBox="0 0 90 30" aria-hidden="true"><path d="M0 15h12v-9h18v18h18V6h18v9h24" fill="none" stroke="var(--hs)" stroke-width="2"/><g fill="var(--hk)"><circle cx="12" cy="15" r="3.4"/><circle cx="48" cy="24" r="3.4"/><circle cx="66" cy="6" r="3.4"/></g></svg>',
  'road-crew': '<svg class="art" viewBox="0 0 90 30" aria-hidden="true"><path d="M88 22V10H26V2L4 16l22 14v-8z" fill="var(--hk)"/></svg>',
};

// What goes where. Each layout is a different way to spend the sheet; the styles below give it its shape.
const LAYOUTS = {
  sign: (p) => `<div class="board">${head(p)}</div>${ART[p.id] ?? ''}<div class="foot">${text(p)}${data(p)}</div>`,
  plate: (p) => `${data(p)}${head(p)}${text(p)}`,
  list: (p) => `${head(p)}${text(p)}${table(p)}`,
  label: (p) => `<div class="tag">${data({ words: { data: p.words.data.slice(0, 1) } })}${head(p)}${text(p)}${data({ words: { data: p.words.data.slice(1) } })}</div>`,
  poster: (p) => `<i class="shape" aria-hidden="true"></i>${head(p)}<div class="foot">${text(p)}${data(p)}</div>`,
  split: (p) => `<i class="side" aria-hidden="true"></i>${head(p)}${text(p)}${data(p)}`,
  fit: (p) => `${head(p)}<div class="foot">${text(p)}${data(p)}</div>`,
  column: (p) => `${data(p)}${head(p)}${ART[p.id] ?? '<i class="mark" aria-hidden="true"></i>'}${text(p)}`,
  masthead: (p) => `${data(p)}${head(p)}${ART[p.id] ?? ''}${text(p)}`,
  number: (p) => `${head(p)}${text(p)}${data(p)}`,
  initial: (p) => `${head(p)}${text(p)}${data(p)}`,
  verse: (p) => `${head(p)}<div class="foot">${text(p)}${data(p)}</div>`,
  centre: (p) => `<i class="mark" aria-hidden="true"></i>${head(p)}${text(p)}${data(p)}`,
  ticket: (p) => `<div class="stub">${head(p)}${text(p)}${data(p)}</div>`,
  grid: (p) => `${ART[p.id] ?? ''}${head(p)}${text(p)}${data(p)}`,
};

const styleOf = (s) => [s.family, s.weight, s.italic && 'italic', ...Object.entries(s.axes).map(([k, v]) => `${k} ${v}`)].filter(Boolean).join(' ');
const facesOf = (p) => [...new Set([p.display.family, p.text.family, p.data.family])];

export function browsePage(json) {
  const voiceOf = new Map(json.faces.map((f) => [f.family, json.voices.find((v) => v.id === f.voice)]));
  const colours = new Map(lib.palettes.map((p) => [p.id, p]));
  const used = [...new Set(json.pairs.flatMap((p) => p.palettes))];
  const fallbacks = [], rules = [];
  const sheets = json.pairs.map((p, n) => {
    // The set's own CSS supplies the fallback faces and the shape of each role, so page and tool cannot disagree.
    const own = css(p).split('\n');
    const local = own.filter((l) => l.startsWith('@font-face')).map((l) => l.replace(/font-family: "([^"]+)"/, (_, f) => `font-family: "${n} ${f}"`));
    fallbacks.push(...local);
    const face = (role) => own.find((l) => l.startsWith(`  --font-${role}:`)).split(': ')[1].slice(0, -1).replace(/"([^"]+ Fallback[^"]*)"/, `"${n} $1"`);
    const more = (s) => [`font-weight:${s.weight}`, s.italic && 'font-style:italic', s.axes.wdth && `font-stretch:${s.axes.wdth}%`,
      Object.keys(s.axes).some((k) => k !== 'wdth') && `font-variation-settings:${Object.entries(s.axes).filter(([k]) => k !== 'wdth').map(([k, v]) => `"${k}" ${v}`).join(',')}`].filter(Boolean).join(';');
    const z = scale(p);
    rules.push(`.${p.id} .h{font-family:${face('display')};${more(p.display)};font-size:${p.size}cqi;line-height:${p.lead};letter-spacing:${p.track}em${p.caps ? ';text-transform:uppercase' : ''}}`,
      `.${p.id} .t{font-family:${face('text')};${more(p.text)};--k:${(z.text / 17).toFixed(3)};line-height:${z.lineHeight}}`,
      `.${p.id} .d,.${p.id} .rows{font-family:${face('data')};${more(p.data)};--k:${(z.data / 16).toFixed(3)}}`);
    const v = voiceOf.get(p.display.family);
    const words = [p.name, p.subjects, ...p.feels, ...facesOf(p), v.name, p.build].join(' ').toLowerCase().replace(/[^\p{L}\d]+/gu, ' ');
    return `<article data-id="${p.id}" data-feels="${p.feels.join(' ')}" data-voice="${v.id}" data-words="${esc(words)}" data-link="${esc(link([p.display, p.text, p.data]))}">
<div class="sheet ${p.layout} ${p.id}" style="${paint(colours.get(p.palettes[0]))}">${LAYOUTS[p.layout](p)}</div>
<footer><h2>${esc(p.name)}</h2><p>${facesOf(p).map(esc).join(' + ')}</p><button type="button" aria-label="Show the CSS for ${esc(p.name)}">CSS</button></footer></article>`;
  }).join('\n');
  const details = Object.fromEntries(json.pairs.map((p) => [p.id, { name: p.name, why: p.why, for: p.subjects, voice: voiceOf.get(p.display.family).name, faces: [['Headline', styleOf(p.display)], ['Text', styleOf(p.text)], ['Data', styleOf(p.data)]], ratio: p.ratio, palettes: p.palettes, css: css(p) }]));
  const voices = json.voices.filter((v) => json.pairs.some((p) => voiceOf.get(p.display.family).id === v.id));

  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Second Nature: ${json.pairs.length} type sets, drawn in use</title>
<style>
${fallbacks.join('\n')}
:root{color-scheme:light dark;--bg:light-dark(#dcded8,#1a1b19);--ink:light-dark(#1b1c19,#ecece6);--soft:light-dark(#4b4d47,#a9aba2);--line:light-dark(#b4b6af,#3d3e38);--ui:system-ui,sans-serif}
*{box-sizing:border-box;margin:0}body{background:var(--bg);color:var(--ink);font:400 .9375rem/1.45 var(--ui)}
.top{position:sticky;top:0;z-index:3;background:var(--bg);border-bottom:1px solid var(--line);padding:12px clamp(16px,3.4vw,48px);display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center}
.top h1{font-size:1.0625rem;margin-right:auto;letter-spacing:-.01em}.top h1 span{color:var(--soft);font-weight:400}
input,select,.top button,dialog button{font:inherit;font-size:1rem;color:inherit;background:transparent;border:1px solid light-dark(#8a8b83,#74766d);border-radius:8px;padding:8px 10px;min-height:44px}
select{background:var(--bg)}:focus-visible{outline:3px solid var(--ink);outline-offset:3px}
.note{padding:14px clamp(16px,3.4vw,48px) 0;color:var(--soft);max-width:76ch}
main{padding:22px clamp(16px,3.4vw,48px) 96px;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,330px),1fr));gap:40px 26px}
/* The card is the container, not the sheet: a box cannot measure its own padding against itself. */
article,#stage{container-type:inline-size}
article{content-visibility:auto;contain-intrinsic-size:auto 560px}
.sheet{position:relative;aspect-ratio:4/5;overflow:hidden;background:var(--g);color:var(--i);cursor:pointer;display:grid;isolation:isolate}
.sheet>*{min-width:0}
article footer{display:grid;grid-template-columns:1fr auto;align-items:center;padding-top:8px}article h2{font-size:.9375rem;font-weight:600}
article footer p{grid-row:2;color:var(--soft);font-size:.8125rem}article footer button{grid-row:1/3;grid-column:2;font:500 .8125rem var(--ui);color:inherit;background:none;border:1px solid var(--line);border-radius:8px;min-width:56px;min-height:44px;cursor:pointer}
article footer button:hover{border-color:currentColor}

/* The parts every sheet shares. --k evens out faces whose lowercase is small on its body. */
.h{font-size:18cqi;text-wrap:nowrap;font-synthesis:none}.h span{display:block;width:max-content;max-width:none}
.t{font-size:max(12.5px,calc(3.75cqi*var(--k)));text-wrap:pretty;font-synthesis:none}
.d,.rows{font-size:max(12px,calc(3.3cqi*var(--k)));line-height:1.3;font-synthesis:none;font-variant-numeric:lining-nums tabular-nums}
.d{display:flex;flex-wrap:wrap;gap:.2em 1.5em}.rows{list-style:none;padding:0}.rows li{display:flex;justify-content:space-between;gap:1em;padding:.62em 0;border-top:1px solid color-mix(in srgb,var(--i) 32%,transparent)}
.rows span:nth-child(2){margin-left:auto}.rows span:nth-child(3){min-width:4.6em;text-align:right}

.sign{grid-template-rows:1fr auto auto}.sign .board{background:var(--m);color:var(--om);padding:7cqi;display:grid;align-items:end}.sign .art{width:100%;height:12cqi;display:block}.freight-yard .art{height:auto}
.sign .foot{padding:5cqi 7cqi 7cqi;display:grid;gap:4cqi}.sign .t{max-width:34ch}.sign .d{justify-content:space-between}
.chalk-path .art{margin-top:-1px;height:15cqi}.common-ground .board{background:var(--g);color:var(--hs);align-items:start}.common-ground .art{height:auto;padding:0 7cqi}

.plate{padding:7cqi;grid-template-rows:auto 1fr auto}.plate .d{justify-content:space-between;border-top:1px solid;padding-top:2.4cqi}.plate .h{align-self:center;color:var(--hs)}.plate .t{width:62%;justify-self:end}
.assay-office .h{margin-left:-1.5cqi}.assay-office .h span+span{margin-left:14cqi}.paper-mill{background:var(--m);color:var(--om)}.paper-mill .h{color:inherit;align-self:end;padding-bottom:9cqi}.paper-mill .h span+span{margin-left:21cqi}.paper-mill .t{justify-self:start}
.elevation::before{content:"";position:absolute;z-index:-1;right:0;top:0;width:34%;height:58%;background:var(--s)}.elevation .h{align-self:end;padding-bottom:8cqi}.elevation .d{border:0;justify-content:flex-start;padding-top:0}

.list{padding:7cqi;grid-template-rows:auto auto 1fr;gap:4cqi}.list .rows{align-self:end}.list .h{color:var(--hs)}.list .t{max-width:30ch}
.tide-tables{background:linear-gradient(var(--g) 0 0) top/100% 100%}.tide-tables::after{content:"";position:absolute;inset:auto 0 0;height:3.4cqi;background:var(--a)}.tide-tables .rows{padding-bottom:3cqi}
.after-nine{background:var(--m);color:var(--om)}.after-nine .h{color:var(--ok)}.after-nine .rows li{border-color:color-mix(in srgb,currentColor 40%,transparent)}

.label{padding:6cqi;background:var(--m)}.label .tag{background:var(--g);color:var(--i);display:grid;grid-template-rows:auto 1fr auto auto;justify-items:center;text-align:center;gap:3.4cqi;padding:7cqi 6cqi}
.label .h{align-self:center;color:var(--hs)}.label .h span{margin-inline:auto}.label .t{max-width:27ch}.label .d{justify-content:center;border-top:1px solid;padding-top:3cqi;width:100%}.label .d:first-child{border:0;padding:0}
.night-bake .tag{border-radius:44cqi 44cqi 0 0;padding-top:15cqi}.cask-strength .tag{outline:.5cqi solid var(--i);outline-offset:-3.4cqi;padding:10cqi 9cqi}.dark-cocoa{padding:0;background:var(--g)}.dark-cocoa .tag{background:linear-gradient(var(--m) 0 0) 0 0/100% 11cqi no-repeat,var(--g);padding-top:3.4cqi;gap:4cqi}.dark-cocoa .d:first-child{color:var(--om)}

.poster{background:var(--m);color:var(--om);padding:6cqi;grid-template-rows:1fr auto}.poster .h{color:inherit}.poster .foot{display:grid;grid-template-columns:1.35fr 1fr;gap:6cqi;align-items:end}.poster .d{flex-direction:column;align-items:flex-end;text-align:right;gap:.15em}
.poster .shape{position:absolute;z-index:-1;background:var(--a)}.last-act .shape{right:6cqi;bottom:38cqi;width:44cqi;height:22cqi;border-radius:22cqi 22cqi 0 0;background:var(--i)}.last-act .shape::after{content:"";position:absolute;left:50%;top:100%;width:5cqi;height:12cqi;border:1.2cqi solid var(--i);border-width:0 0 1.2cqi 1.2cqi;border-radius:0 0 0 4cqi}
.long-weekend .shape{inset:auto 0 0;height:30%;background:var(--g)}.long-weekend .foot{color:var(--i)}.long-weekend .h{margin-top:-1cqi}
.black-harvest .shape{width:62cqi;height:62cqi;border-radius:50%;right:-12cqi;top:-10cqi}.toy-box .shape{width:58cqi;height:58cqi;border-radius:50%;left:-14cqi;bottom:-12cqi;background:var(--s)}.toy-box .foot{background:var(--g);color:var(--i);margin:0 -6cqi -6cqi;padding:5cqi 6cqi 6cqi}
.cut-and-fold{background:var(--g);color:var(--i)}.cut-and-fold .h{color:var(--hs)}.cut-and-fold .shape{right:0;top:0;width:33.3cqi;height:33.3cqi;border-radius:0 0 0 33.3cqi}

.split{padding:7cqi;grid-template-rows:1fr auto auto;gap:5cqi}.split .side{position:absolute;z-index:-1;inset:0 0 0 auto;width:38%;background:var(--s)}.split .t{width:56%}.split .d{border-top:1px solid;padding-top:2.6cqi;justify-content:space-between}
.exhibit-a .side{inset:0 0 auto;width:auto;height:66%;background:var(--m)}.exhibit-a .h{color:var(--om);height:54cqi}.exhibit-a .t{width:auto}
.night-music{background:var(--m);color:var(--om)}.night-music .side{background:repeating-linear-gradient(0deg,var(--ok) 0 .3cqi,transparent .3cqi 3.2cqi);inset:auto 0 42cqi auto;height:13.1cqi;width:100%}
.pit-lane .side{width:100%;inset:auto 0 46cqi;height:15cqi;background:repeating-linear-gradient(115deg,var(--a) 0 6cqi,var(--g) 6cqi 12cqi)}.pit-lane .h{color:var(--i)}.pit-lane .t{width:80%}
.side-b .side{width:auto;inset:auto 0 0;height:27cqi;background:linear-gradient(var(--m),var(--m)) 0 0/100% 34% no-repeat,linear-gradient(var(--a),var(--a)) 0 50%/100% 34% no-repeat,linear-gradient(var(--s),var(--s)) 0 100%/100% 34% no-repeat}.side-b{padding-bottom:33cqi}

.fit{padding:6cqi;grid-template-rows:1fr auto;gap:4cqi}.fit .foot{display:grid;grid-template-columns:1fr auto;gap:6cqi;align-items:end}.fit .d{flex-direction:column;gap:.1em;text-align:right}.fit .h span:nth-child(2){color:var(--hs)}
.yard-sale{background:var(--a);color:var(--oa)}.yard-sale .h span,.yard-sale .h span:nth-child(2){color:var(--oa)}.ballot-day{background:var(--m);color:var(--om)}.ballot-day .h span:nth-child(2){color:var(--ok)}

.column{padding:7cqi;grid-template-columns:30% 1fr;grid-template-rows:auto 1fr auto;gap:5cqi 4cqi}.column .d{grid-column:1/3;border-bottom:1px solid;padding-bottom:2.4cqi;justify-content:space-between}.column .h{grid-column:1/3;color:var(--hs)}.column .t{grid-column:2;align-self:end}
.column .art{align-self:end;width:100%;height:auto;display:block}.column .mark{align-self:end;width:17cqi;height:17cqi;background:var(--a)}.open-shelf .mark{height:30cqi;width:auto;background:linear-gradient(90deg,var(--m) 0 26%,var(--a) 26% 44%,var(--s) 44% 72%,var(--i) 72% 84%,var(--m) 84%)}.sunday-table .mark{border-radius:0 0 9cqi 9cqi;width:22cqi;height:11cqi}
.second-draft .h{color:var(--i)}.second-draft .mark{width:auto;height:17cqi;background:linear-gradient(var(--i) 0 0) 0 100%/100% .9cqi no-repeat,repeating-linear-gradient(var(--i) 0 .3cqi,transparent 0 5.2cqi) 0 0/100% 11cqi no-repeat}.field-evidence .mark{width:auto;height:26cqi;background:linear-gradient(90deg,var(--s) 0 18%,transparent 0 27%,var(--s) 0 45%,transparent 0 54%,var(--a) 0 100%);clip-path:polygon(0 86%,18% 86%,18% 100%,27% 100%,27% 70%,45% 70%,45% 100%,54% 100%,54% 0,100% 0,100% 100%,0 100%)}

.masthead{padding:6cqi;grid-template-rows:auto auto 1fr auto;gap:3.4cqi}.masthead .d{justify-content:space-between;border-block:1px solid;border-top-width:.9cqi;padding:1.8cqi 0}.masthead .art{width:100%;height:100%}.masthead .t{columns:2;column-gap:5cqi}

.number{padding:7cqi;grid-template-rows:1fr auto auto;gap:4.6cqi}.number .h span:first-child{color:var(--hs)}.number .d{border-top:1px solid;padding-top:2.6cqi;justify-content:space-between}.number .t{max-width:34ch}
.pool-rules{background:var(--m);color:var(--om)}.pool-rules .h{color:inherit}.pool-rules .h span:first-child{font-size:3.2em;color:var(--ok);margin-left:-.05em}.pool-rules .d{border:0;border-radius:0;flex-direction:column;gap:0;padding:0}.pool-rules .d span{border-top:.7cqi dashed var(--ok);padding:1.5cqi 0}
.annual-count .h span:first-child{font-size:1.56em;padding-bottom:.08em}.banknote{background:var(--s);color:var(--os)}.banknote .h span:first-child{font-size:1.35em;color:inherit}.banknote .h span+span{margin-left:14cqi}.banknote::before{content:"";position:absolute;inset:3.4cqi;border:.5cqi double currentColor;border-width:1.2cqi;opacity:.55}.banknote{padding:11cqi}
.first-whistle{background:var(--g)}.first-whistle .h span:first-child{font-size:2.15em;margin-left:-.04em}

.initial{padding:8cqi;grid-template-rows:auto 1fr auto;gap:6cqi}.initial .t::first-letter{font-size:4.25em;line-height:.78;float:left;padding:.06em .08em 0 0;color:var(--hk)}@supports (initial-letter:3){.initial .t::first-letter{float:none;font-size:inherit;line-height:inherit;padding:0 .14em 0 0;initial-letter:3}}.initial .h{color:var(--i)}.initial .t{--k:1.5!important;line-height:1.36}.old-tales .t::first-letter{font-family:"Texturina",Georgia,serif;font-weight:700}.hand-press .d{color:var(--hk)}

.verse{padding:9cqi 8cqi 8cqi;grid-template-rows:1fr auto}.verse .h span:nth-child(even){margin-left:9cqi}.verse .h span{padding-bottom:.45em}.verse .foot{display:flex;justify-content:space-between;align-items:end;gap:6cqi}.verse .t{max-width:22ch}.verse{background:var(--g)}.verse::after{content:"";position:absolute;right:0;top:0;width:3cqi;height:44%;background:var(--a)}

.centre{padding:9cqi 8cqi;grid-template-rows:auto 1fr auto auto;justify-items:center;text-align:center;gap:5cqi}.centre .h{align-self:center}.centre .h span{margin-inline:auto}.centre .t{max-width:30ch}.centre .mark{width:4cqi;height:4cqi;border-radius:50%;background:var(--a)}
.quiet-stone{background:var(--s);color:var(--os)}.quiet-stone .mark{width:.6cqi;height:18cqi;border-radius:0;background:currentColor}.winter-term .mark{width:auto;height:auto;border-radius:0;background:none}.winter-term .mark::before{content:"\\2042";font:6cqi/1 Georgia,serif;color:var(--hk)}

.ticket{padding:7cqi;background:var(--m)}.ticket .stub{background:var(--g);color:var(--i);padding:6cqi 7cqi;display:grid;grid-template-rows:1fr auto auto;gap:4.5cqi;-webkit-mask:radial-gradient(circle at 0 68%,transparent 4cqi,#000 4.2cqi) 0 0/51% 100% no-repeat,radial-gradient(circle at 100% 68%,transparent 4cqi,#000 4.2cqi) 100% 0/51% 100% no-repeat;mask:radial-gradient(circle at 0 68%,transparent 4cqi,#000 4.2cqi) 0 0/51% 100% no-repeat,radial-gradient(circle at 100% 68%,transparent 4cqi,#000 4.2cqi) 100% 0/51% 100% no-repeat}
.ticket .h{color:var(--hs);align-self:center}.ticket .d{display:grid;grid-template-columns:repeat(3,auto);justify-content:space-between;border-top:.5cqi dashed;padding-top:3cqi}

.grid{padding:7cqi;grid-template-rows:auto 1fr auto auto;gap:4.5cqi}.grid .art{width:58%;display:block}.grid .h{align-self:end;color:var(--i)}.grid .d{border-top:.7cqi solid;padding-top:2.6cqi;justify-content:space-between}

html:has(dialog[open]){overflow:hidden}
dialog{margin:auto;border:0;padding:0;width:min(1040px,calc(100vw - 24px));max-height:calc(100dvh - 24px);background:var(--bg);color:var(--ink);border-radius:12px;overflow:auto;overscroll-behavior:contain}dialog::backdrop{background:rgb(10 11 9/.62)}
.pane{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,6fr);gap:28px;padding:24px}#stage{align-self:start}.pane .sheet{cursor:default}.pane h2{font-size:1.5rem;letter-spacing:-.02em;line-height:1.15;padding-right:56px}.pane .why{margin:8px 0 16px;max-width:52ch}
.pane dl{display:grid;grid-template-columns:5.500rem 1fr;gap:4px 12px;margin-bottom:16px}.pane dt{color:var(--soft)}.pane dd{margin:0}
.swatches{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0 0}.swatches button{display:flex;align-items:center;gap:8px;font-size:.8125rem;padding:6px 10px}.swatches button[aria-pressed=true]{border-color:currentColor;box-shadow:inset 0 0 0 1px currentColor}.swatches i{width:36px;height:18px;border-radius:3px;background:linear-gradient(90deg,var(--g) 40%,var(--m) 0 65%,var(--s) 0 83%,var(--a) 0);box-shadow:0 0 0 1px rgb(128 128 128/.4)}
pre{white-space:pre-wrap;overflow-wrap:anywhere;font:400 .75rem/1.5 ui-monospace,Consolas,monospace;background:light-dark(#eeefeb,#10110f);padding:12px;border-radius:8px;max-height:300px;overflow:auto;margin-top:8px}
.bar{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.bar button{cursor:pointer}.bar .go{background:var(--ink);color:var(--bg);border-color:var(--ink)}.close{position:absolute;right:14px;top:14px;width:44px;padding:0;cursor:pointer;z-index:2;background:var(--bg)!important}
[hidden]{display:none!important}.empty{grid-column:1/-1;color:var(--soft);padding:40px 0}
@media(max-width:720px){.top h1{width:100%}.top input{flex:1 1 100%}.top select{flex:1 1 0;min-width:0}.pane{grid-template-columns:1fr;padding:66px 16px 16px}.close{top:11px}.top{position:static}#stage{width:min(100%,360px)}}
${rules.join('\n')}
</style></head><body>
<div class="top"><h1>${json.pairs.length} type sets <span>drawn in use. Pick one for its CSS.</span></h1>
<input type="search" id="q" placeholder="museum, whisky, slab…" aria-label="Search sets"><select id="f" aria-label="Feeling"><option value="">Every feeling</option>${Object.keys(json.feelings).map((f) => `<option value="${f}">${f[0].toUpperCase()}${f.slice(1)}</option>`).join('')}</select>
<select id="v" aria-label="Voice of the headline"><option value="">Every voice</option>${voices.map((v) => `<option value="${v.id}">${esc(v.name)}</option>`).join('')}</select></div>
<p class="note" id="note">The typefaces are not stored in this file. Each sheet asks Google Fonts for its own as you scroll to it, so Google sees your address. Offline, a system font scaled to the same width stands in.</p>
<main>${sheets}<p class="empty" hidden>No set matches that. Clear a filter, or try a subject such as bakery or law.</p></main>
<dialog aria-labelledby="name"><button type="button" class="close" aria-label="Close">✕</button><div class="pane"><div id="stage"></div><div><h2 id="name"></h2><p class="why"></p><dl></dl><div class="bar"><button type="button" class="go">Copy the CSS</button><span role="status"></span></div><pre tabindex="0" aria-label="CSS"></pre></div></div></dialog>
<script>
const SETS=${JSON.stringify(details).replace(/</g, '\\u003c')};
const PAINT=${JSON.stringify(Object.fromEntries(used.map((id) => [id, paint(colours.get(id))])))};
const $=(s,r=document)=>r.querySelector(s),all=(s,r=document)=>[...r.querySelectorAll(s)];
// Lines that share one width: each is measured, then scaled. Any other headline only ever shrinks to stay inside.
function fit(sheet){const h=$('.h',sheet);if(!h||!sheet.clientWidth)return;const lines=all('span',h),pad=parseFloat(getComputedStyle(h.parentElement).paddingLeft),room=h.parentElement.clientWidth-2*pad;h.style.fontSize='';lines.forEach(l=>l.style.fontSize='');
if(sheet.classList.contains('fit')){const base=parseFloat(getComputedStyle(h).fontSize);lines.forEach(l=>l.style.fontSize=base*room/l.getBoundingClientRect().width+'px');const foot=$('.foot',sheet),most=sheet.clientHeight-2*pad-foot.offsetHeight-pad*.8;if(h.offsetHeight>most){const by=most/h.offsetHeight;lines.forEach(l=>l.style.fontSize=parseFloat(l.style.fontSize)*by+'px')}return}
const over=Math.max(...lines.map(l=>(l.getBoundingClientRect().width+parseFloat(getComputedStyle(l).marginLeft)*(getComputedStyle(h).textAlign==='center'?0:1))/room));if(over>1)h.style.fontSize=parseFloat(getComputedStyle(h).fontSize)/over+'px'}
const asked=new Set();
function bring(card){const sheet=$('.sheet',card);fit(sheet);if(asked.has(card.dataset.link)||!navigator.onLine)return;asked.add(card.dataset.link);const l=document.createElement('link');l.rel='stylesheet';l.href=card.dataset.link;l.onload=()=>Promise.all(all('.h,.t,.d,.rows',sheet).map(e=>{const s=getComputedStyle(e);return document.fonts.load(s.fontStyle+' '+s.fontWeight+' 20px '+s.fontFamily.split(',')[0],e.textContent)})).then(()=>fit(sheet)).catch(()=>{});document.head.append(l)}
const near=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){near.unobserve(e.target);bring(e.target)}},{rootMargin:'500px'});
const cards=all('article');cards.forEach(c=>near.observe(c));
addEventListener('online',()=>{note();cards.filter(c=>{const r=c.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight}).forEach(bring);cards.forEach(c=>near.observe(c))});addEventListener('offline',note);
const said=$('#note').textContent;function note(){$('#note').textContent=navigator.onLine?said:'You are offline, so every sheet is set in a system font scaled to the same width. The typefaces appear when the connection returns.'}note();
let wait;addEventListener('resize',()=>{clearTimeout(wait);wait=setTimeout(()=>cards.forEach(c=>c.hidden||fit($('.sheet',c))),120)});
const run=()=>{const q=$('#q').value.trim().toLowerCase(),f=$('#f').value,v=$('#v').value;let n=0;for(const c of cards){c.hidden=Boolean((q&&!q.split(/\\s+/).every(w=>(' '+c.dataset.words).includes(' '+w)))||(f&&!c.dataset.feels.split(' ').includes(f))||(v&&c.dataset.voice!==v));n+=!c.hidden}$('.empty').hidden=n>0};
for(const s of ['#q','#f','#v'])$(s).addEventListener('input',run);
const box=$('dialog');
function open(card){const x=SETS[card.dataset.id];bring(card);const sheet=$('.sheet',card).cloneNode(true),stage=$('#stage');$('#name').textContent=x.name;$('.why').textContent=x.why;$('dl').replaceChildren(...[...x.faces,['Headline is',x.ratio+' times the text'],['Voice',x.voice],['For',x.for]].flatMap(([a,b])=>{const t=document.createElement('dt'),d=document.createElement('dd');t.textContent=a;d.textContent=b;return[t,d]}));$('pre').textContent=x.css;$('[role=status]').textContent='';
const row=document.createElement('div');row.className='swatches';row.append(...x.palettes.map((id,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-pressed',i===0);b.innerHTML='<i style="'+PAINT[id]+'"></i>';b.append(id);b.onclick=()=>{sheet.style.cssText=PAINT[id];all('button',row).forEach(o=>o.setAttribute('aria-pressed',o===b))};return b}));
stage.replaceChildren(sheet,row);box.showModal();fit(sheet);document.fonts.ready.then(()=>fit(sheet));box.scrollTop=0}
document.addEventListener('click',e=>{const card=e.target.closest('article');if(card&&e.target.closest('.sheet,button'))open(card);else if(e.target===box||e.target.closest('.close'))box.close()});
$('.go').onclick=async()=>{let m='Copied';try{await navigator.clipboard.writeText($('pre').textContent)}catch{getSelection().selectAllChildren($('pre'));m='Selected: press Ctrl or ⌘ C'}$('[role=status]').textContent=m};
</script></body></html>
`;
}
