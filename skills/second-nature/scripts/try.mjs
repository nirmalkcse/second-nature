#!/usr/bin/env node
/**
 * second-nature · try.mjs
 *
 * Uses a page the way an impatient person does, and says what gives way: every control, every state it opens, the widths between
 * the usual ones, large text, longer words, the keyboard, and a server that does not answer. One picture is not the page.
 *
 *   node try.mjs index.html                         on a desk, 1280 px
 *   node try.mjs app.html --phone                   worked at 390 px, by touch
 *   node try.mjs index.html --sheet states.png      every state it found, on one picture: look at it yourself
 *   node try.mjs http://localhost:3000/             a page that is being served on this machine
 *   --presses 60    how many presses at most        --flow save.json   which states of that flow were never seen (assets/machine.js, bind)
 *   --quick         no states beyond the first press, fewer widths        --json   data
 *
 * What it does
 *   Controls   presses each one after a fresh load (of a long list, the first two of a kind), and whatever appears after that. "Dead" means
 *              that nothing changed: no word, no state, no place, no request, and no pixel outside the control itself
 *   States     each new state is measured like the first one: contrast, names, sizes, width. Escape closes what opened; the focus is not lost
 *   Widths     from 320 to 1920 in steps of 40: too wide, words cut off, one word to a line, and between which widths
 *   Settings   text at twice the size, also on a phone, words a third longer, dark, and other addresses that do not answer
 *   Keyboard   the whole page by Tab: what cannot be reached, what does not show that it was reached, what is hidden behind a bar
 *   Forms      each is filled in and sent to a server played here: it takes it, refuses it, is gone, or is slow while somebody presses twice.
 *              Is what the page says true, is what was typed still there, does it go out once, does it ever give up, and what stands there after Back?
 *   Server     other presses that ask a server something are repeated with the connection cut: does the page say so?
 *
 * It presses everything, "Delete" too. So it works only on files and on addresses of this machine, and while it works, nothing that could
 * change something may leave for another address (POST, PUT, PATCH, DELETE are stopped and listed).
 * It cannot tell whether what happened was the right thing. It finds what does nothing, what breaks and what nobody looked at.
 *
 * Exits: 0 nothing must be fixed, 1 something must, 2 usage, 3 no browser. Exports: RULES, attempt, report. Importing runs nothing.
 */
import { existsSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { read } from '../assets/machine.js';
import { browse } from './drive.mjs';
import { decodePNG } from './eye/raster.mjs';
import { probe } from './probe.mjs';

const usage = (message) => Object.assign(new Error(message), { code: 'EUSAGE' }), sleep = (ms) => new Promise((r) => { setTimeout(r, ms); });
const some = (l, n = 5) => (l.length > n ? `${l.slice(0, n).join(', ')} and ${l.length - n} more` : l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l.at(-1)}`), plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export const RULES = {
  error: { level: 'must', fix: 'Open the console and mend the script first: everything after it may have stopped.' },
  dead: { level: 'must', fix: 'Make it do what it says, or take it away. A link to nowhere is worse than no link.' },
  nowhere: { level: 'must', fix: 'Make the target, or point the link at something that is there.' },
  wide: { level: 'must', fix: 'Find the child that does not shrink: a fixed width, a long word, a table without a scroller of its own.' },
  'state-contrast': { level: 'must', fix: 'This state was never looked at. Darken the words or lighten the ground.' },
  'state-name': { level: 'must', fix: 'Give the control a name that a screen reader can say.' },
  'dark-contrast': { level: 'must', fix: 'Choose the dark colours by eye and measure them; do not turn the light ones round.' },
  unreachable: { level: 'must', fix: 'Use a button or a link, not a box that listens. Everything that can be pressed is reached by Tab.' },
  trap: { level: 'must', fix: 'Let Tab go on, and Escape out.' },
  silence: { level: 'must', fix: 'Say that it did not work, keep what was typed, offer to try again. See sn states.' },
  untrue: { level: 'must', fix: 'Look at the answer (response.ok) before you say that it worked.' },
  lost: { level: 'must', fix: 'Empty a form only when the server has taken it.' },
  endless: { level: 'should', fix: 'Give up after a while (AbortSignal.timeout), and say what is known: it may have arrived. Offer a way to find out.' },
  back: { level: 'should', fix: 'After Back the browser marks the fields again and tells no script. On pageshow, read the form and draw from it.' },
  blank: { level: 'should', fix: 'Keep the fonts and styles beside the page, or load them so that the page does not wait for them.' },
  twice: { level: 'must', fix: 'From the first press until the answer, take no second one: switch the button off, or send the same Idempotency-Key.' },
  cut: { level: 'should', fix: 'Let the text wrap, or show that there is more.' },
  squeezed: { level: 'should', fix: 'Move the breakpoint, or stack this part earlier.' },
  'no-mark': { level: 'should', fix: 'Give :focus-visible an outline of 2 px or more with an offset.' },
  behind: { level: 'should', fix: 'Use scroll-padding as tall as the bar (WCAG 2.2, 2.4.11).' },
  'focus-lost': { level: 'should', fix: 'Put the focus on what appeared, or back on what opened it.' },
  far: { level: 'should', fix: 'Place it at what opened it: position-anchor and position-area. An inset beside position-area pulls it to the edge of the screen.' },
  escape: { level: 'should', fix: 'Close it with Escape. A <dialog> opened with showModal() does.' },
  outside: { level: 'should', fix: 'Move the focus into the dialog when it opens.' },
  'fixed-text': { level: 'should', fix: 'Set type in rem, so that the size somebody chose counts.' },
  'large-text': { level: 'should', fix: 'Let boxes grow with their words: min-height in place of height, wrapping rows.' },
  longer: { level: 'should', fix: 'Leave room: other languages and real names are longer than yours.' },
  'no-result': { level: 'should', fix: 'Say that nothing was found, for what, and offer the way back.' },
  unseen: { level: 'should', fix: 'Bring the page into this state and look at it, or take it out of the flow.' },
};

/* ── In the page ───────────────────────────────────────────────────────── */

/** Runs before the page's own scripts. Its text is what is sent, so it uses nothing from outside. */
function helper() {
  const S = window.__sn = { last: performance.now(), changes: 0, heard: new Set(), fast: 1, printed: 0 }, late = window.setTimeout.bind(window), every = window.setInterval.bind(window);
  window.print = () => { S.printed++; }; // nobody closes the print window here
  // The page's own clock can be made to run faster, so that a wait of a minute can be sat out
  window.setTimeout = (f, ms, ...a) => late(f, (ms || 0) / S.fast, ...a); window.setInterval = (f, ms, ...a) => every(f, (ms || 0) / S.fast, ...a); if (window.AbortSignal?.timeout) { const stop = AbortSignal.timeout.bind(AbortSignal); AbortSignal.timeout = (ms) => stop(Math.max(1, Math.round(ms / S.fast))); }
  const add = EventTarget.prototype.addEventListener; EventTarget.prototype.addEventListener = function (type, ...rest) { if (this instanceof Element && /^(click|mousedown|pointerdown|pointerup|touchstart)$/.test(type)) S.heard.add(this); return add.call(this, type, ...rest); };
  const watch = () => new MutationObserver((l) => { S.changes += l.length; S.last = performance.now(); }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true });
  if (document.documentElement) watch(); else new MutationObserver((l, o) => { if (document.documentElement) { o.disconnect(); watch(); } }).observe(document, { childList: true });
  S.settle = async (most) => { document.querySelector('sn-fill')?.style.setProperty('display', 'none'); /* the bar of a draft (fill.js) is not part of the page */ const end = performance.now() + most, wait = (ms) => new Promise((r) => { late(r, ms); }); await wait(60); while (performance.now() < end) { const moving = document.getAnimations().some((a) => a.playState === 'running' && Number.isFinite(a.effect?.getComputedTiming().endTime)); if (!moving && performance.now() - S.last > 90) break; await wait(30); } return true; };
  const shown = (e) => { if (!e.isConnected || e.closest('[inert]')) return false; const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.visibility === 'visible' && c.display !== 'none' && (e.checkVisibility ? e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) : true); };
  const clean = (t) => String(t || '').replace(/\s+/g, ' ').trim();
  S.name = (e) => { const by = e.getAttribute('aria-labelledby'); const own = clean((by && by.split(/\s+/).map((i) => document.getElementById(i)?.textContent).join(' ')) || e.getAttribute('aria-label') || (e.labels?.[0] && clean(e.labels[0].textContent)) || (/^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName) ? e.placeholder || (/^(submit|button|reset)$/.test(e.type) ? e.value : '') : e.innerText || e.textContent) || e.querySelector?.('img[alt]')?.alt || e.title); return own.slice(0, 48); };
  S.path = (e) => { const out = []; for (let n = e; n && n.nodeType === 1 && n !== document.documentElement; n = n.parentElement) { if (n.id && document.querySelectorAll(`#${CSS.escape(n.id)}`).length === 1) { out.unshift(`#${CSS.escape(n.id)}`); break; } out.unshift(`${n.tagName.toLowerCase()}:nth-child(${[...n.parentElement?.children || [n]].indexOf(n) + 1})`); } return out.join('>'); };
  const kin = (e) => { const out = []; for (let n = e, i = 0; n && n !== document.body && i < 4; n = n.parentElement, i++) out.push(`${n.tagName}.${[...n.classList].slice(0, 2).join('.')}`); return out.join('<'); };
  const NATIVE = 'a[href],button,summary,input:not([type=hidden]),select,textarea,[contenteditable=""],[contenteditable=true]', ROLES = '[role=button],[role=tab],[role=menuitem],[role=menuitemradio],[role=menuitemcheckbox],[role=switch],[role=checkbox],[role=radio],[role=option],[role=link],[onclick]';
  /** Everything that says it can be pressed, once, in the order of the page. */
  S.controls = () => {
    const listed = [...document.querySelectorAll(`${NATIVE},${ROLES}`)], extra = [...S.heard].filter((e) => e.isConnected && e !== document.body && e !== document.documentElement && !e.matches(`${NATIVE},${ROLES}`) && !e.querySelector(NATIVE) && !e.closest(NATIVE) && getComputedStyle(e).cursor === 'pointer');
    const cover = (e) => (e.matches('input[type=checkbox],input[type=radio],input[type=file]') && !shown(e) ? [...(e.labels || [])].find(shown) || (e.parentElement && shown(e.parentElement) && e.closest('label') ? e.closest('label') : null) : null);
    const draft = document.querySelector('sn-fill'); // a gap in a draft (fill.js) asks its owner; that is not the page
    return [...new Set([...listed, ...extra])].filter((e) => !(draft && e.closest('[data-fill]'))).map((e) => ({ e, face: shown(e) ? e : cover(e) })).filter((x) => x.face).sort((a, b) => (a.e.compareDocumentPosition(b.e) & 4 ? -1 : 1)).map(({ e, face }) => ({
      path: S.path(e), face: S.path(face), tag: e.tagName.toLowerCase(), type: e.getAttribute('type') || '', role: e.getAttribute('role') || '', name: S.name(e), family: `${kin(e)}|${e.getAttribute('type') || ''}|${S.name(e).replace(/[\d.,:/-]+/g, '#').split(' ').slice(0, 2).join(' ')}`, kin: kin(e), href: e.getAttribute('href'), native: e.matches(NATIVE) || e.tabIndex >= 0, download: e.hasAttribute('download'),
      off: e.disabled || e.getAttribute('aria-disabled') === 'true' || !!e.closest('fieldset[disabled]'), current: ['page', 'true', 'step', 'location'].includes(e.getAttribute('aria-current')) || e.getAttribute('aria-selected') === 'true' || (e.type === 'radio' && e.checked) || (/^(radio|menuitemradio)$/.test(e.getAttribute('role')) && e.getAttribute('aria-checked') === 'true') || (e.getAttribute('aria-pressed') === 'true' && !!e.closest('[role=group],[role=radiogroup],[role=toolbar],fieldset')),
    }));
  };
  S.spot = (path) => { const e = document.querySelector(path); if (!e) return null; e.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' }); const box = [...e.getClientRects()].find((r) => r.width > 0 && r.height > 0) || e.getBoundingClientRect(), x = box.left + box.width / 2, y = box.top + box.height / 2, top = document.elementFromPoint(x, y); return { x, y, w: box.width, h: box.height, keys: getComputedStyle(e).pointerEvents === 'none', away: !top || x < 0 || y < 0 || x > innerWidth || y > innerHeight || box.width <= 2 || box.height <= 2, free: !!top && (top === e || e.contains(top) || top.contains(e) || !!top.closest('label')?.contains(e)), over: top && !(top === e || e.contains(top) || top.contains(e)) ? S.name(top) || top.tagName.toLowerCase() : '' }; };
  const hash = (t) => { let h = 5381; for (let i = 0; i < t.length; i++) h = ((h * 33) ^ t.charCodeAt(i)) >>> 0; return h.toString(36); };
  /** What the page is now. `exact` changes with any word or state; `state` leaves out numbers and what was typed, so that a counter is not a new state. */
  S.now = () => {
    const text = clean(document.body.innerText), marks = [...document.querySelectorAll('[aria-expanded],[aria-selected],[aria-pressed],[aria-checked],[aria-current],[open],[data-state],[aria-invalid],[aria-busy]')].filter(shown).map((e) => `${e.tagName}${['aria-expanded', 'aria-selected', 'aria-pressed', 'aria-checked', 'aria-current', 'open', 'data-state', 'aria-invalid', 'aria-busy'].map((a) => e.getAttribute(a) ?? '').join(',')}`).join('|');
    const typed = [...document.querySelectorAll('input,select,textarea')].map((e) => (/^(checkbox|radio)$/.test(e.type) ? e.checked : e.value)).join('|'), look = [...document.querySelectorAll('body *')].slice(0, 3000).map((e) => `${e.className?.baseVal ?? e.className}${e.getAttribute('style') || ''}${e.hidden ? 'h' : ''}`).join('|') + document.documentElement.className + (document.documentElement.getAttribute('style') || '') + document.body.className + JSON.stringify(document.documentElement.dataset);
    const box = [...document.querySelectorAll('dialog[open],[role=dialog],[role=alertdialog],[aria-modal=true]')].filter(shown).at(-1), a = document.activeElement; let store = ''; try { store = JSON.stringify(localStorage) + JSON.stringify(sessionStorage); } catch { /* not allowed here */ }
    return { exact: hash(text + marks + typed), look: hash(look), state: hash(`${text.replace(/\d+/g, '#')}${marks}${[...document.querySelectorAll(`${NATIVE},${ROLES}`)].filter(shown).length}`), words: text.length, text: text.slice(0, 4000), store: hash(store), printed: S.printed, at: location.hash, scroll: Math.round(scrollY), focus: a && a !== document.body ? S.path(a) : null, dialog: box ? { path: S.path(box), name: S.name(box).slice(0, 40), holds: box.contains(a), named: !!(box.getAttribute('aria-label') || box.getAttribute('aria-labelledby')) } : null, declared: [...document.querySelectorAll('[data-state]')].flatMap((e) => e.dataset.state.split(/\s+/)), playing: document.getAnimations().filter((x) => x.playState === 'running').length + document.querySelectorAll('canvas').length, media: [...document.querySelectorAll('video,audio')].map((m) => m.paused).join() };
  };
  /** Words that do not fit at the present width. */
  S.fit = () => { // measured against the true width: a phone zooms out until everything fits, and then innerWidth hides the fault
    const wide = document.documentElement.clientWidth, over = Math.round(Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - wide), cut = [], thin = [], off = []; let who = '';
    if (over > 1) { let far = wide + 1; for (const e of document.querySelectorAll('body *')) { const r = e.getBoundingClientRect(); if (r.right > far && r.width > 0 && getComputedStyle(e).position !== 'fixed' && !(function (n) { for (n = n.parentElement; n && n !== document.body; n = n.parentElement) if (/auto|scroll|hidden|clip/.test(getComputedStyle(n).overflowX)) return true; return false; })(e)) { far = r.right; who = S.name(e) || e.className || e.tagName.toLowerCase(); } } }
    for (const e of document.querySelectorAll('body *')) {
      const t = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.data).join(' ').replace(/\s+/g, ' ').trim(); if (t.length < 3 || !shown(e) || e.closest('[aria-hidden=true],svg')) continue; const c = getComputedStyle(e); if (parseFloat(c.width) <= 2 || /^rect\(/.test(c.clip) || c.clipPath !== 'none') continue;
      { const R = document.createRange(); R.selectNodeContents(e); const r = R.getBoundingClientRect(); let free = true; for (let n = e; n && n !== document.documentElement; n = n.parentElement) if (/auto|scroll/.test(getComputedStyle(n).overflowX)) { free = false; break; } if (free && r.left < wide - 4 && r.right > wide + 4) off.push(t.slice(0, 40)); }
      let box = null; for (let n = e, i = 0; n && n !== document.body && i < 3; n = n.parentElement, i++) { const k = getComputedStyle(n); if (/hidden|clip/.test(k.overflowX) || /hidden|clip/.test(k.overflowY)) { box = n; break; } }
      if (box && !/ellipsis/.test(getComputedStyle(box).textOverflow) && getComputedStyle(box).webkitLineClamp === 'none') { const R = document.createRange(); R.selectNodeContents(e); const r = R.getBoundingClientRect(), b = box.getBoundingClientRect(); if (b.width > 24 && b.height > 8 && ((r.right > b.right + 2 && r.left < b.right - 4) || (r.bottom > b.bottom + (parseFloat(c.lineHeight) || parseFloat(c.fontSize) * 1.2) * 0.5 && r.top < b.bottom - 4)) && !/auto|scroll/.test(k2(box))) cut.push(t.slice(0, 40)); }
      if (t.split(' ').length >= 3 && !/^(inline|contents)/.test(c.display) && !/vertical|sideways/.test(c.writingMode)) { const R = document.createRange(); R.selectNodeContents(e); const lines = new Set([...R.getClientRects()].filter((q) => q.width > 1).map((q) => Math.round(q.top / 4))).size; if (lines >= 3 && t.length / lines < 9) thin.push(t.slice(0, 40)); }
    }
    return { over, who: String(who).slice(0, 40), cut: [...new Set(cut)], thin: [...new Set(thin)], off: [...new Set(off)] }; function k2(n) { const k = getComputedStyle(n); return k.overflowX + k.overflowY; }
  };
  S.longer = () => { const w = document.createTreeWalker(document.body, 4); let n = 0; while (w.nextNode()) { const t = w.currentNode; if (t.parentElement.closest('script,style,svg,textarea,[aria-hidden=true]') || !/\p{L}{3}/u.test(t.data)) continue; t.data = t.data.replace(/\p{L}{4,}/gu, (x) => x + x.slice(-Math.max(1, Math.round(x.length * 0.35))).toLowerCase()); n++; } return n; };
  S.style = (path) => { const e = document.querySelector(path); if (!e) return ''; const one = (n, p) => { if (!n) return ''; const c = getComputedStyle(n, p); return [c.outlineStyle === 'none' || parseFloat(c.outlineWidth) === 0 ? '' : `${c.outlineStyle} ${c.outlineWidth} ${c.outlineColor}`, c.boxShadow, c.borderColor, c.borderWidth, c.backgroundColor, c.color, c.textDecorationLine, c.transform, c.opacity, c.filter].join(';'); }; return [one(e), one(e, '::before'), one(e, '::after'), one(e.firstElementChild), one(e.matches('input') ? e.nextElementSibling : null), one(e.parentElement), one(e.closest('label')), one(e.labels?.[0])].join('/'); };
  /** Forms that send something: each with the button that sends it. A search is not one. */
  S.forms = () => [...document.querySelectorAll('form')].filter(shown).map((f) => { const send = [...f.elements].find((e) => /^(submit|image)$/.test(e.type) && shown(e)), asks = [...f.elements].filter((e) => /^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName) && !/^(hidden|submit|button|reset|image|search)$/.test(e.type)); return send && asks.length && f.method !== 'dialog' && !f.closest('[role=search]') ? { path: S.path(f), send: S.path(send) } : null; }).filter(Boolean);
  /** Fills a form in as somebody would who wants to be done. What is there already stays, or with `other` gives way to another choice. Says what still is not right. */
  S.write = (path, other = false) => {
    const f = document.querySelector(path); if (!f) return null; const tell = (e, ...l) => { for (const t of l) e.dispatchEvent(new Event(t, { bubbles: true })); }, put = (e, v) => { Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), 'value').set.call(e, v); tell(e, 'input', 'change', 'blur', 'focusout'); }, two = (n) => String(n).padStart(2, '0'), day = (n) => { const d = new Date(Date.now() + n * 864e5); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`; };
    const chosen = new Set(); for (let round = 0; round < 2; round++) for (const e of [...f.elements]) {
      if (e.disabled || e.readOnly || /^(FIELDSET|OUTPUT|BUTTON|OBJECT)$/.test(e.tagName) || /^(hidden|submit|button|reset|image|file)$/.test(e.type)) continue; const about = `${e.type} ${e.autocomplete} ${e.name} ${e.id} ${S.name(e)}`.toLowerCase();
      if (e.type === 'radio') { const all = [...f.elements].filter((x) => x.type === 'radio' && x.name === e.name); if (other && !chosen.has(e.name)) { chosen.add(e.name); all.findLast((x) => !x.disabled && !x.checked)?.click(); } else if (!all.some((x) => x.checked)) all.find((x) => !x.disabled)?.click(); } else if (e.type === 'checkbox') { if (e.required && !e.checked) e.click(); } else if (e.tagName === 'SELECT') { if (other && !chosen.has(e)) { chosen.add(e); const o = [...e.options].findLast((x) => x.value && !x.disabled); if (o) put(e, o.value); } else if (!e.value || !e.selectedOptions.length) { const o = [...e.options].find((x) => x.value && !x.disabled); if (o) put(e, o.value); } }
      else if (!e.value) { const words = e.tagName === 'TEXTAREA' ? ['A few words to try this form.'] : e.type === 'date' ? [day(7), e.min, day(1), e.max] : e.type === 'time' ? ['10:00', e.min] : e.type === 'datetime-local' ? [`${day(7)}T10:00`, e.min] : /number|range/.test(e.type) ? [e.min, '1', '2', e.max] : e.type === 'month' ? [day(7).slice(0, 7)] : e.type === 'week' ? ['2030-W10'] : /mail/.test(about) ? ['someone@example.org'] : e.type === 'url' ? ['https://example.org'] : e.type === 'password' ? ['Correct-Horse-9'] : /tel|phone|mobil/.test(about) ? ['01632 960123', '01632960123', '+441632960123'] : ['Ada Example', '12345', 'AB12 3CD', '10', '4242 4242 4242 4242', '12/30']; for (const w of words.filter(Boolean)) { put(e, e.maxLength > 0 ? w.slice(0, e.maxLength) : w); if (e.checkValidity()) break; } }
    }
    return { wrong: [...f.elements].filter((e) => e.willValidate && !e.checkValidity()).map(S.name) };
  };
  /** How far what a control opened lies from the control itself: only small things that float, not sheets, dialogs or drawers. */
  S.gap = (path) => {
    const e = document.querySelector(path); if (e?.getAttribute('aria-expanded') !== 'true') return null; const b = document.getElementById(e.getAttribute('aria-controls') || '') || e.popoverTargetElement; if (!b || !shown(b) || b.matches('dialog,[role=dialog],[aria-modal=true]')) return null;
    if (!/absolute|fixed/.test(getComputedStyle(b).position)) return null; const r = e.getBoundingClientRect(), k = b.getBoundingClientRect(); if (k.width > innerWidth * 0.8 || k.height > innerHeight * 0.9) return null;
    return { x: Math.round(Math.max(0, k.left - r.right, r.left - k.right)), y: Math.round(Math.max(0, k.top - r.bottom, r.top - k.bottom)) };
  };
  S.typed = (path) => { const f = document.querySelector(path); return f ? [...f.elements].filter((e) => /^(INPUT|TEXTAREA)$/.test(e.tagName) && !/^(hidden|submit|button|reset|image|file|checkbox|radio|password|range|color)$/.test(e.type)).map((e) => ({ at: S.path(e), name: S.name(e), value: e.value })) : []; };
  /** Tells the page what is marked, as a press would have. */
  S.retell = () => { let n = 0; for (const e of document.querySelectorAll('input[type=radio],input[type=checkbox],select')) if (e.tagName === 'SELECT' ? e.selectedIndex > 0 : e.checked) { n++; for (const t of ['input', 'change']) e.dispatchEvent(new Event(t, { bubbles: true })); } return n; };
  S.lines = () => document.body.innerText.split('\n').map(clean).filter(Boolean);
  S.active = () => { let a = document.activeElement; if (!a || a === document.body || a === document.documentElement) return null; const r = a.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, top = document.elementFromPoint(x, y); let bar = null; for (let n = top; n && n !== document.body; n = n.parentElement) if (/fixed|sticky/.test(getComputedStyle(n).position)) { bar = n; break; } return { path: S.path(a), name: S.name(a) || a.tagName.toLowerCase(), parts: /^(date|time|month|week|datetime-local)$/.test(a.type), /* Tab goes through day, month and year */ unseen: a.matches('input[type=range],input[type=color],canvas,iframe,video,audio'), /* their mark is drawn where no script can read it */ hidden: !!bar && !bar.contains(a) && top !== a && !a.contains(top), over: bar ? S.name(bar).slice(0, 24) : '' }; };
}

/* ── From outside ──────────────────────────────────────────────────────── */

const faultsIn = (f) => ({ low: (f.low || []).filter((l) => l.ratio), unnamed: f.unnamed || 0, small: f.small24 || 0 });
const called = (c) => `${c.name ? `"${c.name}"` : `a ${c.tag} without a name`}`;
/** Groups widths into ranges: [320, 360, 400, 800] → "320 to 400 and 800 px". */
const ranges = (l, step) => { const out = []; for (const w of l) { const r = out.at(-1); if (r && w - r[1] <= step) r[1] = w; else out.push([w, w]); } return some(out.map(([a, b]) => (a === b ? `${a}` : `${a} to ${b}`)), 4); };

/** Has anything changed outside the control itself? Its own pressed or focused look is not a result. */
function elsewhere(a, b, spot) {
  const p = decodePNG(a), q = decodePNG(b); if (p.width !== q.width || p.height !== q.height) return true; const x0 = spot.x - spot.w / 2 - 8, x1 = spot.x + spot.w / 2 + 8, y0 = spot.y - spot.h / 2 - 8, y1 = spot.y + spot.h / 2 + 8; let n = 0;
  for (let y = 0; y < p.height; y++) for (let x = 0; x < p.width; x++) { if (x > x0 && x < x1 && y > y0 && y < y1) continue; const o = (y * p.width + x) * 4; if (Math.abs(p.data[o] - q.data[o]) > 24 || Math.abs(p.data[o + 1] - q.data[o + 1]) > 24 || Math.abs(p.data[o + 2] - q.data[o + 2]) > 24) if (++n > 40) return true; }
  return false;
}

/** Works a page. Returns { findings, states, presses, widths, ... }; each finding is { rule, level, say, fix, where }. */
export async function attempt(target, { phone = false, presses = 60, quick = false, sheet = null, flow = null, budget = 75_000 } = {}) {
  const here = /^https?:\/\//i.test(target); if (here && !/^(localhost|127\.\d+\.\d+\.\d+|\[::1\]|.*\.localhost)$/.test(new URL(target).hostname)) throw usage(`${new URL(target).hostname} is not this machine. This presses every control, "Delete" too, so it only works on files and on pages served here.`);
  const began = Date.now(), over = () => Date.now() - began > budget, found = [], add = (rule, where, say) => { if (!found.some((f) => f.rule === rule && f.say === say)) found.push({ rule, level: RULES[rule].level, where, say, fix: RULES[rule].fix }); };
  const W = phone ? 390 : 1280, H = phone ? 844 : 900, PROBE = `(${probe})(window)`;
  return browse(target, async (b) => {
    const p = await b.tab({ width: W, height: H, phone }), states = new Map(), pressed = new Set(), kinds = new Map(), dead = [], unsure = new Set(), asked = [], shots = [], declared = new Set(); let count = 0, cut = false;
    // A page that never rests hides what a press does, and every wait takes its full time: try it with less movement, and say so
    const soft = {}, restless = async () => { const a = Date.now(); await p.settle(600); return Date.now() - a > 570; }; let moves = false, calmed = false;
    await p.load(); if (await restless()) { soft['prefers-reduced-motion'] = 'reduce'; await p.settings(soft); await p.load(); calmed = true; if (await restless()) { moves = true; p.pace(350); } }
    for (const e of new Set(p.log.errors)) add('error', 'on opening', `The page throws on opening: ${e}`); for (const m of new Set(p.log.missing)) add('error', 'on opening', `${m} is not there.`); p.log.errors.length = p.log.missing.length = 0;
    const picture = async (label) => { if (shots.length < 24) shots.push({ label, jpeg: (await p.shot({ x: 0, y: 0, width: W, height: H }, 'jpeg')).toString('base64') }); };
    const base = await p.run('__sn.now()'), first = await p.run(PROBE), start = { ...faultsIn(first), over: await p.run('__sn.fit().over') }; await p.run('scrollTo(0,0)'); states.set(base.state, { way: [], label: 'as it opens' }); for (const d of base.declared) declared.add(d); if (sheet) await picture('as it opens');

    /** Does one thing to one control. Returns what the page was before and is after. */
    const act = async (c) => {
      const spot = await p.run(`__sn.spot(${JSON.stringify(c.face)})`); if (!spot) return null; await p.settle(400); let now = (await p.run(`__sn.spot(${JSON.stringify(c.face)})`)) || spot; 
      if (!now.free && !now.away) { await p.run(`document.querySelector(${JSON.stringify(c.path)})?.focus()`); await p.settle(600); now = (await p.run(`__sn.spot(${JSON.stringify(c.face)})`)) || now; } // some lie under a row that is swiped aside, and come out for the keyboard
      await p.hover(now.x, now.y); await p.settle(300);
      const before = await p.run('__sn.now()'), log = { r: p.log.requests.length, m: p.log.moved.length, d: p.log.downloads, g: p.log.dialogs.length, e: p.log.errors.length }, clip = { x: 0, y: 0, width: W, height: H }, was = await p.shot(clip); let how = 'press';
      if (c.tag === 'select') { how = 'choose'; await p.run(`(()=>{const e=document.querySelector(${JSON.stringify(c.path)}),i=[...e.options].findIndex((o,k)=>k!==e.selectedIndex&&!o.disabled);if(i<0)return;e.focus();e.selectedIndex=i;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))})()`); } else if (c.tag === 'textarea' || (c.tag === 'input' && !/^(checkbox|radio|submit|button|reset|image|file|color|range)$/.test(c.type)) || c.role === 'textbox') { how = 'type'; await p.press(now.x, now.y); const kind = { email: 'someone@example.org', tel: '5550100', url: 'https://example.org', number: '7', date: '', time: '', month: '', week: '', 'datetime-local': '' }[c.type]; if (kind !== '') await p.type(kind || 'qzxv'); } else if (c.type === 'range') { how = 'move'; await p.press(now.x, now.y); await p.key('ArrowRight'); } else if (c.type === 'file' || c.type === 'color') return { skip: true }; else if (now.away) return { skip: true }; /* a skip link waits outside the picture until Tab brings it in */ else if (!now.free && now.keys) { await p.run(`document.querySelector(${JSON.stringify(c.path)})?.focus()`); await p.key('Enter'); } /* made for the keyboard: a pointer goes through it on purpose */ else if (!now.free) return { covered: now.over }; else await p.press(now.x, now.y);
      await sleep(30); await p.settle(900); let after = await p.run('__sn.now()').catch(() => null); if (!after) { await p.load(); return { left: true, before }; }
      const said = { requests: p.log.requests.slice(log.r), moved: p.log.moved.slice(log.m), downloads: p.log.downloads - log.d, dialogs: p.log.dialogs.slice(log.g), errors: p.log.errors.slice(log.e) };
      let changed = after.exact !== before.exact || (!moves && after.look !== before.look) || after.at !== before.at || after.store !== before.store || after.printed !== before.printed || after.media !== before.media || Math.abs(after.scroll - before.scroll) > 2 || (after.focus !== before.focus && after.focus !== c.path) || said.requests.length || said.moved.length || said.downloads || said.dialogs.length;
      if (!changed && !said.errors.length) { if (before.playing > 0 || moves) changed = 'unsure'; else if (how !== 'type') { await sleep(120); const is = await p.shot(clip); if (!is.equals(was) && elsewhere(was, is, now)) changed = true; } }
      return { before, after, changed, how, ...said };
    };
    /** A handle that is dragged answers to the arrow keys, not to a press: at once, or after Space has lifted it. */
    const byArrows = async (c) => { const b4 = await p.run(`(()=>{document.querySelector(${JSON.stringify(c.path)})?.focus();return __sn.now()})()`); for (const k of ['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft', 'Space', 'ArrowDown']) { await p.key(k); await p.settle(350); const n = await p.run('__sn.now()').catch(() => null); if (!n) return false; if (n.exact !== b4.exact || n.store !== b4.store) return true; } return false; };
    const replay = async (way) => { await p.load(); for (const c of way) { const r = await act(c); if (!r || !r.after) return false; } p.log.errors.length = 0; return true; };

    // 1. Every control, and every state behind it
    const queue = [{ way: [], state: base.state }], depth = quick ? 1 : 3, forms = new Map();
    for (let q; (q = queue.shift());) {
      if (!(await replay(q.way))) continue; for (const f of await p.run('__sn.forms()')) if (!forms.has(f.path)) forms.set(f.path, { ...f, way: q.way }); const all = await p.run('__sn.controls()'), list = all.filter((c) => { const id = `${c.path}|${c.name}`; if (pressed.has(id) || c.off || c.current) return false; const n = kinds.get(c.family) || 0, near = kinds.get(`${c.kin}|${c.type}`) || 0; if (n >= 2 || near >= 8) return false; kinds.set(c.family, n + 1); kinds.set(`${c.kin}|${c.type}`, near + 1); pressed.add(id); return true; });
      let dirty = false;
      for (const c of list) {
        if (count >= presses || over()) { cut = true; break; } if (dirty) { if (!(await replay(q.way))) break; dirty = false; }
        const where = q.way.length ? `after ${q.way.map(called).join(', ')}` : 'at the start', href = c.href;
        if (c.tag === 'a' && href && /^#./.test(href)) { if (!(await p.run(`!!(document.getElementById(${JSON.stringify(decodeURIComponent(href.slice(1)))})||document.getElementsByName(${JSON.stringify(href.slice(1))}).length||${JSON.stringify(href === '#top')})`))) { const r = await act(c); count++; dirty = true; if (!r?.changed || r.after?.exact === r.before?.exact) add('nowhere', where, `${called(c)} points at ${href}, which is not on the page.`); continue; } }
        // A phone number or an address for mail opens another program, which nobody closes again here: it is read, not pressed.
        if (href && /^(?!https?:|javascript:|blob:|data:)[a-z][a-z0-9+.-]*:/i.test(href)) { if (/^[a-z][a-z0-9+.-]*:(\/\/)?$/i.test(href.trim()) || (/^tel:/i.test(href) && !/\d/.test(href))) add('nowhere', where, `${called(c)} leads to "${href}", which is nobody.`); continue; }
        const r = await act(c); count++; if (!r || r.skip) continue; if (r.covered !== undefined) { if (q.way.length === 0) add('dead', where, `${called(c)} cannot be pressed: ${r.covered ? `"${r.covered}" lies` : 'something lies'} over it.`); continue; } if (r.left) { dirty = true; continue; }
        for (const e of new Set(r.errors)) add('error', where, `${called(c)} makes the page throw: ${e}`); p.log.errors.length = 0;
        for (const to of r.moved) if (to.startsWith('/') && !here) { const file = decodeURIComponent(to.split(/[?#]/)[0]), ok = await fetch(b.base + file).then((x) => x.ok).catch(() => false); if (!ok) add('nowhere', where, `${called(c)} leads to ${file}, which is not there.`); }
        const onlyTop = href === '#' && r.after.exact === r.before.exact && r.after.look === r.before.look && !r.requests.length && !r.moved.length;
        if ((!r.changed && !r.errors.length) || (onlyTop && !/top/i.test(c.name))) { if (r.how === 'press') { if (c.tag !== 'a' && await byArrows(c)) dirty = true; else dead.push({ c, where }); } continue; }
        if (r.changed === 'unsure') { unsure.add(called(c)); dirty = true; continue; } dirty = true; for (const d of r.after.declared) declared.add(d); if (r.requests.length) asked.push({ c, way: q.way, requests: r.requests, said: r.after });
        if (r.how === 'type' && (c.type === 'search' || /search|find|filter/i.test(`${c.name} ${c.path}`)) && r.after.words < r.before.words * 0.8 && r.before.words - r.after.words > 60) { const old = new Set(r.before.text.split(' ')), fresh = r.after.text.split(' ').filter((w) => !old.has(w) && w !== 'qzxv'); if (fresh.length < 2) add('no-result', where, `${called(c)}: with a word that matches nothing, the list goes empty and nothing says why.`); }
        const vanished = !(await p.run(`(()=>{const e=document.querySelector(${JSON.stringify(c.path)});return !!e&&__sn.name(e)===${JSON.stringify(c.name)}&&e.getClientRects().length>0})()`)); if (vanished && !r.after.focus && r.how === 'press' && c.native && !r.moved.length) add('focus-lost', where, `After ${called(c)} the focus is nowhere: whoever uses the keyboard starts again at the top.`);
        const gap = r.how === 'press' && (await p.run(`__sn.gap(${JSON.stringify(c.path)})`)); if (gap && (gap.x > 24 || gap.y > 80)) add('far', where, `${called(c)} opens something ${Math.max(gap.x, gap.y)} px away from itself.`);
        if (r.after.dialog && !r.before.dialog) {
          const name = r.after.dialog.name || called(c); if (!r.after.dialog.holds) add('outside', where, `${called(c)} opens a dialog and the focus stays behind it.`); await p.key('Escape'); await p.settle(700); const gone = await p.run('__sn.now()'); if (gone.dialog) add('escape', where, `Escape does not close "${name}".`);
          if (!(await replay([...q.way, c]))) continue;
        }
        const now = await p.run('__sn.now()'); if (states.has(now.state)) continue; const label = `${r.how === 'type' ? 'typing in' : r.how === 'choose' ? 'choosing in' : 'after'} ${c.name || c.tag}`; states.set(now.state, { way: [...q.way, c].map((x) => x.name || x.tag), label });
        const facts = await p.run(PROBE).catch(() => null); if (sheet) { await p.run(`window.scrollTo(0,${now.scroll})`); await picture([...q.way.map((x) => x.name), label].filter(Boolean).join(' → ')); }
        if (facts) { const f = faultsIn(facts), seen = new Set(start.low.map((l) => l.text)), low = f.low.filter((l) => !seen.has(l.text) && !base.text.includes(l.text)); if (low.length) add('state-contrast', label, `${label}: ${plural(low.length, 'text')} too faint, worst "${low[0].text}" at ${low[0].ratio}:1.`); if (f.unnamed > start.unnamed) add('state-name', label, `${label}: ${plural(f.unnamed - start.unnamed, 'control')} without a name.`); const now_ = await p.run('__sn.fit().over'); if (now_ > 1 && !(start.over > 1)) add('wide', label, `${label}: ${now_} px wider than the screen.`); }
        if (q.way.length + 1 < depth && states.size < 24) queue.push({ way: [...q.way, c], state: now.state });
      }
      if (cut) break;
    }
    if (dead.length) { const names = [...new Map(dead.map((d) => [d.c.name.replace(/[\d.,:/-]+/g, '#') || d.c.path, called(d.c)])).values()]; add('dead', dead[0].where, `Nothing happens on ${some(names, 8)}${dead.length > names.length ? ' (and others like them)' : ''}.`); }

    // 2. Every form filled in and sent: to a server that takes it, that refuses it, that is gone, and that is slow while somebody presses twice
    const sent = [], unsent = [], handled = new Set();
    for (const f of [...forms.values()].slice(0, quick ? 1 : 3)) {
      if (over()) { cut = true; break; }
      const go = async (how, twice = false) => {
        if (!(await replay(f.way))) return null; const wrong = (await p.run(`__sn.write(${JSON.stringify(f.path)})`))?.wrong; await p.settle(500); const c = (await p.run('__sn.controls()')).find((x) => x.path === f.send); if (!c || c.off || wrong?.length) return { c, wrong: wrong || [], off: !!c?.off };
        const spot = await p.run(`__sn.spot(${JSON.stringify(c.face)})`); if (!spot?.free || spot.away) return null; await p.settle(300); const at = await p.run(`__sn.spot(${JSON.stringify(c.face)})`), old = new Set(await p.run('__sn.lines()')), typed = await p.run(`__sn.typed(${JSON.stringify(f.path)})`), before = await p.run('__sn.now()'), log = { w: p.log.writes.length, m: p.log.moved.length, e: p.log.errors.length }, read = async () => (await p.run('__sn.lines()')).filter((l) => !old.has(l));
        p.cut(how === 'gone'); p.server(how === 'gone' ? null : how); let during = []; if (how.never) await p.run('__sn.fast=40');
        try { await p.press(at.x, at.y); if (twice) { await sleep(90); await p.press(at.x, at.y); await sleep(200); during = await read().catch(() => []); } await sleep(how.never ? 2600 : how.wait || 0); await sleep(120); await p.settle(1500); const after = await p.run('__sn.now()').catch(() => null), is = new Map((await p.run(`__sn.typed(${JSON.stringify(f.path)})`).catch(() => [])).map((t) => [t.at, t.value])); return { c, writes: p.log.writes.slice(log.w), moved: p.log.moved.slice(log.m), threw: p.log.errors.length > log.e, still: !!after && ['exact', 'look', 'focus', 'store', 'printed', 'at'].every((k) => after[k] === before[k]), says: after ? await read() : [], during, gone: typed.filter((t) => t.value && is.get(t.at) === '').map((t) => t.name) }; } finally { p.cut(false); p.server(null); p.log.errors.length = 0; }
      };
      const ok = await go({ status: 200 }); if (!ok) continue; const who = ok.c ? called(ok.c) : 'The button', where = f.way.length ? `after ${f.way.map(called).join(', ')}` : 'at the start'; handled.add(f.send);
      if (!ok.writes?.length) { if (!ok.moved?.length && (ok.wrong?.length || ok.off || ok.still || ok.says?.length)) unsent.push(`${who}${ok.wrong?.length ? `: could not fill in ${some(ok.wrong.map((w) => `"${w}"`), 3)}` : ok.off ? ' stays switched off' : ok.says?.length ? ` answers "${ok.says[0].slice(0, 60)}"` : ''}`); if (ok.still && !ok.moved.length) add('dead', where, `${who}: with everything filled in, nothing is sent and nothing is said.`); continue; }
      sent.push(who); const slow = await go({ status: 200, wait: 600 }, true), no = await go({ status: 500 }), gone = await go('gone'), same = (a, b) => a.length && a.length === b.length && a.every((l, i) => l === b[i]), quote = (l) => `"${l.slice(0, 2).join(' ').slice(0, 90)}"`, one = (l) => new Set(l.map((w) => `${w.to}|${w.key || ''}`)).size;
      if (slow?.writes?.length > ok.writes.length && !(slow.writes.every((w) => w.key) && one(slow.writes) === one(ok.writes))) add('twice', where, `${who} pressed twice sends it twice (${slow.writes[0].to.slice(0, 60)}).`);
      if (!ok.says.length) add('silence', where, `${who}: the server takes it and the page does not say so.`);
      if (!quick && slow?.writes) { const never = await go({ never: true }); if (never?.says && !never.threw && same(never.says, slow.during)) add('endless', where, `${who}: the server never answers, and after a minute and a half the page still says ${quote(never.says)}.`); else if (never?.says && !never.says.length) add('endless', where, `${who}: the server never answers, and after a minute and a half the page has said nothing.`); }
      for (const [r, why] of [[no, 'The server refuses it (500)'], [gone, 'The connection is cut']]) { if (!r?.says) continue; if (!r.says.length) add('silence', where, `${who}: ${why.replace(/^T/, 't')} and the page says nothing.`); else if (slow && same(r.says, slow.during) && !same(r.says, ok.says)) add('silence', where, `${who}: ${why.replace(/^T/, 't')} and the page still says ${quote(r.says)}.`); else if (same(r.says, ok.says) && !ok.threw) add('untrue', where, `${who}: ${why.replace(/^T/, 't')} and the page says the same as when it is taken: ${quote(r.says)}.`); if (r.gone.length) add('lost', where, `${who}: ${why.replace(/^T/, 't')} and ${some(r.gone.map((g) => `"${g}"`), 3)} ${r.gone.length === 1 ? 'is' : 'are'} empty again.`); }
    }
    // Away and Back: the browser fills the form in again and tells no script
    if (!quick && [...forms.values()].some((f) => !f.way.length) && !over()) {
      await p.load(); for (const f of forms.values()) if (!f.way.length) await p.run(`__sn.write(${JSON.stringify(f.path)},true)`); await p.settle(600); const full = await p.run('__sn.lines()'); await p.leave(); const back = new Set(await p.run('__sn.lines()')); if (await p.run('__sn.retell()')) { await p.settle(600); const told = new Set(await p.run('__sn.lines()')), lost = full.filter((l) => !back.has(l) && told.has(l)); if (lost.length) add('back', 'after Back', `Away and Back: the form is marked as before, and the page shows something else. ${some(lost.map((l) => `"${l.slice(0, 40)}"`), 3)} ${lost.length === 1 ? 'is' : 'are'} missing until somebody presses again.`); }
    }
    // Other presses that ask a server, which does not answer
    for (const a of asked.filter((x) => !handled.has(x.c.path)).slice(0, quick ? 2 : 6)) { if (over()) { cut = true; break; } if (!(await replay(a.way))) continue; p.cut(true); const r = await act(a.c); await sleep(400); p.cut(false); const end = r?.after && (await p.run('__sn.now()')); if (!end) continue; const old = new Set(r.before.text.split(' ')), fresh = end.text.split(' ').filter((w) => !old.has(w)); if (fresh.length < 2 || (here && end.exact === a.said.exact)) add('silence', a.way.length ? 'later' : 'at the start', `${called(a.c)} asks a server (${a.requests[0].slice(0, 60)}). With the connection cut, ${here && end.exact === a.said.exact ? 'the page says the same as when it worked' : 'the page says nothing'}.`); }

    // 3. Widths between the usual ones
    await p.load(); const step = quick ? 80 : 40, wide = new Map(), snip = new Map(), thin = new Map(), widths = []; const note = (m, k, w) => m.set(k, [...(m.get(k) || []), w]);
    for (let w = 320; w <= (quick ? 1440 : 1920); w += step) { await p.size(w, H, false); await p.run('new Promise((r)=>requestAnimationFrame(()=>setTimeout(r,25)))'); let f = await p.run('__sn.fit()'); if (f.over > 1 || f.cut.length) { await p.settle(600); f = await p.run('__sn.fit()'); } /* what is drawn again after a change of size may come late */ widths.push(w); if (f.over > 1) note(wide, f.who, w); for (const t of f.cut) note(snip, t, w); for (const t of f.thin) note(thin, t, w); }
    const spread = (m) => { const by = new Map(); for (const [t, l] of m) { const r = ranges(l, step); by.set(r, [...(by.get(r) || []), t]); } return by; };
    if (wide.size) { const all = [...new Set([...wide.values()].flat())].sort((x, y) => x - y); add('wide', 'widths', `Wider than the screen from ${ranges(all, step)} px. Pushed out by ${some([...wide.keys()].filter(Boolean).map((x) => `"${x}"`), 3) || 'something without words'}.`); }
    for (const [r, l] of [...spread(snip)].slice(0, 4)) add('cut', 'widths', `Words are cut off at ${r} px: ${some(l.map((t) => `"${t}"`), 3)}.`); for (const [r, l] of [...spread(thin)].slice(0, 4)) add('squeezed', 'widths', `About one word to a line at ${r} px: ${some(l.map((t) => `"${t}"`), 3)}.`);
    await p.size(W, H, phone); const calm = await p.run('new Promise((r)=>setTimeout(()=>r(__sn.fit()),60))');

    // 4. Settings
    const grown = await p.run(`(()=>{const m=()=>{const o=[];for(const e of document.querySelectorAll('body *')){if([...e.childNodes].some((n)=>n.nodeType===3&&n.data.trim())&&e.getClientRects().length)o.push(parseFloat(getComputedStyle(e).fontSize))}return o};const a=m();document.documentElement.style.fontSize='200%';const b=m();const still=b.filter((v,i)=>v<=a[i]*1.05).length;return{share:a.length?still/a.length:0,n:a.length}})()`), large = await p.run('new Promise((r)=>setTimeout(()=>r(__sn.fit()),60))');
    if (grown.share > 0.5 && grown.n > 4) add('fixed-text', 'settings', `${Math.round(grown.share * 100)}% of the text stays the same size when somebody asks the browser for larger text.`); else { const c = large.cut.filter((t) => !calm.cut.includes(t)); if (large.over > 1 && !(calm.over > 1)) add('large-text', 'settings', `With text at twice the size the page is ${large.over} px wider than the screen ("${large.who}").`); if (c.length) add('large-text', 'settings', `With text at twice the size, words are cut off: ${some(c.map((t) => `"${t}"`), 3)}.`); }
    if (!phone && grown.share <= 0.5) { await p.load(); await p.size(360, 800, false); const wait = "new Promise((r)=>setTimeout(()=>r(__sn.fit()),80))", small = await p.run(wait); await p.run("document.documentElement.style.fontSize='200%'"); const big = await p.run(wait), gone = [...big.cut, ...(big.over > 1 ? [] : big.off)].filter((t) => ![...small.cut, ...small.off].includes(t)); if (big.over > 1 && !(small.over > 1)) add('large-text', 'settings', `On a phone (360 px) with text at twice the size the page is ${big.over} px wider than the screen ("${big.who}").`); if (gone.length) add('large-text', 'settings', `On a phone (360 px) with text at twice the size, words are cut off: ${some(gone.map((t) => `"${t}"`), 3)}.`); await p.size(W, H, phone); }
    await p.load(); await p.run('__sn.longer()'); await p.settle(500); const long = await p.run('__sn.fit()'), lc = long.cut.filter((t) => !calm.cut.some((x) => t.startsWith(x.slice(0, 6)))); if (long.over > 1 && !(calm.over > 1)) add('longer', 'settings', `With words a third longer the page is ${long.over} px too wide ("${long.who}").`); if (lc.length) add('longer', 'settings', `With words a third longer, ${plural(lc.length, 'text')} ${lc.length === 1 ? 'is' : 'are'} cut off: ${some(lc.map((t) => `"${t}"`), 2)}.`);
    await p.settings({ ...soft, 'prefers-color-scheme': 'dark' }); await p.load(); const dark = await p.run(PROBE).catch(() => null), light = JSON.stringify(first.grounds?.slice(0, 3)); let hasDark = false; if (dark && JSON.stringify(dark.grounds?.slice(0, 3)) !== light) { hasDark = true; const low = faultsIn(dark).low; if (low.length) add('dark-contrast', 'dark', `In the dark, ${plural(low.length, 'text')} too faint, worst "${low[0].text}" at ${low[0].ratio}:1.`); if (sheet) { await p.run('scrollTo(0,0)'); await picture('in the dark'); } } await p.settings(soft);

    const hosts = [...p.log.hosts]; if (hosts.length) { await p.others(true); await p.load({ patience: 1600, fonts: 10 }); const drawn = await p.run("performance.getEntriesByName('first-contentful-paint').length").catch(() => 1); await p.others(false); if (!drawn) add('blank', 'settings', `The page stays empty while ${some(hosts, 3)} ${hosts.length === 1 ? 'does' : 'do'} not answer.`); }

    // 5. The keyboard
    await p.load(); const all = (await p.run('__sn.controls()')).filter((c) => !c.off), stops = [], quiet = [], behind = []; let last = null, same = 0, trap = null;
    for (let i = 0; i < (quick ? 30 : 90) && !over(); i++) {
      await p.key('Tab'); await sleep(12); const a = await p.run('__sn.active()'); if (!a) { if (stops.length) break; continue; } if (stops.some((x) => x.path === a.path)) { if (a.path === last?.path) { if (++same > (a.parts ? 6 : 2)) { trap = a; break; } } else break; } const style = await p.run(`__sn.style(${JSON.stringify(a.path)})`); if (last && last.path !== a.path) { if ((await p.run(`__sn.style(${JSON.stringify(last.path)})`)) === last.style && !last.unseen) quiet.push(last.name); } if (a.hidden) behind.push(a.name); if (!(a.parts && last?.path === a.path)) last = { ...a, style }; if (!stops.some((x) => x.path === a.path)) stops.push(a);
    }
    if (trap && all.length > stops.length) add('trap', 'keyboard', `Tab does not get past "${trap.name}".`); if (quiet.length) add('no-mark', 'keyboard', `Nothing shows that Tab has reached ${some([...new Set(quiet)].map((x) => `"${x}"`), 4)}${quiet.length > 4 ? '' : ''}.`); if (behind.length) add('behind', 'keyboard', `Hidden behind a fixed bar when Tab reaches it: ${some([...new Set(behind)].map((x) => `"${x}"`), 3)}.`);
    if (!trap && stops.length < 85) { const reach = new Set(stops.map((x) => x.path)), roving = (c) => /^(tab|radio|option|menuitem|menuitemradio|menuitemcheckbox)$/.test(c.role) || c.type === 'radio'; const lost = all.filter((c) => !c.native && !roving(c) && ![...reach].some((x) => x === c.path || x.startsWith(`${c.path}>`))); if (lost.length) add('unreachable', 'keyboard', `Only a mouse can press ${some([...new Set(lost.map(called))], 5)}.`); }

    // 6. The states somebody promised
    let promised = null; if (flow) { const m = read(flow); promised = [...m.nodes.values()].filter((n) => n.kind === 'atomic' || n.kind === 'final').map((n) => n.path); const never = promised.filter((s) => !declared.has(s)); if (!declared.size) add('unseen', 'flow', 'No element carries data-state, so the flow cannot be compared. bind() in machine.js sets it.'); else if (never.length) add('unseen', 'flow', `In the flow and never seen on the page: ${some(never, 8)}.`); }
    if (sheet) { const cell = phone ? 260 : 420, tall = Math.round((cell * H) / W), cols = phone ? 5 : 3, esc = (t) => String(t).replace(/[&<>]/g, (x) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[x]), t = await b.tab({ width: cols * (cell + 16) + 16, height: 800 }); await t.write(`<!doctype html><style>body{margin:16px 0 16px 16px;font:15px/1.35 system-ui;background:#fff;color:#1c1c1c;display:grid;grid-template-columns:repeat(${cols},${cell}px);gap:20px 16px}figure{margin:0}img{width:${cell}px;height:${tall}px;display:block;outline:1px solid #ccc}figcaption{padding-top:6px;overflow-wrap:anywhere}</style>${shots.map((x, i) => `<figure><img src="data:image/jpeg;base64,${x.jpeg}"><figcaption>${i + 1}. ${esc(x.label)}</figcaption></figure>`).join('')}`); const h = await t.run('Math.ceil(document.documentElement.scrollHeight)'); await t.size(cols * (cell + 16) + 16, h, false); writeFileSync(resolve(sheet), await t.shot({ x: 0, y: 0, width: cols * (cell + 16) + 16, height: h })); await t.shut(); }
    const order = Object.keys(RULES); found.sort((x, y) => (x.level === y.level ? order.indexOf(x.rule) - order.indexOf(y.rule) : x.level === 'must' ? -1 : 1));
    return { target, browser: b.name, at: W, controls: all.length, presses: count, states: [...states.values()].map((s) => s.label), widths: [widths[0], widths.at(-1), step], tabs: stops.length, dark: hasDark, forms: { sent, unsent }, moves: moves ? 'always' : calmed ? 'unless asked not to' : null, unsure: [...unsure], cut, stopped: [...new Set(p.log.stopped)], findings: found, sheet: sheet ? resolve(sheet) : null, seconds: Math.round((Date.now() - began) / 100) / 10 };
  }, { inject: `(${helper})()`, timeoutMs: budget + 60_000 });
}

export function report(r) {
  const must = r.findings.filter((f) => f.level === 'must'), should = r.findings.filter((f) => f.level !== 'must'), show = (l) => l.map((f) => `  ${f.say}\n    ${f.fix} [${f.rule}]`).join('\n');
  return [`${plural(r.presses, 'press', 'presses')} on ${plural(r.controls, 'control')}, ${plural(r.states.length, 'state')}, widths ${r.widths[0]} to ${r.widths[1]} px, ${plural(r.tabs, 'stop')} by Tab, in ${r.seconds} s.${r.cut ? ' It ran out of presses or time, so some of the page was not tried (--presses 120).' : ''}`,
    must.length && `Does not work\n${show(must)}`, should.length && `Gives way\n${show(should)}`, r.forms?.sent.length && `Filled in and sent, to a server played here (it took it, refused it, was gone, was slow): ${some(r.forms.sent, 3)}.`, r.forms?.unsent.length && `Filled in, and nothing was sent. Look at it yourself: ${some(r.forms.unsent, 3)}.`, r.moves === 'always' ? `The page never stands still, not even when somebody asks for less movement. ${r.unsure.length ? `So nobody can say here whether anything happens on ${some(r.unsure, 5)}: press them yourself.` : ''}` : r.moves && 'The page moves by itself, so it was tried as somebody sees it who asked for less movement.', !r.findings.length && 'Nothing gave way. That says that it works, not that it is the right thing.', r.stopped.length && `Stopped on the way out, so nothing was changed elsewhere: ${some(r.stopped, 3)}.`, r.sheet && `Every state on one picture: ${r.sheet}. Look at it.`].filter(Boolean).join('\n\n');
}

const isMain = () => { try { return import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href; } catch { return false; } };
if (isMain()) {
  const argv = process.argv.slice(2), flag = (n) => { const i = argv.indexOf(`--${n}`); return i >= 0 && !!argv.splice(i, 1); }, take = (n) => { const i = argv.indexOf(`--${n}`); return i >= 0 ? argv.splice(i, 2)[1] : undefined; };
  try {
    const json = flag('json'), help = flag('help'), phone = flag('phone'), quick = flag('quick'), force = flag('force'), sheet = take('sheet'), presses = take('presses'), flowFile = take('flow'), odd = argv.find((a) => a.startsWith('--')); if (odd) throw usage(`${odd} is not an option of this command.`);
    if (!argv.length || help) { console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').match(/\/\*\*([\s\S]*?)\*\//)[1].replace(/^ \* ?/gm, '').trim()); if (!help) process.exitCode = 2; } else {
      if (argv.length > 1) throw usage('One page at a time.'); if (presses !== undefined && !(Number.isInteger(Number(presses)) && Number(presses) > 0)) throw usage('--presses is a whole number, such as 120.'); if (!/^https?:/i.test(argv[0]) && !existsSync(argv[0])) throw usage(`No such file: ${argv[0]}`);
      if (sheet) { if (!/\.png$/i.test(sheet)) throw usage('--sheet is a PNG file: --sheet states.png'); if (!existsSync(dirname(resolve(sheet)))) throw usage(`There is no folder ${dirname(sheet)}.`); if (existsSync(sheet) && !force) throw usage(`${sheet} is already there. Add --force to write over it.`); }
      let flow = null; if (flowFile) { try { flow = JSON.parse(readFileSync(flowFile, 'utf8')); } catch (e) { throw usage(`${flowFile} cannot be read: ${e.message}`); } }
      const r = await attempt(argv[0], { phone, quick, sheet, flow, ...(presses ? { presses: Number(presses), budget: Math.max(90_000, Number(presses) * 1500) } : {}) }); console.log(json ? JSON.stringify(r, null, 2) : report(r)); if (r.findings.some((f) => f.level === 'must')) process.exitCode = 1;
    }
  } catch (e) { console.error(e.message); process.exitCode = e.code === 'ENOBROWSER' ? 3 : 2; if (!e.code) throw e; }
}
