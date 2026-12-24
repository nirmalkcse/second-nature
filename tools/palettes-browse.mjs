/**
 * The palette browser: one self-contained page that draws every palette in use, not as bare stripes.
 * Each tile is a small composition (ground, a block of main, a support field, a word in ink, the accent
 * once) so the areas and the jobs are visible. Click a colour to copy it; filter by feeling or by word.
 */
import { labelOn } from '../skills/second-nature/assets/palettes.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// Eight small compositions, so neighbouring tiles do not repeat each other.
const SCENES = [
  (p) => `<rect width="240" height="150" fill="${p.ground}"/><rect x="0" y="96" width="240" height="54" fill="${p.support}"/><circle cx="172" cy="76" r="46" fill="${p.main}"/><circle cx="206" cy="34" r="9" fill="${p.accent}"/>`,
  (p) => `<rect width="240" height="150" fill="${p.ground}"/><path d="M0 150V70q60-46 120 0t120 0v80z" fill="${p.support}"/><path d="M0 150v-40q60-40 120 0t120 0v40z" fill="${p.main}"/><rect x="190" y="22" width="26" height="26" fill="${p.accent}"/>`,
  (p) => `<rect width="240" height="150" fill="${p.ground}"/><rect x="128" width="112" height="150" fill="${p.main}"/><path d="M128 150a56 56 0 0 1 112 0z" fill="${p.support}"/><rect x="128" y="0" width="8" height="150" fill="${p.accent}"/>`,
  (p) => `<rect width="240" height="150" fill="${p.ground}"/><g fill="${p.main}"><rect x="120" y="28" width="22" height="94"/><rect x="178" y="28" width="22" height="94"/></g><g fill="${p.support}"><rect x="149" y="28" width="22" height="94"/><rect x="207" y="28" width="22" height="94"/></g><rect x="149" y="28" width="22" height="22" fill="${p.accent}"/>`,
  (p) => `<rect width="240" height="150" fill="${p.support}"/><path d="M0 0h150L90 150H0z" fill="${p.ground}"/><path d="M240 60v90H150z" fill="${p.main}"/><circle cx="206" cy="30" r="11" fill="${p.accent}"/>`,
  (p) => `<rect width="240" height="150" fill="${p.ground}"/><path d="M180 20a55 55 0 1 1-1 0z" fill="${p.support}"/><path d="M180 20a55 55 0 0 1 0 110z" fill="${p.main}"/><rect x="177" y="8" width="6" height="134" fill="${p.accent}"/>`,
  (p) => `<rect width="240" height="150" fill="${p.ground}"/><g fill="${p.support}"><circle cx="150" cy="40" r="17"/><circle cx="194" cy="84" r="17"/><circle cx="150" cy="128" r="17"/></g><g fill="${p.main}"><circle cx="194" cy="40" r="17"/><circle cx="150" cy="84" r="17"/><circle cx="194" cy="128" r="17"/></g><circle cx="194" cy="84" r="8" fill="${p.accent}"/>`,
  (p) => `<rect width="240" height="150" fill="${p.ground}"/><path d="M110 150c10-70 50-96 130-104v104z" fill="${p.support}"/><path d="M150 150c8-46 36-62 90-66v66z" fill="${p.main}"/><path d="M110 150c10-70 50-96 130-104" fill="none" stroke="${p.accent}" stroke-width="5"/>`,
];

const tile = (p, i) => `<article class="tile" data-theme="${p.theme}" data-mode="${p.mode}" data-words="${esc(`${p.name} ${p.subject} ${p.theme}`.toLowerCase())}">
<svg viewBox="0 0 240 150" role="img" aria-label="${esc(p.name)}, from ${esc(p.subject)}">${SCENES[i % SCENES.length](p)}<text x="14" y="34" fill="${p.ink}" font-size="19" font-weight="650" letter-spacing="-.4">${esc(p.name.split(' ')[0])}</text>${p.name.includes(' ') ? `<text x="14" y="55" fill="${p.ink}" font-size="19" font-weight="650" letter-spacing="-.4">${esc(p.name.split(' ').slice(1).join(' ').slice(0, 13))}</text>` : ''}</svg>
<div class="row">${['ground', 'ink', 'main', 'support', 'accent'].map((r) => `<button style="background:${p[r]};color:${labelOn(p[r], p)}" data-hex="${p[r]}" title="${r} ${p[r]}" aria-label="Copy ${r} ${p[r]}">${r}</button>`).join('')}</div>
<p><b>${esc(p.id)}</b> ${esc(p.subject)}</p></article>`;

export function browsePage(lib) {
  let n = 0;
  const sections = lib.themes.map((t) => `<section data-section="${t.id}"><header><h2>${esc(t.name)}</h2><p>${esc(t.feels)}. ${esc(t.how)}</p></header><div class="grid">${lib.palettes.filter((p) => p.theme === t.id).map((p) => tile(p, n++)).join('\n')}</div></section>`).join('\n');
  const data = lib.data.map((d) => `<article class="set" ${d.ground && d.ground !== '#ffffff' ? `style="--g:${d.ground}"` : ''}><div class="bars">${d.colours.map((c, i) => `<button style="background:${c};${d.kind === 'categorical' ? `height:${40 + ((i * 37) % 60)}%` : 'height:100%'}" data-hex="${c}" aria-label="Copy ${c}"></button>`).join('')}</div><p><b>${esc(d.id)}</b> ${esc(d.kind)}. ${esc(d.for)}${d.closest ? `. Closest pair ${d.closest}` : ''}</p></article>`).join('\n');
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Second Nature: ${lib.palettes.length} palettes, drawn in use</title>
<style>
:root{color-scheme:light dark;--bg:light-dark(#fafaf8,#131412);--ink:light-dark(#1b1c19,#ecece6);--soft:light-dark(#5e6059,#a3a59c);--line:light-dark(#dddcd5,#33342f)}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:400 .9375rem/1.45 system-ui,sans-serif}
.top{position:sticky;top:0;z-index:2;background:var(--bg);border-bottom:1px solid var(--line);padding:14px clamp(16px,4vw,48px);display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center}
h1{font-size:1.0625rem;margin:0 auto 0 0;letter-spacing:-.01em}h1 span{color:var(--soft);font-weight:400}
input,select{font:inherit;font-size:1rem;color:inherit;background:transparent;border:1px solid light-dark(#8a8b83,#74766d);border-radius:8px;padding:8px 10px;min-height:44px;max-width:100%}
main{padding:8px clamp(16px,4vw,48px) 80px}section>header{display:grid;grid-template-columns:minmax(0,14rem) minmax(0,38rem);gap:4px 24px;padding:44px 0 16px;align-items:baseline}
h2{margin:0;font-size:1.75rem;letter-spacing:-.025em;line-height:1.1}header p{margin:0;color:var(--soft)}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(13.125rem,1fr));gap:22px 18px}.tile svg{display:block;width:100%;border-radius:4px}
.row{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));margin-top:4px;border-radius:4px;overflow:hidden}.row button{border:0;height:44px;font:500 .6875rem/1 system-ui,sans-serif;cursor:copy;padding:0}
.row button:focus-visible,.bars button:focus-visible{outline:3px solid var(--ink);outline-offset:-3px}.row button:active{transform:scale(.96)}
.tile p,.set p{margin:7px 0 0;font-size:.8125rem;color:var(--soft)}b{color:var(--ink);font-weight:600}
.set{background:var(--g,#fff);}.set p{background:var(--bg);margin:0;padding-top:8px}.bars{height:120px;padding:12px 12px 0;display:flex;gap:4px;align-items:flex-end}.bars button{flex:1;min-width:0;padding:0;border:0;cursor:copy}
[hidden]{display:none!important}output{position:fixed;inset:auto 0 24px;margin:auto;width:max-content;background:var(--ink);color:var(--bg);padding:10px 16px;border-radius:8px;opacity:0;transition:opacity .15s}output.on{opacity:1}
@media(max-width:640px){section>header{grid-template-columns:1fr}.grid{grid-template-columns:repeat(2,minmax(0,1fr))}.row button{font-size:0}}
</style></head><body>
<div class="top"><h1>${lib.palettes.length} palettes <span>drawn in use. Click a colour to copy it.</span></h1>
<input type="search" id="q" placeholder="harbour, plum, night…" aria-label="Search palettes"><select id="t" aria-label="Feeling"><option value="">Every feeling</option>${lib.themes.map((t) => `<option value="${t.id}">${esc(t.name)}</option>`).join('')}</select>
<select id="m" aria-label="Ground"><option value="">Light and dark</option><option value="light">Light ground</option><option value="dark">Dark ground</option></select></div>
<main>${sections}<section><header><h2>For charts</h2><p>Searched, not drawn by hand: each colour is as far as it can be from the others under four kinds of colour vision.</p></header><div class="grid">${data}</div></section></main><output role="status"></output>
<script>
const $=(s)=>document.querySelector(s),all=(s)=>[...document.querySelectorAll(s)],out=$('output');let timer;
document.addEventListener('click',async(e)=>{const b=e.target.closest('[data-hex]');if(!b)return;let said='Copied '+b.dataset.hex;try{await navigator.clipboard.writeText(b.dataset.hex)}catch{said=b.dataset.hex}out.textContent=said;out.classList.add('on');clearTimeout(timer);timer=setTimeout(()=>out.classList.remove('on'),1400)});
const run=()=>{const q=$('#q').value.trim().toLowerCase(),t=$('#t').value,m=$('#m').value;for(const x of all('.tile'))x.hidden=Boolean((q&&!x.dataset.words.includes(q))||(t&&x.dataset.theme!==t)||(m&&x.dataset.mode!==m));for(const s of all('[data-section]'))s.hidden=!s.querySelector('.tile:not([hidden])')};
for(const s of ['#q','#t','#m'])$(s).addEventListener('input',run);
</script></body></html>
`;
}
