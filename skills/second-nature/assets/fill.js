/**
 * second-nature · fill.js
 *
 * A page that asks its owner. Nobody gave the street, the hours or the phone number, and they must not be invented: so the draft shows
 * labelled gaps, says how many things only its owner knows, takes them on a phone, and becomes the finished page. No server.
 *
 *   <span data-fill="street" data-ask="Street and town">Your street, your town</span>
 *   <a data-fill="phone" data-ask="Phone number" data-kind="tel" data-to="tel:{}">Your phone number</a>      {} is what was typed, also in the link
 *   <span data-fill="hours" data-ask="Open on weekdays" data-example>7 am to 3 pm</span>                      a guess that has to be confirmed
 * Last in the body: a script element with type="module" and data-fill-tool, holding the text of this file and then fill();
 * (or an import of it, where the page has files beside it).
 *
 * The same name may stand in several places: all of them change. Pressing a gap opens its question. In the finished page nothing of this is
 * left: no bar, no script, no marks. What nobody answered never looks like a fact there: it says "to follow", and a link that would lead
 * nowhere is hidden; only those keep their mark, so that they can be found. What was typed is kept in this browser. It does not print.
 *
 *   fill({ words, save, key })   shows the bar. words: other wording, see WORDS. save: false leaves out the download (where a page may not)
 *   gaps(root)                   what is still open: [{ name, ask, kind, example, value }]
 *   finished(answers)            the page as text, with the answers in it
 *   told(answers)                the answers as lines, to paste into a message
 *
 * Exports: WORDS, fill, gaps, finished, told.
 */
export const WORDS = { draft: 'Draft.', left: (n) => (n === 1 ? 'One thing only you know.' : `${n} things only you know.`), none: 'All filled in.', open: 'Fill in', title: 'What only you know', right: 'This is a guess. Is it right?', yes: 'It is right', copy: 'Copy the answers', copied: 'Copied', save: 'Save the finished page', close: 'Close', still: (l) => `Still empty: ${l.join(', ')}. The finished page will say "to follow" there.`, later: 'to follow', saved: (f) => `Saved as ${f}, where your downloads go. That is the page to put online. Keep this draft too: your answers stay in it, on this device.`, take: 'Your browser did not copy it. It is marked here: copy it yourself.' };
const KINDS = { tel: ['tel', 'tel'], mail: ['email', 'email'], url: ['url', 'url'], text: ['text', 'off'], name: ['text', 'organization'], street: ['text', 'street-address'] };

/** Every thing asked for, once, in the order of the page. */
export function gaps(root = document) {
  const out = new Map(); for (const e of root.querySelectorAll('[data-fill]')) { const name = e.dataset.fill, was = out.get(name); if (was) { was.ask ||= e.dataset.ask; continue; } out.set(name, { name, ask: e.dataset.ask || name.replace(/[-_]/g, ' ').replace(/^./, (c) => c.toUpperCase()), kind: e.dataset.kind || 'text', example: e.hasAttribute('data-example'), long: e.hasAttribute('data-long'), value: e.textContent.trim() }); } return [...out.values()];
}
/** The number to dial: the first of several, without the (0) that is only for callers at home. */
const dial = (v) => v.replace(/\(0\)/g, '').split(/\s\/\s|[,;|]|\p{L}+/u).map((p) => p.replace(/(?!^)\+/g, '').replace(/[^\d+]/g, '')).find((p) => p.replace(/\D/g, '').length > 2) || '';
const put = (root, answers) => { for (const e of root.querySelectorAll('[data-fill]')) { const v = answers[e.dataset.fill]; if (!v) continue; if (e.textContent !== v) e.textContent = v; if (e.dataset.to) e.setAttribute('href', e.dataset.to.replace('{}', e.dataset.kind === 'tel' ? dial(v) : e.dataset.kind === 'mail' ? v.trim() : encodeURIComponent(v))); } };

/** The page as its visitors will get it. A gap nobody filled says so, and keeps its mark. */
export function finished(answers, doc = document, later = WORDS.later) {
  const page = doc.documentElement.cloneNode(true); put(page, answers); for (const e of page.querySelectorAll('[data-fill]')) if (answers[e.dataset.fill]) for (const a of ['fill', 'ask', 'kind', 'to', 'example', 'long']) e.removeAttribute(`data-${a}`);
    else if (e.dataset.to) { e.hidden = true; e.style.setProperty('display', 'none', 'important'); } else if (e.dataset.kind !== 'name' && !e.matches('h1,title')) e.textContent = later;
  for (const e of page.querySelectorAll('[data-fill-tool],sn-fill')) e.remove(); return `<!doctype html>\n${page.outerHTML}\n`;
}
export const told = (answers, root = document) => gaps(root).filter((g) => answers[g.name]).map((g) => `${g.ask}: ${answers[g.name]}`).join('\n');

export function fill({ words = {}, save = true, key = `fill:${location.pathname}` } = {}) {
  const W = { ...WORDS, ...words }, all = gaps(); if (!all.length || document.querySelector('sn-fill')) return null; let got = {}; try { got = JSON.parse(localStorage.getItem(key)) || {}; } catch { /* private window */ }
  const host = document.createElement('sn-fill'), root = host.attachShadow({ mode: 'open' }), esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), open = () => all.filter((g) => !got[g.name]);
  root.innerHTML = `<style>:host{all:initial;color-scheme:light}*{box-sizing:border-box;font:1rem/1.4 system-ui,sans-serif}.bar{position:fixed;inset:auto 0 0 auto;max-width:100vw;display:flex;gap:1rem;align-items:center;background:#fff;color:#1a1a1a;border:2px solid #1a1a1a;padding:.5rem .5rem .5rem 1rem;padding-bottom:max(.5rem,env(safe-area-inset-bottom));z-index:2147483000}.bar b{display:none;font:inherit}.end+[role=status]{font-weight:600;color:#1a1a1a}
@media print{:host{display:none!important}}@media(max-width:30rem){.bar{padding:0;border:0}.bar span{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}.bar b{display:inline}}
button{min-height:2.75rem;padding:.5rem 1rem;border:2px solid #1a1a1a;background:#1a1a1a;color:#fff;font-weight:600;cursor:pointer}button.quiet{background:#fff;color:#1a1a1a}button:focus-visible,input:focus-visible,textarea:focus-visible{outline:3px solid #0a66ff;outline-offset:2px}
dialog{width:min(34rem,100vw);max-width:none;max-height:100dvh;margin:auto 0 0 auto;border:2px solid #1a1a1a;padding:1.25rem;background:#fff;color:#1a1a1a;overflow:auto}dialog::backdrop{background:#0006}h2{font-size:1.375rem;margin:0 0 1rem}label{display:block;font-weight:600;margin:1rem 0 .25rem}input,textarea{width:100%;min-height:2.75rem;padding:.5rem .625rem;border:1px solid #6b6b6b;background:#fff;color:#1a1a1a}
.guess{display:flex;gap:.75rem;align-items:center;justify-content:space-between;margin-top:.375rem;color:#4a4a4a}.end{display:flex;flex-wrap:wrap;gap:.5rem;margin-top:1.5rem}p{margin:1rem 0 0;color:#4a4a4a}</style>
<div class="bar"><span role="status"></span><button type="button" class="go">${esc(W.open)}<b></b></button></div>
<dialog aria-label="${esc(W.title)}"><h2>${esc(W.title)}</h2>${all.map((g, i) => `<label for="f${i}">${esc(g.ask)}</label>${g.long ? `<textarea id="f${i}" rows="3" data-n="${esc(g.name)}"></textarea>` : `<input id="f${i}" data-n="${esc(g.name)}" type="${(KINDS[g.kind] || KINDS.text)[0]}" autocomplete="${(KINDS[g.kind] || KINDS.text)[1]}" placeholder="${g.example ? '' : esc(g.value)}">`}${g.example ? `<div class="guess" data-g="${esc(g.name)}"><span>${esc(W.right)}</span><button type="button" class="quiet yes">${esc(W.yes)}</button></div>` : ''}`).join('')}
<p class="still"></p><div class="end"><button type="button" class="copy">${esc(W.copy)}</button>${save ? `<button type="button" class="save">${esc(W.save)}</button>` : ''}<button type="button" class="quiet close">${esc(W.close)}</button></div><p role="status" class="said"></p></dialog>`;
  const $ = (q) => root.querySelector(q), box = $('dialog'), first = Object.fromEntries(all.map((g) => [g.name, g.value]));
  const tell = () => { const n = open(); $('.go b').textContent = n.length ? ` (${n.length})` : ''; $('[role=status]').textContent = `${W.draft} ${n.length ? W.left(n.length) : W.none}`; $('.still').textContent = n.length ? W.still(n.map((g) => g.ask.toLowerCase())) : ''; for (const g of root.querySelectorAll('.guess')) g.hidden = !!got[g.dataset.g]; for (const g of root.querySelectorAll('.guess[hidden]')) g.style.display = 'none'; };
  const keep = (name, v) => { if (v.trim()) got[name] = v.trim(); else delete got[name]; put(document, { ...first, ...got }); try { localStorage.setItem(key, JSON.stringify(got)); } catch { /* it still works, it is only not kept */ } tell(); };
  for (const f of root.querySelectorAll('[data-n]')) { const g = all.find((x) => x.name === f.dataset.n); f.value = got[g.name] || (g.example ? g.value : ''); f.addEventListener('input', () => keep(g.name, f.value)); f.parentElement.querySelector(`[data-g="${CSS.escape(g.name)}"] .yes`)?.addEventListener('click', () => { keep(g.name, f.value); f.focus(); }); }
  const ask = (name) => { if (!box.open) box.showModal(); const f = name && $(`[data-n="${CSS.escape(name)}"]`); if (f) { f.focus(); f.scrollIntoView({ block: 'center' }); } };
  $('.go').addEventListener('click', () => ask()); $('.close').addEventListener('click', () => box.close()); box.addEventListener('close', () => $('.go').focus({ preventScroll: true }));
  document.addEventListener('click', (e) => { const g = e.target.closest?.('[data-fill]'); if (!g || got[g.dataset.fill]) return; e.preventDefault(); ask(g.dataset.fill); });
  // The button is held by name: once the wait is over, an event from in here says that its target was the whole tool.
  const copy = $('.copy'), said = $('.said'); copy.addEventListener('click', async () => { const text = told(got); root.querySelector('.text')?.remove(); try { await navigator.clipboard.writeText(text); said.textContent = W.copied; } catch { const t = document.createElement('textarea'); t.className = 'text'; t.value = text; t.readOnly = true; t.rows = 6; t.setAttribute('aria-label', W.copy); said.textContent = W.take; said.after(t); t.focus(); t.select(); } });
  $('.save')?.addEventListener('click', () => { const a = document.createElement('a'), url = URL.createObjectURL(new Blob([finished(got, document, W.later)], { type: 'text/html' })); a.href = url; a.download = (location.pathname.split('/').pop() || 'index.html').replace(/(\.html?)?$/, '.html'); a.click(); said.textContent = W.saved(a.download); setTimeout(() => URL.revokeObjectURL(url), 10_000); });
  put(document, got); tell(); document.body.append(host); return { host, open, answers: () => ({ ...got }) };
}
