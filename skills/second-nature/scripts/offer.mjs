#!/usr/bin/env node
/**
 * second-nature · offer.mjs
 *
 * What a page gives a visitor on arrival, before anything is pressed: the things that can be pressed, by their names, and the facts on view.
 * And what a change took away: which of them are now behind a press (in a picker, a closed panel, a hidden part) and which are gone.
 * next.mjs asks this after every change. The other checks look at what is on a page; this one looks at what no longer is.
 *
 *   node offer.mjs page.html                      what it offers on arrival
 *   node offer.mjs before.html after.html         what the change took away     [--phone] [--json]
 *
 * It warns; it does not stop. Putting things behind a press is sometimes right: say so when you show the work.
 * It sees a page as it arrives. What a press, a scroll or a second screen reveals it does not follow.
 *
 * Exits: 0 nothing taken away, 1 something was, 2 usage, 3 no browser. Exports: READ, offer, lost, weigh, told. Importing runs nothing.
 */
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { browse } from './drive.mjs';

const usage = (message) => Object.assign(new Error(message), { code: 'EUSAGE' });

/** Runs in the page. Returns { press: [{ name, key, kind }], behind: [names], words: [texts on view], facts: [numbers, times and prices on view] }. */
export const READ = `(() => {
  const clean = (s) => String(s || '').replace(/\\s+/g, ' ').trim().slice(0, 90);
  const shown = (e) => { if (!e.isConnected) return false; if (e.closest('[aria-hidden="true"],[inert]')) return false; if (e.checkVisibility && !e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) return false; const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1; };
  const nameOf = (e) => clean(e.getAttribute('aria-label') || (e.getAttribute('aria-labelledby') || '').split(' ').map((id) => document.getElementById(id)?.textContent || '').join(' ') || (e.labels && [...e.labels].map((l) => l.textContent).join(' ')) || e.innerText || e.value || e.getAttribute('alt') || e.getAttribute('title') || e.getAttribute('placeholder') || e.querySelector('img[alt]')?.alt || '');
  const CAN = 'a[href],button,input:not([type=hidden]),select,textarea,summary,[role=button],[role=link],[role=tab],[role=option],[role=radio],[role=checkbox],[role=switch],[role=menuitem],[role=slider],[role=spinbutton],[tabindex]:not([tabindex^="-"]),[onclick]';
  const press = [], behind = [], seen = new Set();
  for (const e of document.querySelectorAll(CAN)) {
    if (e.disabled || e.closest('[data-sn-fill],.sn-fill,#sn-fill')) continue; // the bar of a draft that asks its owner is not for visitors
    const name = nameOf(e), kind = e.tagName === 'SELECT' ? 'picker' : e.tagName === 'INPUT' || e.tagName === 'TEXTAREA' ? 'field' : 'press';
    // a choice drawn as its label, with the real box tucked away, is on view when its label is: the label is what people press
    // the choices of one group share a name: the name is the group, not the choice, so it is no key for them
    if (shown(e) || (e.labels && [...e.labels].some(shown))) { const key = e.id || e.getAttribute('href') || (/^(radio|checkbox)$/.test(e.type) ? '' : e.getAttribute('name')) || ''; if (!seen.has(e)) { seen.add(e); press.push({ name, key, kind }); } if (e.tagName === 'SELECT') for (const o of e.options) behind.push(clean(o.textContent)); }
    else if (name) behind.push(name);
  }
  // what stands in the page and is not on view: a closed panel, a part that is hidden, a list that only opens
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), words = [], facts = [];
  for (let n; (n = walk.nextNode());) { const t = clean(n.nodeValue), p = n.parentElement; if (t.length < 2 || !p || p.closest('script,style,noscript,template,[data-sn-fill],.sn-fill,#sn-fill')) continue; if (shown(p)) { words.push(t); for (const f of t.match(/[£$€₹]\\s?\\d[\\d.,]*|\\b\\d{1,2}[:.]\\d{2}\\b|\\b\\d+(?:[.,]\\d+)?\\s?(?:%|km|m|kg|g|min|h|hrs?|am|pm|p)\\b/gi) || []) facts.push(f.toLowerCase().replace(/\\s/g, '')); } else if (!p.closest('select')) behind.push(t); }
  return { press, behind: [...new Set(behind.filter(Boolean))], words, facts };
})()`;

/**
 * What one page offers on arrival: { press, behind, words, facts }. `phone`: at 390 by 844 as a phone, else at 1280 by 900.
 * `first`: script text to run in the page before it is read, for trying a change without writing a file.
 */
export async function offer(target, { phone = false, first = '' } = {}) {
  if (!/^https?:\/\//i.test(target) && !existsSync(target)) throw usage(`No such file: ${target}`);
  return browse(target, async (b) => { const p = await b.tab(phone ? { width: 390, height: 844, phone: true } : { width: 1280, height: 900 }); await p.load(); await new Promise((r) => setTimeout(r, 350)); if (first) { await p.run(first); await new Promise((r) => setTimeout(r, 150)); } return p.run(READ); });
}

const plain = (s) => String(s).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim(), toks = (s) => plain(s).split(' ').filter(Boolean);
/** How much of the words of `a` are in `b`, 0 to 1. */
const within = (a, b) => { const x = toks(a), y = new Set(toks(b)); return x.length ? x.filter((w) => y.has(w)).length / x.length : 0; };
/** Names that differ only in a number are one kind of thing: "Court 1", "Court 2" … are "Court #". */
const sort = (list) => { const by = new Map(); for (const n of list) { const k = plain(n).replace(/\d+/g, '#'); if (!by.has(k)) by.set(k, []); by.get(k).push(n); } return [...by.values()].map((l) => (l.length > 1 ? `${l[0].replace(/\d+/, '…')} (${l.length} of them)` : l[0])); };

/**
 * What a change took away. `before` and `after` are what offer() gave. Returns { hidden, gone, facts, count }:
 * hidden: names that could be pressed and are now behind a press · gone: names that could be pressed and are nowhere now ·
 * facts: how many fewer numbers, times and prices are on view · count: how much it weighs (see weigh()).
 * A thing is still there when something to press has its id, its address or most of its words; rewording is not taking away.
 */
export function lost(before, after) {
  const keys = new Set(after.press.map((p) => p.key).filter(Boolean)), names = after.press.map((p) => p.name).filter(Boolean), onView = plain(after.words.join(' | ')), back = after.behind.map(plain);
  const hidden = [], gone = [], used = new Set();
  for (const p of before.press) {
    if (!p.name && !p.key) continue; if (p.key && keys.has(p.key)) continue;
    const same = names.findIndex((n, i) => !used.has(i) && (plain(n) === plain(p.name) || (toks(p.name).length > 1 && within(p.name, n) >= 0.7 && within(n, p.name) >= 0.5))); if (same >= 0) { used.add(same); continue; }
    if (!p.name) continue; const key = plain(p.name);
    if (back.some((b) => b === key || (key.length > 3 && b.includes(key)) || within(p.name, b) >= 0.6 || (b.length > 3 && key.includes(b)))) hidden.push(p.name);
    else if (key.length > 2 && ` ${onView} `.includes(` ${key} `)) continue; // still said in plain words: it can be read, though not pressed
    else gone.push(p.name);
  }
  const have = new Map(); for (const f of after.facts) have.set(f, (have.get(f) || 0) + 1); let fewer = 0; for (const f of new Set(before.facts)) if (!have.has(f)) fewer++;
  const out = { hidden: sort(hidden), gone: sort(gone), facts: fewer, pressed: before.press.length }; return { ...out, count: weigh({ hidden, gone, facts: fewer, pressed: before.press.length }) };
}

/**
 * How much a loss weighs, as a number of small faults: 0 when it is nothing to speak of. One thing reworded or merged is no loss.
 * It speaks when two things or more, or a quarter of all there was to press, went behind a press or away; or when half the facts on view went.
 */
export function weigh({ hidden, gone, facts = 0, pressed = 0 }) { const n = hidden.length + gone.length; return n >= 2 || (n >= 1 && pressed && n / pressed >= 0.25) ? n : facts >= 6 ? Math.ceil(facts / 3) : 0; }

/** The loss as lines for a person. Empty when there is nothing to say. */
export function told(l, { since = null } = {}) {
  if (!l || !l.count) return [];
  const list = (a) => a.slice(0, 6).join(' · ') + (a.length > 6 ? ` · and ${a.length - 6} more` : ''), out = [`Taken away from a visitor${since ? ` since version ${since}` : ''}, on arrival and before anything is pressed:`];
  if (l.hidden.length) out.push(`  now behind a press: ${list(l.hidden)}`); if (l.gone.length) out.push(`  gone: ${list(l.gone)}`); if (l.facts >= 6 && !l.hidden.length && !l.gone.length) out.push(`  ${l.facts} numbers, times or prices that were on view are not`);
  out.push('  If people came for these, put them back where they are seen. If it was meant, say so when you show it: no check here can tell.');
  return out;
}

const isMain = () => { try { return import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href; } catch { return false; } };
if (isMain()) {
  const argv = process.argv.slice(2), asJson = argv.includes('--json'), phone = argv.includes('--phone'), files = argv.filter((a) => !a.startsWith('--'));
  try {
    const odd = argv.find((a) => a.startsWith('--') && !['--json', '--phone', '--help'].includes(a)); if (odd) throw usage(`${odd} is not an option of this command.`);
    if (!files.length || files.length > 2 || argv.includes('--help')) { console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').match(/\/\*\*([\s\S]*?)\*\//)[1].replace(/^ \* ?/gm, '').trim()); process.exitCode = argv.includes('--help') ? 0 : 2; }
    else if (files.length === 1) { const o = await offer(files[0], { phone }); console.log(asJson ? JSON.stringify(o, null, 2) : [`${files[0]} offers on arrival${phone ? ', on a phone' : ''}:`, `  ${o.press.length} things to press: ${sort(o.press.map((p) => p.name || `(${p.kind} without a name)`)).slice(0, 14).join(' · ')}`, `  ${o.behind.length} behind a press`, `  ${o.words.length} pieces of text and ${o.facts.length} numbers, times or prices on view`].join('\n')); }
    else { const l = lost(await offer(files[0], { phone }), await offer(files[1], { phone })); console.log(asJson ? JSON.stringify(l, null, 2) : told(l).join('\n') || 'Nothing a visitor could press or read on arrival was taken away.'); process.exitCode = l.count ? 1 : 0; }
  } catch (e) { if (e.code === 'ENOBROWSER') { console.error(e.message); process.exitCode = 3; } else if (e.code === 'EUSAGE') { console.error(e.message); process.exitCode = 2; } else throw e; }
}
