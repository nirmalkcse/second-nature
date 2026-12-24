#!/usr/bin/env node
/**
 * second-nature · scripts.mjs
 *
 * Writing systems other than plain English: what each needs, what a page does to it, and a sheet that shows several side by side.
 *
 *   node scripts.mjs <language or script> [--json]
 *                                           one card: direction, line height, size beside Latin, bold, italic, capitals,
 *                                           spacing, emphasis, line breaks, digits, marks, faces, usual mistakes
 *   node scripts.mjs check <page.html or address> [--size 1280x900] [--json]
 *                                           letter spacing that cuts words, italics that do not exist, faked bold, tight lines,
 *                                           missing lang or dir, faces without the letters, a page that should be mirrored
 *   node scripts.mjs specimen "<headline>" --langs ta,hi,ar [--say "ta=…"] [--latin "Face"] [--out specimen.html] [--force] [--json]
 *                                           your headline and the same thing said in other scripts, each at a size that matches,
 *                                           with the numbers. --say gives your own translation; without it a sample is shown
 *
 * check and specimen measure in a browser on this machine, with the faces that are on it. Another machine has others.
 * The cards were not written by native readers, and no tool can tell whether the words are right. Before print, ask one.
 * Exit 0 when nothing must be fixed, 1 when something must, 2 for a question that cannot be answered, 3 when there is no browser.
 *
 * Exports: load(), find(query), scriptOf(text), card(system), judge(facts, data), facts(page, options), specimen(text, rows, options),
 * gauge(), report(result), run(argv).
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';
import { pathToFileURL } from 'node:url';

const usage = (message) => Object.assign(new Error(message), { code: 'EUSAGE' }), round = (v, d = 2) => Math.round(v * 10 ** d) / 10 ** d;
export const load = () => JSON.parse(readFileSync(new URL('../assets/writing-systems.json', import.meta.url), 'utf8'));
const plain = (s) => String(s).toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim(), quote = (t, n = 40) => `"${[...t].length > n ? `${[...t].slice(0, n - 1).join('').trim()}…` : t}"`;

/** A row by code, English name, own name or script. "zh-TW", "Persian", "தமிழ்" and "Devanagari" all work. → row or null */
export function find(query, data = load()) {
  const q = plain(query), code = q.replace(/ /g, '-'); if (!q) return null; const codes = (s) => [s.id, ...s.codes].map((c) => c.toLowerCase());
  return data.systems.find((s) => codes(s).includes(code)) || data.systems.find((s) => [s.script, s.native, ...s.also].some((n) => plain(n) === q)) || data.systems.find((s) => ` ${plain(s.name)} `.includes(` ${q} `)) || (/^[a-z]{2,3}-/.test(code) ? find(code.split('-')[0], data) : null);
}

// ------------------------------------------------------------------ which script is this

/** Letters that only one of our rows uses, in the order they are asked. Han alone cannot be told apart: lang decides. */
export const LETTERS = Object.freeze({ vi: '[ăâđêôơưĂÂĐÊÔƠƯạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]', el: '\\p{Script=Greek}', cyrl: '\\p{Script=Cyrillic}', ar: '\\p{Script=Arabic}', he: '\\p{Script=Hebrew}', hi: '\\p{Script=Devanagari}', bn: '\\p{Script=Bengali}', ta: '\\p{Script=Tamil}', th: '\\p{Script=Thai}', ja: '[\\p{Script=Hiragana}\\p{Script=Katakana}]', ko: '\\p{Script=Hangul}', 'zh-hans': '\\p{Script=Han}', am: '\\p{Script=Ethiopic}' });
/** The row a piece of text belongs to, by its letters and then by lang. → id or 'latin' or null */
export function scriptOf(text, lang = '') {
  const t = text.normalize('NFC'), count = (r) => (t.match(new RegExp(r, 'gu')) || []).length, l = String(lang || '').toLowerCase(), latin = count('\\p{Script=Latin}'), n = Object.fromEntries(Object.entries(LETTERS).map(([k, r]) => [k, count(r)]));
  const han = n['zh-hans']; n['zh-hans'] = 0; const viWords = t.split(/\s+/).filter((w) => /[ơưăđạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i.test(w)).length, vi = n.vi; n.vi = 0;
  if (n.ja) { n.ja += han; } else if (han) n[/^ja/.test(l) ? 'ja' : /^ko/.test(l) && n.ko ? 'ko' : /^(yue|zh-(hant|tw|hk|mo))/.test(l) ? 'zh-hant' : 'zh-hans'] = han;
  const [id, most] = Object.entries(n).sort((a, b) => b[1] - a[1])[0]; if (most && most * (/^(zh|ja|ko)/.test(id) ? 2 : 1) >= latin) return id === 'ar' && (/^ur/.test(l) || /[ٹڈڑےۓ]/.test(t)) ? 'ur' : id;
  return !latin ? null : /^vi/.test(l) || (vi && viWords >= Math.max(1, t.split(/\s+/).length * 0.25)) ? 'vi' : 'latin';
}
const langFits = (id, lang, data) => { const l = String(lang || '').toLowerCase().replace(/_/g, '-'); if (!l) return false; const s = data.systems.find((x) => x.id === id); if (id === 'zh-hans' && /^zh-(hant|tw|hk|mo)/.test(l)) return true; const base = l.split('-')[0]; return s.codes.some((c) => c.toLowerCase().split('-')[0] === base) || (id === 'ur' && ['pa', 'ks', 'pnb'].includes(base)); };

// ------------------------------------------------------------------ in the page

/** Self-contained: reads every run of words on the page and which face can draw it. */
async function collect(LETTERS_, HAS) {
  const re = Object.fromEntries(Object.entries(LETTERS_).map(([k, r]) => [k, new RegExp(r, 'u')])), any = new RegExp(Object.values(LETTERS_).map((r) => `(?:${r})`).join('|'), 'u'), out = [], groups = new Map(), box = document.createElement('div'); box.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden'; document.body.append(box);
  const shown = (e) => (e.checkVisibility ? e.checkVisibility({ visibilityProperty: true }) : !!e.offsetParent) && !box.contains(e), path = (e) => { const p = []; for (let x = e; x && x !== document.body && p.length < 3; x = x.parentElement) p.unshift(x.tagName.toLowerCase() + (x.id ? `#${x.id}` : x.classList.length ? `.${x.classList[0]}` : '')); return p.join(' > '); };
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); for (let n; (n = walker.nextNode());) { const t = n.data.replace(/\s+/g, ' ').trim(), e = n.parentElement; if (!t || !/\p{L}/u.test(t) || /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|TITLE)$/i.test(e.tagName) || !shown(e)) continue; if (!groups.has(e)) groups.set(e, []); groups.get(e).push(n); }
  // Pixels, not widths: every Chinese sign is as wide as every other
  const W = 640, H = 120, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }), GEN = ['monospace', 'serif', 'sans-serif'], ink = (font, text, dir) => { g.clearRect(0, 0, W, H); g.font = font; g.direction = dir; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillText(text, 8, 78); const d = g.getImageData(0, 0, W, H).data; let a = 2166136261; for (let i = 3; i < d.length; i += 4) a = Math.imul(a ^ d[i], 16777619); return a >>> 0; };
  const isGeneric = (f) => /^(serif|sans-serif|monospace|cursive|fantasy|system-ui|ui-[a-z-]+|-apple-system|BlinkMacSystemFont|math|emoji)$/i.test(f), known = new Map(), style = document.createElement('style'); document.head.append(style); let made = 0;
  const installed = async (face, text, dir) => { // the system's own fallback may be this very face: ask for it by name at double size, and see whether the letters grow
    const name = `sn-ask-${++made}`; style.textContent = `@font-face{font-family:"${name}";src:local("${face}"),local("${face} Regular");size-adjust:200%}`; try { await document.fonts.load(`40px "${name}"`, text); } catch { return false; } g.direction = dir; g.font = '40px serif'; const a = g.measureText(text).width; g.font = `40px "${name}", serif`; return g.measureText(text).width > a * 1.4;
  };
  const holds = async (face, text, dir, weight = 400) => { const k = `${face}|${text}|${weight}`; if (!known.has(k)) { const f = face.replace(/"/g, ''); known.set(k, GEN.some((G) => ink(`${weight} 48px "${f}", ${G}`, text, dir) !== ink(`${weight} 48px ${G}`, text, dir)) || await installed(f, text, dir)); } return known.get(k); };
  // A faked cut looks different when faking is forbidden. System faces only; web fonts are read from their rules
  const draw = async (css, text, dir) => { const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><foreignObject width="100%" height="100%"><div xmlns="http://www.w3.org/1999/xhtml" dir="${dir}" style="white-space:nowrap;padding:12px;font-size:48px;line-height:90px;${css.replace(/"/g, "'").replace(/&/g, '&amp;')}">${text.replace(/[<&]/g, '')}</div></foreignObject></svg>`, i = new Image(); i.src = `data:image/svg+xml,${encodeURIComponent(svg)}`; await i.decode(); g.clearRect(0, 0, W, H); g.drawImage(i, 0, 0); const d = g.getImageData(0, 0, W, H).data; let a = 2166136261; for (let k = 3; k < d.length; k += 4) a = Math.imul(a ^ d[k], 16777619); return a >>> 0; };
  const web = []; const rules = (l) => { for (const r of l) { if (r instanceof CSSFontFaceRule) web.push({ family: r.style.getPropertyValue('font-family').replace(/["']/g, ''), weight: r.style.getPropertyValue('font-weight') || '400', style: r.style.getPropertyValue('font-style') || 'normal' }); else if (r.cssRules) try { rules(r.cssRules); } catch { /* another origin */ } } }; for (const s of document.styleSheets) if (s.ownerNode !== style) try { rules(s.cssRules); } catch { /* another origin */ }
  const faked = async (face, weight, slant, text, dir, family) => { const mine = web.filter((w) => w.family.toLowerCase() === String(face).toLowerCase()); if (mine.length) { const heavy = mine.some((w) => { const v = w.weight.replace('bold', '700').replace('normal', '400').split(/\s+/).map(Number); return Math.max(...v) >= 600; }); return { bold: weight >= 600 && !heavy, italic: slant && !mine.some((w) => /italic|oblique/.test(w.style)) }; }
    const base = `font-family:${face ? `'${face}',` : ''}${family};`, one = async (css) => { try { return await draw(`${base}${css}`, text, dir) !== await draw(`${base}${css}font-synthesis:none;`, text, dir); } catch { return false; } }; return { bold: weight >= 600 && await one(`font-weight:${weight};`), italic: slant && await one('font-style:italic;') }; };
  const typed = new Map(), items = [...groups].slice(0, 4000);
  for (const [e, nodes] of items) {
    const text = nodes.map((n) => n.data).join(' ').replace(/\s+/g, ' ').trim(); if (!any.test(text)) { if (out.length < 4000) out.push({ path: path(e), text: text.slice(0, 200), n: text.length, latin: true, lang: e.closest('[lang]')?.getAttribute('lang') || null, dir: getComputedStyle(e).direction }); continue; }
    const cs = getComputedStyle(e), size = parseFloat(cs.fontSize), rows = new Set(), r = document.createRange(); let low = -Infinity, high = Infinity; for (const n of nodes) { r.selectNodeContents(n); for (const q of r.getClientRects()) if (q.width > 1) { rows.add(Math.round((q.top + q.height / 2) / Math.max(4, size * 0.6))); high = Math.min(high, q.top); low = Math.max(low, q.bottom); } } if (!rows.size) continue;
    let block = e; while (block.parentElement && /^inline/.test(getComputedStyle(block).display) && getComputedStyle(block).display !== 'inline-block') block = block.parentElement; const bs = getComputedStyle(block), q = block.getBoundingClientRect(), lead = parseFloat(cs.lineHeight) || null; let clip = null; for (let x = e; x && x !== document.body; x = x.parentElement) { const s = getComputedStyle(x); if (/hidden|clip/.test(s.overflowY)) { clip = x.clientHeight; break; } }
    const id = Object.keys(re).filter((k) => re[k].test(text)), letters = [...new Set(text.normalize('NFC'))].filter((ch) => any.test(ch)), key = `${cs.fontFamily}|${cs.fontWeight}|${cs.fontStyle}|${id.join()}|${letters.join('').slice(0, 60)}`, list = cs.fontFamily.split(',').map((f) => f.trim().replace(/^["']|["']$/g, ''));
    if (!typed.has(key) && typed.size < 160) {
      const whole = text.normalize('NFC'), seat = (ch) => (/\p{M}/u.test(ch) ? (whole.match(new RegExp(`\\p{L}(?=\\p{M}*${ch})`, 'u'))?.[0] || '') + ch : ch); // a mark by itself has no width, so it cannot be told from the same mark in the face the system falls back on: ask for it on its letter
      const probe = (letters.length ? letters : [...text]).slice(0, 9).join(''), dir = cs.direction, has = []; let first = null; for (const f of list) { if (isGeneric(f)) continue; if (await holds(f, probe, dir)) { has.push(f); first ||= f; } }
      const missing = []; if (first) for (const ch of letters.slice(0, 60)) if (!await holds(first, seat(ch), dir)) missing.push(ch); const gen = list.find(isGeneric) || 'serif', body = list.find((f) => !isGeneric(f)); let other = null; if (id[0] === 'vi' && id.length === 1) for (const f of list) if (!isGeneric(f) && await holds(f, 'aeo', dir)) { other = f; break; }
      if (other) for (const ch of letters.slice(0, 60)) if (!missing.includes(ch) && !await holds(other, seat(ch), dir)) missing.push(ch); typed.set(key, { list, has, first: other || first, body, missing, fake: await faked(first, Number(cs.fontWeight), cs.fontStyle !== 'normal', text.replace(/[<&>]/g, '').slice(0, 14), dir, gen) });
    }
    const side = (p) => [parseFloat(bs.getPropertyValue(`${p}-left`)) || 0, parseFloat(bs.getPropertyValue(`${p}-right`)) || 0];
    out.push({ path: path(e), tag: e.tagName.toLowerCase(), text: text.slice(0, 600), n: text.length, lang: e.closest('[lang]')?.getAttribute('lang') || null, dir: cs.direction, said: !!e.closest('[dir]'), spacing: parseFloat(cs.letterSpacing) || 0, transform: cs.textTransform, smallcaps: cs.fontVariantCaps, weight: Number(cs.fontWeight), italic: cs.fontStyle !== 'normal', size, leading: lead, normal: !lead, lines: rows.size, block: Math.round(q.width), align: bs.textAlign, wordBreak: cs.wordBreak, clip, tall: Math.round(low - high), border: bs.borderLeftStyle === 'none' && bs.borderRightStyle === 'none' ? [0, 0] : [bs.borderLeftStyle === 'none' ? 0 : parseFloat(bs.borderLeftWidth), bs.borderRightStyle === 'none' ? 0 : parseFloat(bs.borderRightWidth)], padding: side('padding'), float: bs.float, face: typed.get(key) || null });
  }
  box.remove(); style.remove(); return { title: document.title, lang: document.documentElement.getAttribute('lang'), dir: getComputedStyle(document.documentElement).direction, items: out, viewport: innerWidth, left: Math.max(0, groups.size - items.length) };
}

/** Opens a page and reads it. → facts for judge() */
export async function facts(page, { width = 1280, height = 900, cam = null } = {}) {
  const { camera } = await import('./eye/camera.mjs'), { listen } = await import('./brand/page.mjs'), ear = await listen(), eye = cam || await camera();
  try { await eye.take(page, { width, height, wait: 400, alter: `(async()=>{let out;try{out=await(${collect})(${JSON.stringify(LETTERS)})}catch(e){out={error:String(e&&e.stack||e)}}await fetch(${JSON.stringify(ear.url)},{method:'POST',mode:'no-cors',body:JSON.stringify(out)}).catch(()=>{})})()` }); const got = await ear.facts(); if (!got || got.error) throw Object.assign(new Error(`The page could not be read${got?.error ? `: ${got.error.split('\n')[0]}` : '. A rule on the page may forbid sending anything, even to this machine.'}`), { code: 'EMEASURE' }); return got; } finally { if (!cam) await eye.close(); ear.close(); }
}

// ------------------------------------------------------------------ the checks

const RTL = new Set(['ar', 'ur', 'he']), WIDE = new Set(['zh-hans', 'zh-hant', 'ja']), NO_BOLD = new Set(['ms gothic', 'ms pgothic', 'ms mincho', 'simsun', 'nsimsun', 'simhei', 'kaiti', 'fangsong', 'mingliu', 'pmingliu', 'dfkai-sb']), /* Windows fakes these by itself, where the page cannot see it */ FORWARD = /[→⟶➔➜›❯]\s*$/u, ORDER = ['direction', 'spacing', 'face', 'letters', 'lines', 'cut-off', 'italic', 'fake', 'language', 'mirror', 'breaking', 'capitals', 'small', 'marks'];
/** Facts → { findings: [{ id, level, said, where, script }], holds, scripts }. Needs no browser. */
export function judge(got, data = load()) {
  const out = [], runs = got.items.map((i) => ({ ...i, id: scriptOf(i.text, i.lang) })), rows = Object.fromEntries(data.systems.map((s) => [s.id, s])), seen = runs.filter((r) => r.id && r.id !== 'latin'), groups = new Map();
  const say = (id, level, r, said, value) => { const key = `${id}|${r.id}|${said(null)}`; if (!groups.has(key)) groups.set(key, { id, level, script: r.id, where: r.path, value, n: 0, first: r, said }); groups.get(key).n++; }, name = (r) => rows[r.id].name.replace(/ \(.*| in Nastaliq$/, '').replace(/,.*| and .*/, (m) => (/^, (simpl|trad)/.test(m) ? m : ''));
  for (const r of seen) {
    const s = rows[r.id], words = r.text.split(/\s+/).length, much = words >= 3 || r.text.length >= 12, who = name(r), it = (t) => (t ? `${quote(t.text)} (${who})` : who), em = r.spacing / r.size, ratio = r.leading ? r.leading / r.size : null, f = r.face;
    const theirs = [...s.faces.windows, ...s.faces.optional, ...s.faces.apple, ...s.faces.android, ...s.faces.open].map((x) => x.toLowerCase()), named = f ? [...new Set(f.list.filter((x) => theirs.includes(x.toLowerCase())))] : [], away = named.length > 0 && !f.has.length; // the page names good faces and this computer has none of them: what the browser took instead is not the page's fault
    if (RTL.has(r.id) && r.dir !== 'rtl') say('direction', much ? 'stop' : 'fix', r, (t) => `${it(t)} runs right to left and is set left to right. Put dir="rtl" on html, or on this element when the rest of the page is English.`);
    if (Math.abs(em) > 0.004) { if (s.spacing.is === 'harm') say('spacing', 'stop', r, (t) => `${it(t)} has letter spacing${t ? ` of ${round(em)} em` : ''}. ${s.spacing.say}`, round(em, 3)); else if (r.id !== 'vi' && r.id !== 'cyrl' && r.id !== 'el' && Math.abs(em) > 0.12) say('spacing', 'fix', r, (t) => `${it(t)} has letter spacing${t ? ` of ${round(em)} em` : ''}. ${s.spacing.say}`, round(em, 3)); }
    if (r.italic && s.italic.is !== 'yes') say('italic', s.italic.is === 'no' ? 'fix' : 'note', r, (t) => `${it(t)} is in italics. ${s.italic.say} Stress it with: ${s.emphasis[0].toLowerCase()}${s.emphasis.slice(1)}`); else if (r.italic && f?.fake.italic && !away) say('fake', 'fix', r, (t) => `${it(t)} is slanted by the browser: ${f.first || 'its face'} has no italic.${r.id === 'cyrl' ? ' A real one changes the shape of т, д, г and п.' : ''}`);
    if (r.weight >= 600 && !away && (f?.fake.bold || NO_BOLD.has(String(f?.first).toLowerCase()))) say('fake', 'fix', r, (t) => `${it(t)} is bold, and ${f.first || 'the face the browser took'} has no bold: the browser thickens the regular, and small openings fill in. Name a face that has one.`);
    if ((r.transform === 'uppercase' || /small-caps/.test(r.smallcaps || '')) && s.capitals.is === 'no') say('capitals', 'note', r, (t) => `${it(t)} is styled as capitals, and has none. The label loses its difference: give it weight, size or colour.`); if (r.transform === 'uppercase' && r.id === 'el' && !/^el/i.test(r.lang || '')) say('capitals', 'fix', r, (t) => `${it(t)} is turned into capitals without lang="el", so the accents stay on. They should go.`);
    const capitals = r.id === 'vi' && (r.transform === 'uppercase' || r.text === r.text.toUpperCase()), least = r.lines > 1 && ratio ? (r.size >= 28 ? Math.min(s.line.head, s.line.least) * 0.96 : s.line.least) : 0;
    if (ratio && r.lines > 1 && ratio < (capitals ? 1.3 : least) - 0.005) say('lines', ratio < s.line.touch * 0.97 ? 'stop' : 'fix', r, (t) => `${t ? `${it(t)} has lines ${round(ratio)} of its size apart. ` : it(t)}${ratio < s.line.touch * 0.97 ? `Its marks need ${s.line.touch}, so they run into the next line.` : 'That is tight for this script.'} Start at ${r.size >= 28 ? s.line.head : s.line.body}.`, round(ratio));
    if (r.clip !== null && r.clip < r.size * s.line.touch * r.lines * 0.97 && r.clip > r.size * 0.5 && r.lines === 1) say('cut-off', 'fix', r, (t) => `${it(t)} stands in a box${t ? ` ${Math.round(r.clip)} px high` : ''} that hides what goes over. Its marks need about ${s.line.touch} times the type size: they are cut.`);
    if (!langFits(r.id, r.lang, data)) say('language', much ? 'fix' : 'note', r, (t) => `${it(t)} is marked ${r.lang ? `lang="${r.lang}"` : 'with no lang at all'}. ${r.id === 'zh-hans' || r.id === 'ja' ? 'The same code is drawn differently in Chinese and Japanese, and lang decides which.' : 'Screen readers then use the wrong voice, and lines break by the wrong rules.'} Write lang="${s.lang || s.codes[0]}" on it.`);
    if (f) { const list = [s.faces.windows[0] || `${s.faces.optional[0]} (must be added)`, s.faces.apple[0], s.faces.open[0]].filter(Boolean).map((x) => (/\(/.test(x) ? x : `"${x}"`));
      if (!f.has.length && !named.length && !(f.list.length === 1 && /^(serif|sans-serif|system-ui)$/.test(f.list[0]))) say('face', 'fix', r, (t) => `${it(t)}: no face in ${quote(f.list.join(', '), 60)} has these letters, so each machine picks its own. Name some after the Latin one: ${list.join(', ')}.`); else if (!f.has.length && named.length) say('face', 'note', r, (t) => `${it(t)}: ${named.join(', ')} ${named.length > 1 ? 'are' : 'is'} not on this machine, so what you see here is another face.`); else if (r.id === 'ur' && !f.has.some((x) => /nasta/i.test(x) || /urdu typesetting|gulzar/i.test(x))) say('face', 'fix', r, (t) => `${it(t)} is drawn in ${f.first}, an Arabic text face. Urdu is read in Nastaliq: ${s.faces.open.slice(0, 2).join(' or ')} as a web font, because plain Windows and Android have none.`);
      if (f.missing.length && f.has.length + (r.id === 'vi') > 0) say('letters', 'fix', r, (t) => `${it(t)}: ${f.first} has no ${f.missing.slice(0, 6).join(' ')}, so those letters come from another face in the middle of a word. Choose one that has them all.`); }
    if (r.size < (WIDE.has(r.id) || s.kind === 'clusters' || r.id === 'ko' ? 12 : r.id === 'ur' ? 14 : 11.5) && much) say('small', 'fix', r, (t) => `${it(t)} is ${round(r.size, 1)} px. Its inner spaces close up under ${r.id === 'ur' ? 14 : 12}: use 14 or more.`, round(r.size, 1));
    if (r.wordBreak === 'break-all' && !WIDE.has(r.id) && r.lines > 1) say('breaking', 'fix', r, (t) => `${it(t)} has word-break: break-all, which cuts words anywhere. ${r.id === 'th' ? 'Let the browser use its word list: word-break: normal and lang="th".' : 'Use overflow-wrap: anywhere, and only as a last way out.'}`); if (r.id === 'ko' && r.size >= 28 && r.lines > 1 && r.wordBreak !== 'keep-all') say('breaking', 'note', r, (t) => `${it(t)} is a headline that may break inside a word. word-break: keep-all keeps words whole.`);
    if (RTL.has(r.id) && r.dir === 'rtl') {
      if (r.align === 'left' && r.block > r.size * 6) say('mirror', 'fix', r, (t) => `${it(t)} is aligned to the left, where its lines end. Write text-align: start, and it follows the direction.`);
      if ((r.border[0] >= 2 && !r.border[1]) || (r.padding[0] >= 16 && r.padding[0] > r.padding[1] * 2)) say('mirror', 'fix', r, (t) => `${it(t)} has ${r.border[0] >= 2 && !r.border[1] ? 'its line' : 'its indent'} on the left, the far side for this reader. Use border-inline-start and padding-inline-start.`); if (FORWARD.test(r.text)) say('mirror', 'fix', r, (t) => `${it(t)} ends in an arrow that points backwards: forward is to the left here.`);
    }
    if (['ar', 'ur'].includes(r.id) && /\p{Script=Arabic}\s?[,;?]/u.test(r.text)) say('marks', 'fix', r, (t) => `${it(t)} has a Latin comma, semicolon or question mark. The Arabic ones are ، ؛ ؟`); if (WIDE.has(r.id) && /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}][,;:?!.](?=\s|$|[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}])/u.test(r.text)) say('marks', 'fix', r, (t) => `${it(t)} has English punctuation between its signs. Use the full-width marks: ${r.id === 'ja' ? '、 。 ？' : '， 。 ？'}`); if (r.id === 'ur' && /\p{Script=Arabic}\s?\.(\s|$)/u.test(r.text)) say('marks', 'note', r, (t) => `${it(t)} ends with a dot. The Urdu full stop is ۔`); if (r.id === 'am' && /\p{Script=Ethiopic}\s?[.,;](\s|$)/u.test(r.text)) say('marks', 'note', r, (t) => `${it(t)} has Latin marks. The Ethiopic ones are ። ፣ ፤`);
  }
  // The page as a whole: mostly right to left, and still an English page
  const chars = runs.reduce((n, r) => n + r.n, 0), back = seen.filter((r) => RTL.has(r.id)).reduce((n, r) => n + r.n, 0); if (chars && back > chars * 0.5 && got.dir !== 'rtl') { const r = seen.find((x) => RTL.has(x.id)); say('mirror', 'fix', r, () => 'Most of this page runs right to left, and the page itself does not: columns, menu and scroll bar stay on the English side. Put dir="rtl" on the html element.'); }
  for (const g of groups.values()) out.push({ id: g.id, level: g.level, script: g.script, where: g.where, said: `${g.said(g.first)}${g.n > 1 ? ` (${g.n} places)` : ''}`, ...(g.value === undefined ? {} : { value: g.value }) });
  const rank = { stop: 0, fix: 1, note: 2 }; out.sort((a, b) => rank[a.level] - rank[b.level] || ORDER.indexOf(a.id) - ORDER.indexOf(b.id)); const scripts = {}; for (const r of seen) scripts[r.id] = (scripts[r.id] || 0) + r.n;
  return { findings: out, holds: seen.length ? ORDER.filter((id) => !out.some((f) => f.id === id && f.level !== 'note')) : [], scripts, latin: runs.filter((r) => r.id === 'latin').length, left: got.left || 0 };
}

/** The findings as text, worst first. */
export function report(r, data = load()) {
  const pad = '     ', bad = r.findings.filter((f) => f.level !== 'note'), ids = Object.entries(r.scripts).sort((a, b) => b[1] - a[1]).map(([id]) => data.systems.find((s) => s.id === id)); if (!ids.length) return `CLEAN     ${r.file}\n${pad}Nothing here but plain Latin letters. There is nothing for this check to say.`;
  const out = [`${(bad.some((f) => f.level === 'stop') ? 'STOPPED' : bad.length ? 'TO FIX' : 'CLEAN').padEnd(10)}${r.file}   ${ids.map((s) => s.name).join(', ')}`]; for (const f of r.findings) out.push(`${pad}${f.level.padEnd(7)}${f.id}, ${f.where}: ${f.said}`); out.push(`${pad}holds  ${r.holds.join(', ') || 'nothing'}`); if (r.left) out.push(`${pad}left   ${r.left} more pieces of text were not read.`);
  out.push(`${pad}ask    A native reader, before print: ${[...new Set(ids.slice(0, 3).flatMap((s) => s.ask.slice(0, 1).map((a) => `${a} (${s.name.split(/,| \(| and /)[0]})`)))].join(' ')}`); return out.join('\n');
}

// ------------------------------------------------------------------ the card

const wrap = (text, indent, width = 108) => { const out = []; let line = ''; for (const w of text.split(' ')) { if (line && indent + line.length + w.length + 1 > width) { out.push(line); line = w; } else line = line ? `${line} ${w}` : w; } out.push(line); return out.join(`\n${' '.repeat(indent)}`); };
export function card(s) {
  const at = 14, row = (k, v) => `${`  ${k}`.padEnd(at)}${wrap(v, at)}`, f = s.faces, l = s.line;
  return [`${s.name}   ${s.native}   lang="${s.lang || s.codes[0]}"`, '', `  ${s.sample}`, `  (The tea is still hot and the door is open.)`, '',
    row('direction', s.dir === 'rtl' ? 'Right to left. Numbers and Latin words inside it run left to right. The page is mirrored.' : 'Left to right.'), row('line height', `${l.body} for text (English: 1.5), ${l.head} for headlines, never under ${l.least} for text. ${l.grade === 'estimate' ? 'All estimates.' : `Marks of two lines meet at ${l.touch} (measured).`}`), row('size', `${s.size.measured ? `${s.size.measured} times the Latin beside it, measured in ${s.size.face}. ` : ''}${s.size.say}`),
    row('bold', s.bold.say), row('italic', s.italic.say), row('capitals', s.capitals.say), row('spacing', s.spacing.say), row('to stress', s.emphasis), row('line breaks', s.breaking), row('digits', s.numerals), row('marks', s.punctuation), '',
    row('faces', `Windows: ${f.windows.join(', ') || 'none'}${f.optional.length ? `. To be added: ${f.optional.join(', ')}` : ''}.`), row('', `Apple: ${f.apple.join(', ') || 'none'}. Android: ${f.android.join(', ') || 'none'}.`), row('', `Open: ${f.open.join(', ')}. Read the licence first.`), '', '  Often wrong', ...s.mistakes.map((m) => `  -  ${wrap(m, 5)}`), '', '  Ask a native reader', ...s.ask.map((m) => `  -  ${wrap(m, 5)}`), '', row('sources', `${s.sources.join('; ')}.`)].join('\n').replace(/[ ]+$/gm, '');
}

// ------------------------------------------------------------------ the specimen

/**
 * How large each script must be set to stand level with the Latin beside it. Self-contained: the page runs it too, so the numbers belong to
 * the machine that shows it. rows: [{ id, core, level, faces, dir }]. → { id: { ratio, face, core } }
 */
export function gauge(rows, latin) {
  const g = document.createElement('canvas').getContext('2d'), up = (font, t) => { g.font = font; return g.measureText(t).actualBoundingBoxAscent; }, x = up(`1000px ${latin}`, 'x'), cap = up(`1000px ${latin}`, 'H'), goal = { x, cap, mid: (x + cap) / 2 }, out = {};
  for (const r of rows) { const h = up(`1000px ${r.faces}`, r.core); out[r.id] = { ratio: h > 50 ? Math.round((goal[r.level] / h) * 100) / 100 : 1, core: Math.round(h / 10), x: Math.round(x / 10), cap: Math.round(cap / 10) }; } return out;
}
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'), css = (list) => list.map((f) => `'${f.replace(/['"\\;{}<>]/g, '')}'`).join(', ');
const stackOf = (s, own) => `${css([...new Set([...(own ? [own] : []), ...s.faces.windows, ...s.faces.optional.slice(0, 1), ...s.faces.apple, ...s.faces.android, ...s.faces.open])])}, sans-serif`;

/**
 * The page. rows: [{ system, head?, more? }]; measured: what gauge() gave here, or null. Pure: writes nothing.
 * Everything is set level with one Latin size; the lines across the first band are its base line, small letters and capitals.
 */
export function specimen(text, rows, { latin = null, measured = null, data = load() } = {}) {
  const L = `${css([...(latin ? [latin] : []), ...data.latin.faces])}, sans-serif`, faces = rows.map(({ system: s }) => ({ id: s.id, core: s.size.core, level: s.size.level, faces: stackOf(s) })), k = (s) => measured?.[s.id]?.ratio ?? s.size.measured ?? 1, code = (s) => s.lang || s.codes[0];
  const what = { x: 'its small letters stand as high as a Latin x', cap: 'its letters stand as high as a Latin capital', mid: 'its letters stand half way between a Latin x and a capital' };
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(text)}: ${rows.length + 1} scripts</title>
<style>
  :root { color-scheme: light dark; --ground: #ffffff; --ink: #14171a; --soft: #5b646c; --rule: #d4d9dd; --mark: #0b5fcc; --latin: ${L}; }
  @media (prefers-color-scheme: dark) { :root { --ground: #101214; --ink: #eceff1; --soft: #a3adb5; --rule: #32383d; --mark: #7db4ff; } }
  * { box-sizing: border-box; }
  body { margin: 0; background: var(--ground); color: var(--ink); font: 16px/1.5 var(--latin); }
  main { max-width: 1200px; margin: 0 auto; padding: 48px 32px 72px; }
  /* One word in every script, on one base line. The three lines are measured from the Latin face. */
  .line-up { --s: 84px; position: relative; display: flex; flex-wrap: wrap; align-items: baseline; column-gap: calc(var(--s) * .42); margin: 0 0 56px; padding: 0; list-style: none; font-size: var(--s); line-height: 2; overflow-x: clip; }
  .line-up li { position: relative; }
  .line-up li::before { content: ""; position: absolute; z-index: -1; left: calc(var(--s) * -.42); right: 0; bottom: var(--base, .62em); height: round(calc(var(--s) * var(--cap, .7)), 1px); border: solid var(--mark); border-width: 1px 0; opacity: .5; background: linear-gradient(var(--mark), var(--mark)) 0 calc(100% - round(calc(var(--s) * var(--x, .5)), 1px)) / 100% 1px no-repeat; }
  .line-up li:first-child::before { left: 0; }
  .line-up li:last-child { flex: 1; }
  .line-up b { font-weight: 400; }
  section { display: grid; grid-template-columns: 190px minmax(0, 1fr); gap: 8px 40px; padding: 28px 0 36px; border-top: 1px solid var(--rule); }
  h2 { margin: 0 0 6px; font-size: 16px; line-height: 1.4; font-weight: 600; }
  .facts { margin: 0; color: var(--soft); font-size: 14px; line-height: 1.55; font-variant-numeric: tabular-nums; }
  .facts strong { color: var(--ink); font-weight: 600; }
  .pair { display: grid; grid-template-columns: minmax(0, 1fr); gap: 14px; }
  .head { margin: 0; font-size: calc(44px * var(--k, 1)); font-weight: 600; text-wrap: balance; }
  .more { margin: 0; max-width: 40em; font-size: max(14px, calc(18px * var(--k, 1))); } /* a borrowed face can ask for very small type: never under what can be read */
  .own { font-style: normal; }
  footer { border-top: 1px solid var(--rule); padding-top: 20px; color: var(--soft); font-size: 14px; max-width: 46em; }
  @media (max-width: 760px) { main { padding: 28px 20px 48px; } .line-up { --s: 56px; } section { grid-template-columns: minmax(0, 1fr); } .head { font-size: calc(32px * var(--k, 1)); } }
  @media print { :root { --ground: #fff; --ink: #000; } section { break-inside: avoid; } }
</style>
</head>
<body>
<main>
<ul class="line-up" aria-label="The word tea in ${rows.length + 1} scripts">
  <li><b lang="en">${esc(data.latin.word)}</b></li>
${rows.map(({ system: s }) => `  <li><b lang="${code(s)}" dir="${s.dir}" data-id="${s.id}" style="--k:${k(s)}; font-family:${stackOf(s)}; font-size:calc(var(--s) * var(--k))">${esc(s.word)}</b></li>`).join('\n')}
</ul>
<section>
  <div><h2>${esc(data.latin.name)}</h2><p class="facts">The measure for the rest.<br>Line height <strong>${data.latin.line.head}</strong> and <strong>${data.latin.line.body}</strong></p></div>
  <div class="pair"><p class="head" style="line-height:${data.latin.line.head}">${esc(text)}</p><p class="more" style="line-height:${data.latin.line.body}">${esc(data.latin.sample)} ${esc(data.latin.more)}</p></div>
</section>
${rows.map(({ system: s, head, more }) => `<section data-id="${s.id}" style="--k:${k(s)}">
  <div><h2>${esc(s.name)}</h2><p class="facts">Size <strong data-ratio="${s.id}">${k(s)}</strong>, so ${what[s.size.level]}.<br>Line height <strong>${s.line.head}</strong> and <strong>${s.line.body}</strong>${s.line.grade === 'estimate' ? ' (estimates)' : ''}<br>${head ? 'Your headline over a sample text.' : 'A sample, not your headline.'}${s.id === 'ur' ? '<br>If the words do not slope, there is no Nastaliq face here and you see an Arabic one.' : ''}</p></div>
  <div class="pair" lang="${code(s)}" dir="${s.dir}" style="font-family:${stackOf(s)}${s.id === 'ko' ? '; word-break:keep-all' : ''}"><p class="head" style="line-height:${s.line.head}">${esc(head || s.sample)}</p><p class="more" style="line-height:${s.line.body}">${esc(more || `${s.sample}${/^(zh|ja)/.test(s.id) ? '' : ' '}${s.more}`)}</p></div>
</section>`).join('\n')}
<footer>The sizes were measured in this browser, with the faces that are on this machine. Another machine has other faces and gets other numbers. The samples say: ${esc(data.latin.sample)} They were not checked by native readers. Have your words, and every line break, read by one before print.</footer>
</main>
<script>
(() => {
  const latin = ${JSON.stringify(L)}, got = (${gauge})(${JSON.stringify(faces)}, latin);
  for (const [id, m] of Object.entries(got)) { for (const e of document.querySelectorAll('[data-id="' + id + '"]')) e.style.setProperty('--k', m.ratio); for (const e of document.querySelectorAll('[data-ratio="' + id + '"]')) e.textContent = m.ratio; }
  // Where the base line really is in each item, so that the lines run through the whole row
  const row = document.querySelector('.line-up'), any = Object.values(got)[0]; if (any) { row.style.setProperty('--x', any.x / 100); row.style.setProperty('--cap', any.cap / 100); }
  const draw = () => { for (const li of row.children) { const dot = document.createElement('i'); dot.style.cssText = 'display:inline-block;width:0;height:0'; li.append(dot); const y = li.getBoundingClientRect().bottom - Math.round(dot.getBoundingClientRect().bottom); dot.remove(); li.style.setProperty('--base', y + 'px'); } }; draw(); addEventListener('resize', draw);
})();
</script>
</body>
</html>
`;
}

// ------------------------------------------------------------------ command line

const OPTIONS = { langs: 1, say: 1, latin: 1, out: 1, size: 1, json: 0, force: 0, help: 0 }, HELP = () => readFileSync(new URL(import.meta.url), 'utf8').split('\n').slice(4, 20).map((l) => l.replace(/^ \* ?/, '')).join('\n').trim();
export async function run(argv) {
  const o = { say: [] }, rest = []; for (let i = 0; i < argv.length; i++) { const a = argv[i]; if (!a.startsWith('--')) { rest.push(a); continue; } const [k, inline] = a.slice(2).split(/=(.*)/s); if (!(k in OPTIONS)) throw usage(`There is no option --${k}. Run it without arguments for the list.`); if (!OPTIONS[k]) { o[k] = true; continue; } const v = inline ?? argv[++i]; if (v === undefined || (inline === undefined && v.startsWith('--'))) throw usage(`--${k} needs a value.`); if (k === 'say') o.say.push(v); else o[k] = v; }
  const data = load(), names = `Known: ${data.systems.map((s) => `${s.name.split(/,| \(| in /)[0]}${/simpl|trad/.test(s.name) ? `, ${s.id === 'zh-hans' ? 'simplified' : 'traditional'}` : ''} (${s.id})`).join('; ')}.`, [verb, ...args] = rest; if (!verb || o.help) return { text: `${HELP()}\n\n${wrap(names, 0)}`, code: o.help ? 0 : 2 };
  if (verb === 'check') {
    if (args.length !== 1) throw usage(args.length ? 'check takes one page at a time.' : 'Which page? For example: scripts check page.html'); if (!/^https?:/i.test(args[0])) { if (!existsSync(args[0])) throw usage(`There is no page at ${args[0]}.`); if (!/\.(x?html?|svg)$/i.test(args[0])) throw usage(`${args[0]} is not a page. Give an .html file or an address.`); } const m = /^(\d{3,4})x(\d{3,4})$/.exec(o.size || '1280x900'); if (!m) throw usage('--size is a width and a height, such as 390x844.');
    const r = { file: /^https?:/i.test(args[0]) ? args[0] : basename(args[0]), ...judge(await facts(args[0], { width: +m[1], height: +m[2] }), data) }, bad = r.findings.some((f) => f.level !== 'note'); return { text: o.json ? JSON.stringify({ ...r, ok: !bad }, null, 2) : report(r, data), code: bad ? 1 : 0 };
  }
  if (verb === 'specimen') {
    if (args.length !== 1) throw usage('Give the headline in quotes, then the languages: scripts specimen "Read slowly" --langs ta,hi,ar'); if (o.out && !/\.html?$/i.test(o.out)) throw usage(`The specimen is a page, so its name ends in .html: ${o.out.replace(/\.\w+$/, '')}.html`); if (!o.langs) throw usage(`Which languages? For example --langs ta,hi,ar. ${names}`); const asked = o.langs.split(',').map((l) => l.trim()).filter(Boolean), list = asked.map((l) => find(l, data)), lost = asked.filter((_, i) => !list[i]); if (lost.length) throw usage(`Not known: ${lost.join(', ')}. ${names}`);
    const said = {}; for (const s of o.say) { const m = /^([^=]+)=(.+)$/s.exec(s), who = m && find(m[1], data); if (!who || !list.includes(who)) throw usage(`--say is written "ta=…", for a language that is in --langs. This is not: ${quote(s)}`); said[who.id] = m[2].trim(); } const out = o.out || 'specimen.html'; if (existsSync(out) && !o.force) throw usage(`${out} exists. Add --force to write over it.`);
    const rows = [...new Set(list)].map((system) => ({ system, head: said[system.id] })), { findBrowser } = await import('./browser.mjs'); writeFileSync(out, specimen(args[0], rows, { latin: o.latin, data })); let measured = null;
    if (findBrowser()) { const { camera } = await import('./eye/camera.mjs'), { listen } = await import('./brand/page.mjs'), ear = await listen(), eye = await camera(), L = `${css([...(o.latin ? [o.latin] : []), ...data.latin.faces])}, sans-serif`, ask = rows.map(({ system: s }) => ({ id: s.id, core: s.size.core, level: s.size.level, faces: stackOf(s) })); try { await eye.take(out, { width: 900, height: 600, wait: 200, alter: `(async()=>{const r=(${gauge})(${JSON.stringify(ask)},${JSON.stringify(L)});await fetch(${JSON.stringify(ear.url)},{method:'POST',mode:'no-cors',body:JSON.stringify(r)}).catch(()=>{})})()` }); measured = await ear.facts(); } finally { await eye.close(); ear.close(); } if (measured) writeFileSync(out, specimen(args[0], rows, { latin: o.latin, measured, data })); }
    const line = rows.map(({ system: s }) => `${s.id} ${measured?.[s.id]?.ratio ?? s.size.measured ?? 1}`).join(', '); return { text: o.json ? JSON.stringify({ out, measured, rows: rows.map((r) => r.system.id), samples: rows.filter((r) => !r.head).map((r) => r.system.id) }, null, 2) : `Wrote ${out}. Size beside Latin, ${measured ? 'measured here' : 'from the table, because there is no browser here'}: ${line}.\n${rows.some((r) => !r.head) ? 'Languages without --say show a sample sentence, not your headline.\n' : ''}Have the words and the line breaks read by a native reader before print.`, code: 0 };
  }
  const q = rest.join(' '), s = find(q, data); if (!s) return { text: `No card for ${quote(q)}. ${names}`, code: 1 }; return { text: o.json ? JSON.stringify(s, null, 2) : card(s), code: 0 };
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try { const r = await run(process.argv.slice(2)); console.log(r.text); process.exitCode = r.code; } catch (e) { console.error(e.message); process.exitCode = ['EUSAGE', 'ENOTARGET'].includes(e.code) ? 2 : 3; }
}
