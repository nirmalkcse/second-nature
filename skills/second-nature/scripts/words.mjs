#!/usr/bin/env node
/**
 * second-nature · words.mjs
 *
 * The words of a page, weighed as a visitor gets them: how many there are, what runs over its length, what is said twice,
 * what says nothing, and where too many choices stand in one row. It names what to cut. It never rewrites.
 *
 *   node words.mjs page.html            what could go, the heaviest first     [--phone] [--all] [--json]
 *
 * The lengths are those of references/writing.md, section 11, with one word of grace: conventions, not measurements.
 * It reads the page as it arrives, in English: words are counted by spaces, and the padding it knows is English padding.
 * The words of a table are counted on the page and not against the first view: a table is looked up, not read.
 * A button or a label is measured by its name, the first piece of text in it. A line with a figure in it is a fact, and a fact may recur.
 * A long sentence can be the right one, and a heading may repeat on purpose: it warns, and the writer decides.
 *
 * Exits: 0 nothing to cut, 1 something, 2 usage, 3 no browser. Exports: READ, read, weigh, told. Importing runs nothing.
 */
import { readFileSync, realpathSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { browse } from './drive.mjs';

const usage = (message) => Object.assign(new Error(message), { code: 'EUSAGE' });

/** Run in the page: every piece of text a visitor can see, with the kind of thing it is and where it stands. */
export const READ = `(() => {
  const shown = (e) => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && (e.checkVisibility ? e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) : true); };
  const clean = (s) => String(s || '').replace(/\\s+/g, ' ').trim(), OUT = 'script,style,noscript,template,svg,[aria-hidden=true],sn-fill,[data-sn-fill],.sn-fill,#sn-fill';
  const BLOCK = 'h1,h2,h3,h4,h5,h6,p,li,dt,dd,blockquote,figcaption,td,th,label,legend,summary', PRESS = 'button,[role=button],[role=tab],[role=menuitem],input[type=submit],input[type=button]', blocks = [];
  for (const e of document.querySelectorAll(BLOCK + ',a,' + PRESS)) {
    if (e.closest(OUT) || !shown(e) || e.querySelector(BLOCK)) continue;
    const press = e.matches(PRESS), link = e.matches('a');
    if ((press || link) && e.parentElement && e.parentElement.closest(BLOCK) && clean(e.parentElement.closest(BLOCK).innerText) !== clean(e.innerText || e.value)) continue;
    if (!press && !link && e.querySelector('a,' + PRESS) && e.querySelectorAll('a,' + PRESS).length === 1 && clean(e.innerText) === clean(e.querySelector('a,' + PRESS).innerText)) continue;
    // a label or a button that holds more than its name (a hint, a row of figures) is measured by its name, which is its first piece of text
    const lead = e.matches('label,legend') || press ? [...e.childNodes].map((n) => clean(n.nodeType === 3 ? n.nodeValue : n.nodeType === 1 && !n.matches('input,select,textarea') ? n.innerText : '')).find(Boolean) : '';
    const whole = clean(e.innerText || e.value), text = lead || whole; if (!text) continue; const r = e.getBoundingClientRect();
    blocks.push({ kind: /^H[1-6]$/.test(e.tagName) ? 'heading' : press ? 'button' : e.closest('nav,[role=tablist],[role=menu]') ? 'choice' : link ? 'link' : e.matches('label,legend') ? (e.control && /^(radio|checkbox)$/.test(e.control.type) ? 'option' : 'label') : e.matches('td,th') ? 'cell' : 'text', text, ...(whole !== text ? { whole } : {}), top: Math.round(r.top + scrollY), left: Math.round(r.left) });
  }
  const rows = [...document.querySelectorAll('nav,[role=tablist],[role=radiogroup],[role=menu]')].filter((l) => shown(l) && !l.closest(OUT)).map((l) => ({ n: [...l.querySelectorAll('a,button,[role=tab],[role=radio],[role=menuitem],input[type=radio]')].filter(shown).length, groups: l.querySelectorAll('ul ul,[role=group],h2,h3,h4').length, top: Math.round(l.getBoundingClientRect().top + scrollY), names: [...l.querySelectorAll('a,button,[role=tab],[role=menuitem]')].filter(shown).slice(0, 4).map((x) => clean(x.innerText)) }));
  return { blocks: blocks.sort((a, b) => a.top - b.top || a.left - b.left), rows, view: innerHeight, tall: document.documentElement.scrollHeight, title: document.title };
})()`;

/** Opens the page and reads it. */
export async function read(target, { phone = false, first = '' } = {}) {
  return browse(target, async (b) => { const p = await b.tab(phone ? { width: 390, height: 844, phone: true } : { width: 1280, height: 900 }); await p.load(); await new Promise((r) => setTimeout(r, 350)); if (first) { await p.run(first); await new Promise((r) => setTimeout(r, 150)); } return p.run(READ); });
}

const split = (s) => s.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)), plain = (s) => split(s.toLowerCase().replace(/[^\p{L}\p{N}\s']/gu, ' ')), short = (s, n = 64) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);
// the guide's own figures (references/writing.md, 11), each with one word of grace; a sentence and a first view have none there and are conventions of this script
// the name of a place in a menu is left alone: on real pages a menu's one action ("Ask for a book") runs to four words and is right
const MOST = { heading: 8, button: 5, label: 5, sentence: 30, first: 150 };
const EMPTY = /\b(supercharg\w+|seamless(ly)?|unleash\w*|unlock the (power|potential|future)|elevate your|game[- ]chang\w+|next[- ]generation|world[- ]class|revolutioni[sz]\w+|cutting[- ]edge|best[- ]in[- ]class|state[- ]of[- ]the[- ]art|say goodbye to|take your \w+ to the next level|in order to|please note that|it should be noted that|at this point in time|due to the fact that|in the event that|a wide (range|variety) of|each and every|we are (pleased|delighted|excited) to|welcome to (our|the)|utili[sz]e[sd]?|leverag\w+|going forward|as a matter of fact|needless to say|it is important to note)\b/gi;
const BARE = /^(submit|ok|okay|click here|learn more|read more|get started|more|here|continue|next|go)$/i;

/** What could go: [{ kind: 'long' | 'twice' | 'nothing' | 'many', where, text, say, weight }], the heaviest first. */
export function weigh(page) {
  const out = [], add = (kind, where, text, say, weight) => { if (!out.some((f) => f.kind === kind && f.text === text)) out.push({ kind, where, text: short(text, 90), say, weight }); };
  const B = page.blocks.map((b) => ({ ...b, w: plain(b.text), n: plain(b.whole || b.text).length })), first = B.filter((b) => b.top < page.view && b.kind !== 'cell'), all = B.reduce((n, b) => n + b.n, 0), top = first.reduce((n, b) => n + b.n, 0);
  // over its length
  for (const b of B) { const most = MOST[b.kind]; if (most && b.w.length > most) add('long', b.kind, b.text, `${b.w.length} words in a ${b.kind === 'choice' ? 'label of a menu or a tab' : b.kind}: ${most - 1} or fewer.`, (b.w.length - most) * (b.kind === 'text' ? 1 : 3) + (b.top < page.view ? 4 : 0));
    if (b.kind === 'text') for (const s of b.text.split(/(?<=[.!?])\s+(?=[\p{Lu}"“(])/u)) { const n = split(s).length; if (n > MOST.sentence) add('long', 'sentence', s, `One sentence of ${n} words. Two sentences, or half of it.`, (n - MOST.sentence) / 2 + (b.top < page.view ? 4 : 0)); } }
  if (top > MOST.first) add('long', 'first view', `${top} words before anybody scrolls`, `${top} words in the first view. People read a few of them: keep what they came for and move the rest down.`, (top - MOST.first) / 10 + 6);
  // said twice: the same text in two places, a run of eight words in two places, a heading that the sentence under it only repeats
  const told = B.filter((b) => (b.kind === 'text' || b.kind === 'heading') && !/\d/.test(b.text)), seen = new Map();
  for (const b of told) { const k = b.w.join(' '); if (b.w.length >= 5) { if (seen.has(k)) add('twice', b.kind, b.text, `This stands twice on the page, word for word.`, 6 + b.w.length / 4); else seen.set(k, b); } }
  const runs = new Map(); told.forEach((b, i) => { for (let j = 0; j + 8 <= b.w.length; j++) { const k = b.w.slice(j, j + 8).join(' '), was = runs.get(k); if (was === undefined) runs.set(k, i); else if (was !== i && told[was].w.join(' ') !== b.w.join(' ')) add('twice', 'run', b.w.slice(j, j + 8).join(' '), `The same eight words stand in two places ("${short(told[was].text, 40)}" and "${short(b.text, 40)}"). Say it once.`, 5); } });
  B.forEach((h, i) => { if (h.kind !== 'heading' || h.w.length < 2) return; const next = B.slice(i + 1, i + 3).find((b) => b.kind === 'text'); if (!next) return; const lead = plain(next.text.split(/(?<=[.!?])\s+/)[0]).join(' '), mine = h.w.join(' '); if (lead === mine || (h.w.length >= 3 && lead.startsWith(`${mine} `)) || (h.w.length >= 4 && lead.includes(` ${mine}`))) add('twice', 'heading', h.text, `The sentence under this heading starts by saying the heading again. Begin with what the heading does not say.`, 7); });
  // says nothing
  for (const b of B) { if ((b.kind === 'button' || b.kind === 'link') && BARE.test(b.text.replace(/[.!…→›»]+$/u, '').trim())) add('nothing', b.kind, b.text, `"${b.text}" does not say what follows. Name the thing: "See the prices", "Send the booking".`, b.kind === 'button' ? 5 : 3);
    const hits = [...new Set((b.text.match(EMPTY) || []).map((x) => x.toLowerCase()))]; if (hits.length) add('nothing', b.kind, b.text, `${hits.map((x) => `"${x}"`).join(', ')}: ${hits.length > 1 ? 'these add' : 'this adds'} nothing a reader can use. Cut, or say the fact.`, 2 + hits.length * 3 + (b.top < page.view ? 3 : 0)); }
  // too many at once
  for (const r of page.rows) if (r.n > 7 && !r.groups) add('many', 'choices', `${r.names.join(', ')}…`, `${r.n} choices in one row with nothing grouping them. Group them under three or four names, or put the rare ones behind "More".`, r.n - 3);
  return { words: { first: top, all, blocks: B.length }, findings: out.sort((a, b) => b.weight - a.weight) };
}

const NAME = { long: 'Over its length', twice: 'Said twice', nothing: 'Says nothing', many: 'Too many at once' };
/** The lines to print. */
export function told(r, { all = false } = {}) {
  const f = all ? r.findings : r.findings.slice(0, 8), lines = [`${r.words.all} words on the page, ${r.words.first} of them in the first view.`];
  if (!r.findings.length) return [...lines, 'Nothing here is over its length, said twice or empty. Whether each word is the right one, a reader has to say.'];
  for (const k of Object.keys(NAME)) { const mine = f.filter((x) => x.kind === k); if (mine.length) lines.push('', NAME[k], ...mine.map((x) => `  "${x.text}"\n    ${x.say}`)); }
  if (r.findings.length > f.length) lines.push('', `${r.findings.length - f.length} more: --all`);
  return [...lines, '', 'It warns; the writer decides. The lengths and their sources: references/writing.md, sections 11 and 19.'];
}

const isMain = () => { try { return import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href; } catch { return false; } };
if (isMain()) {
  const argv = process.argv.slice(2), asJson = argv.includes('--json'), files = argv.filter((a) => !a.startsWith('--'));
  try {
    const odd = argv.find((a) => a.startsWith('--') && !['--json', '--phone', '--all', '--help'].includes(a)); if (odd) throw usage(`${odd} is not an option of this command.`);
    if (files.length !== 1 || argv.includes('--help')) { console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').match(/\/\*\*([\s\S]*?)\*\//)[1].replace(/^ \* ?/gm, '').trim()); process.exitCode = argv.includes('--help') ? 0 : 2; }
    else { const r = weigh(await read(files[0], { phone: argv.includes('--phone') })); console.log(asJson ? JSON.stringify(r, null, 2) : told(r, { all: argv.includes('--all') }).join('\n')); process.exitCode = r.findings.length ? 1 : 0; }
  } catch (e) { if (e.code === 'ENOBROWSER') { console.error(e.message); process.exitCode = 3; } else if (e.code === 'EUSAGE') { console.error(e.message); process.exitCode = 2; } else throw e; }
}
