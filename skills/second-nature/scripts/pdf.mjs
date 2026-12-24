#!/usr/bin/env node
/**
 * second-nature · pdf.mjs
 *
 * Makes a PDF from a page, checks any PDF for the use it is meant for, and mends what can be mended without
 * touching what is seen.
 *
 *   node pdf.mjs check file.pdf [--for screen|print|access] [--json]
 *   node pdf.mjs print page.html out.pdf [--size A4|Letter|210x297] [--outline] [--title "…"] [--lang en-GB] [--trim 210x297] [--force]
 *   node pdf.mjs mend in.pdf out.pdf [--title "…"] [--lang en-GB] [--trim 210x297] [--force]
 *
 * check  Findings, worst first, one line each: how bad, page, what is wrong, what to do, how sure. stop: the file
 *        fails at its use. fix: it hurts. note: worth a look. Without --for it checks screen and access, and print
 *        as well when the file has a trim box, an output intent or press colours.
 * print  Chrome, Edge, Chromium or Brave, with tags and bookmarks; the page's own @page size wins unless --size is
 *        given, and A4 is used when the page names none. Then it mends and checks its own result. --outline asks
 *        for bookmarks even in a short file; a file with four headings or more gets them anyway. A contents list gets
 *        true page numbers when each entry is <a href="#part">Name <span data-page>4</span></a>: it prints twice.
 * mend   Adds to the end of the file and leaves every earlier byte as it was: shown title, language, a description
 *        for each link, tab order, bookmarks from the headings, plain meanings for unusual tags, page furniture of
 *        Chrome files marked as decoration, and with --trim the trim and bleed boxes of a page that has bleed
 *        round it. It reads its own result back and writes nothing if the words, pictures or pages have changed.
 *
 * It says "passes our checks" and no more: no validator runs here, so it never says that a file meets a standard.
 * Contrast, the truth of a picture's description and the look of the page are not checked: open the file and look.
 * Exit 0 nothing to fix, 1 findings, 2 usage or a file that cannot be read, 3 no browser.
 *
 * Exports: LIMITS, guessUse(facts), checkPDF(facts, options), mendPDF(buffer, options), printPDF(target, options), report(result).
 */
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import zlib from 'node:zlib';
import { findBrowser, serve } from './browser.mjs';
import { Lexer, Name, Op, Ref, openPDF, readPDF, textOf } from './eye/pdf-read.mjs';

const fail = (message, code = 'EPDF') => Object.assign(new Error(message), { code }), usage = (message) => fail(message, 'EUSAGE');

/** Where a check starts to speak. Sources in references/media/pdf-files.md; those without one are conventions or estimates. */
export const LIMITS = Object.freeze({
  bleed: 2.9, safe: 3, hairline: 0.25, ink: 320, smallPrint: 5, smallScreen: 9, softScreen: 110,
  ppi: [[450, 300, 225, 150], [1300, 150, 110, 75], [Infinity, 100, 60, 30]], // long side of the page up to (mm), to ask for, fix below, stop below
  thumb: 160, thumbType: 7, bookmarksNote: 9, bookmarksFix: 21, heavyFile: 10e6, heavyPage: 1e6,
});
export const USES = Object.freeze(['screen', 'print', 'access']);
const HARM = { stop: 0, fix: 1, note: 2 };
const VAGUE = /^(please )?(click |tap |go |see |read )?(here|this|that|link|this (link|page|file|document)|(read |learn |see |find out )?more( info(rmation)?)?|details|download|view|open|continue|website|page|pdf|url)\W*$/i;
const FILENAME = /\.(docx?|indd|html?|pdf|pptx?|xlsx?|pages|key|ai|psd|odt|md|tex)$|^(microsoft (word|powerpoint|excel) - |untitled|document ?\d*$|presentation ?\d*$|about:blank)/i;
const LOCAL = /^(file:|about:|https?:\/\/(localhost|127\.|0\.0\.0\.0|\[::1\])|[a-z]:[\\/])/i;
const NOTHING_ALT = /^(image|picture|photo|graphic|figure|chart|graph|logo|icon|untitled|alt|placeholder)\W*\d*$|\.(png|jpe?g|gif|webp|svg|tiff?|avif)$|^(img|dsc|screenshot)[_ -]?\d+/i;
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`, uniq = (a) => [...new Set(a)], quote = (s, n = 40) => `“${s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s}”`;
const size = (n) => (n >= 1e6 ? `${(n / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1e3))} KB`);
const and = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`);
const SHEETS = { A3: [297, 420], A4: [210, 297], A5: [148, 210], A6: [105, 148], Letter: [215.9, 279.4], Legal: [215.9, 355.6], Tabloid: [279.4, 431.8] };
const sheet = ([w, h]) => { const hit = Object.entries(SHEETS).find(([, [a, b]]) => (Math.abs(w - a) < 1.2 && Math.abs(h - b) < 1.2) || (Math.abs(w - b) < 1.2 && Math.abs(h - a) < 1.2)); return hit ? `${hit[0]}${w > h ? ' landscape' : ''}` : `${Math.round(w)} × ${Math.round(h)} mm`; };
const kind = (space) => (/CMYK/.test(space) ? 'cmyk' : /RGB|Lab/.test(space) ? 'rgb' : 'other');
const pressColour = (f) => f.pages.some((p) => Object.keys(p.colours).some((k) => kind(k) === 'cmyk'));

/** What a file seems to be for, when nobody says. */
export const guessUse = (f) => ['screen', 'access', ...(f.intents.some((i) => i.channels === 4 || /PDFX/.test(i.kind)) || f.claims.x || pressColour(f) || f.pages.some((p) => p.trimmed && (p.boxes.media[2] - p.boxes.media[0] - (p.cut[2] - p.cut[0]) > 1)) ? ['print'] : [])];

/** Findings for the uses given, worst first: { id, use, harm, sure, page, pages, said, fix }. */
export function checkPDF(f, { uses = guessUse(f) } = {}) {
  const found = [], all = f.pages, L = LIMITS; let use;
  const add = (id, harm, sure, pages, said, fix) => { const list = uniq([pages].flat().filter((p) => p)), was = found.find((x) => x.id === id && x.said === said); if (was) { if (HARM[harm] < HARM[was.harm]) was.harm = harm; return; } found.push({ id, use, harm, sure, page: list[0] ?? null, pages: list, said, fix }); };
  const pagesWhere = (test) => all.filter(test).map((p) => p.number), n = all.length;

  // Whatever the use: can it be opened and read at all
  use = 'any';
  if (f.how.repaired) add('damaged', 'fix', 'certain', null, `The file is damaged: ${f.how.repaired}. Some programs will refuse it.`, 'Export it again, or open it in a viewer and save a new copy.');
  { const bad = pagesWhere((p) => p.broken); if (bad.length) add('unreadable-page', 'stop', 'certain', bad, 'The drawing of this page cannot be unpacked, so it may show empty.', 'Export the file again.'); }
  { const empty = pagesWhere((p) => !p.broken && !p.paints && !p.chars && !p.hidden && !p.inline); if (n === empty.length) add('blank-page', 'stop', 'certain', 1, n > 1 ? 'Every page is empty.' : 'The page is empty.', 'Look at the source: it may not have loaded, or its words may be hidden for print.'); else if (empty.includes(n)) add('blank-page', 'fix', 'likely', n, 'The last page is empty.', 'Remove it: usually a break or a margin too much at the end. Keep it only to fill a printed sheet.'); const inner = empty.length < n ? empty.filter((p) => p !== n) : []; if (inner.length) add('blank-inside', 'note', 'maybe', inner, 'An empty page inside the file.', 'Remove it unless a new part must start on a right-hand page.'); }
  const open = f.fonts.filter((x) => !x.embedded);
  if (open.length) add('fonts', uses.includes('print') ? 'stop' : 'fix', 'certain', open.map((x) => x.page), `${and(open.slice(0, 3).map((x) => x.name))}${open.length > 3 ? ` and ${open.length - 3} more` : ''} ${open.length === 1 ? 'is' : 'are'} not embedded, so another font will take ${open.length === 1 ? 'its' : 'their'} place on other machines.`, 'Turn on font embedding and export again.');
  const reads = uses.includes('screen') || uses.includes('access');
  if (reads) {
    use = uses.includes('screen') ? 'screen' : 'access'; const hard = uses.includes('access') ? 'stop' : 'fix';
    if (!f.title) add('title', hard, 'certain', null, 'The file has no title, so tabs, windows and screen readers give its file name.', 'Set one: sn pdf mend in.pdf out.pdf --title "…"');
    else { if (FILENAME.test(f.title)) add('title-name', 'fix', 'likely', null, `The title is ${quote(f.title)}: the name of a file, not of a document.`, 'Give it the words of the cover: sn pdf mend in.pdf out.pdf --title "…"'); if (!f.showsTitle) add('title-hidden', 'fix', 'certain', null, `The title ${quote(f.title)} is there, but the window will show the file name.`, 'Run sn pdf mend, or set "Show: document title".'); }
    if (!f.lang) add('language', hard, 'certain', null, 'No language is set, so a screen reader guesses how to say the words.', 'Set it: sn pdf mend in.pdf out.pdf --lang en-GB'); else if (!/^[a-z]{2,3}([-_][a-z0-9]{2,8})*$/i.test(f.lang)) add('language', 'fix', 'certain', null, `The language ${quote(f.lang)} is not a code that readers know.`, 'Use a code such as en-GB, fr or ta.');
    const mute = f.fonts.filter((x) => !x.unicode && x.kind !== 'Type3'); if (mute.length) add('no-text-map', hard, 'certain', mute.map((x) => x.page), `The words in ${mute[0].name} do not say which letters they are: they cannot be searched, copied or read aloud.`, 'Export again with a standard font file, or with "Unicode mapping" on.');
    const scan = pagesWhere((p) => !p.chars && !p.hidden && f.pictures.some((x) => x.page === p.number && x.share > 0.5)); if (scan.length) add('page-is-picture', hard, 'certain', scan, 'The page is one picture with no text behind it: nobody can search it, copy it or hear it.', 'Export from the source file, or run text recognition and correct it.');
    const outlined = pagesWhere((p) => !p.chars && !p.hidden && p.paints > 40 && !scan.includes(p.number)); if (outlined.length) add('no-live-text', 'fix', 'maybe', outlined, 'The page has drawing but no live text.', 'If its words were turned into outlines, export with live type.');
    if (f.scripts) add('scripts', 'note', 'certain', null, 'The file carries JavaScript, which many viewers ignore or warn about.', 'Remove it unless a form needs it.');
    const say = (l) => l.text || l.says;
    for (const l of f.links.list) {
      if (l.uri && LOCAL.test(l.uri)) add('link-local', 'stop', 'certain', l.page, `${say(l) ? `The link ${quote(say(l))}` : 'A link'} leads to a file on the computer that made this PDF.`, 'Give the full public address.');
      else if (l.inside && l.to === null && !l.uri) add('link-dead', 'fix', 'likely', l.page, `${say(l) ? `The link ${quote(say(l))}` : 'A link'} points to a place in the file that does not exist.`, 'Point it at a heading that is there.');
    }
    const vague = f.links.list.filter((l) => VAGUE.test(l.text)); for (const text of uniq(vague.map((l) => l.text.toLowerCase()))) { const some = vague.filter((l) => l.text.toLowerCase() === text); add('link-vague', some.every((l) => l.says && !VAGUE.test(l.says) && !uses.includes('screen')) ? 'note' : 'fix', 'likely', some.map((l) => l.page), `${plural(some.length, 'link says', 'links say')} only ${quote(some[0].text)}.`, 'Name what is behind it: “Winter timetable”, not “here”.'); }
    const wordless = f.links.list.filter((l) => !say(l)); if (wordless.length) add('link-wordless', 'fix', 'likely', wordless.map((l) => l.page), `${plural(wordless.length, 'link has', 'links have')} no words, on the page or behind it.`, 'Add alt text to the picture that is linked, or words beside it.');
  }
  if (uses.includes('screen')) {
    use = 'screen';
    if (!f.outline && n >= L.bookmarksNote) add('bookmarks', n >= L.bookmarksFix ? 'fix' : 'note', 'certain', null, `${n} pages and no bookmarks to move by.`, f.heads.length ? 'sn pdf mend writes them from the headings.' : 'Use real headings and export with bookmarks.');
    const each = f.bytes / n, big = f.pictures.map((p) => p).sort((a, b) => b.bytes - a.bytes)[0], why = big && big.bytes > f.bytes * 0.15 ? `The largest picture is ${size(big.bytes)} at ${big.ppi} ppi, on page ${big.page}` : null;
    if (f.bytes > L.heavyFile || (each > L.heavyPage && f.bytes > 2 * L.heavyPage)) add('heavy', f.bytes > 2 * L.heavyFile ? 'fix' : 'note', 'likely', big && why ? big.page : null, `${size(f.bytes)} for ${plural(n, 'page')}.${why ? ` ${why}.` : ''}`, `${big?.ppi > 220 ? 'Bring pictures down to 200 ppi at the size they are placed' : 'Save pictures as JPEG and subset the fonts'}; many mail systems stop at 20 MB.`);
    const p1 = all[0], wide = p1.trim[0] / 25.4 * 72, px = p1.big ? (p1.big.pt * L.thumb) / wide : 0;
    if (p1.big && px < L.thumbType) add('cover-small', 'note', 'maybe', 1, `In a list of files the first page is about ${L.thumb} px wide, and its largest words ${quote(p1.big.text, 30)} are ${px.toFixed(1)} px high.`, `Set one line of the first page at ${Math.ceil((L.thumbType * wide) / L.thumb)} pt or more.`);
    if (f.text.usual && f.text.usual < L.smallScreen && f.chars > 300) add('small-text', 'fix', 'likely', f.text.smallPage, `Half the text is ${f.text.usual} pt or smaller, which a phone shows at about a third of that.`, `Set running text at 10 to 12 pt.`);
    const soft = f.pictures.filter((p) => p.ppi < L.softScreen && p.mm[0] > 20 && p.mm[1] > 20 && p.w > 8); if (soft.length) add('soft-picture', 'note', 'likely', soft.map((p) => p.page), `A picture is ${Math.min(...soft.map((p) => p.ppi))} ppi at its placed size and will look soft.`, 'Use about 200 ppi, or place it smaller.');
  }
  if (uses.includes('print')) {
    use = 'print'; const claimsX = !!f.claims.x, trimmed = all.some((p) => p.trimmed);
    for (const p of all) {
      const { media, trim, bleed } = p.boxes, o = bleed || media, off = trim && (trim[0] < media[0] - 0.5 || trim[1] < media[1] - 0.5 || trim[2] > media[2] + 0.5 || trim[3] > media[3] + 0.5), over = trim && !off && (trim[0] < o[0] - 0.5 || trim[1] < o[1] - 0.5 || trim[2] > o[2] + 0.5 || trim[3] > o[3] + 0.5);
      if (off) add('trim-box', 'stop', 'certain', p.number, 'The trim box lies partly outside the page, so the cut is in the wrong place.', 'Set the document size to the finished size and export with trim and bleed boxes.'); else if (over) add('trim-box', 'stop', 'certain', p.number, 'The trim box is larger than the bleed box.', 'Export again with bleed outside the trim.');
    }
    const shape = (p) => [...p.trim].sort((a, b) => a - b), usual = shape(all[0]), odd = all.filter((p) => { const s = shape(p); return Math.abs(s[0] - usual[0]) > 1 || Math.abs(s[1] - usual[1]) > 1; });
    if (odd.length) add('page-size', 'fix', 'certain', odd.map((p) => p.number), `This page is cut to ${sheet(odd[0].trim)}, the first page to ${sheet(all[0].trim)}.`, 'Make every page the same finished size, or send the parts as separate files.');
    const short = new Map(); for (const p of all) { const sides = Object.entries(p.reach).filter(([, v]) => v < L.bleed); if (sides.length) { const key = `${and(sides.map(([k]) => k))}|${Math.min(...sides.map(([, v]) => v))}`; short.set(key, [...(short.get(key) || []), p.number]); } }
    for (const [key, list] of [...short].slice(0, 4)) { const [where, most] = key.split('|'); if (!trimmed) { add('bleed', 'stop', 'likely', list, `Colour or a picture runs to the edge of the page (${where}), and nothing says whether that edge is the cut or bleed.`, 'If the page is the finished size, print it 3 mm larger on every side. Then set the cut: sn pdf mend in.pdf out.pdf --trim 210x297'); continue; } add('bleed', 'stop', 'certain', list, `Colour or a picture reaches the cut (${where}) but runs ${Number(most) < 0.1 ? 'no further' : `only ${Number(most).toFixed(1)} mm past it`}: a cut that drifts shows white.`, 'Extend it 3 mm past the trim on every side it touches (0.125 in in the US).'); }
    if (!trimmed && !short.size) add('trim-missing', 'fix', 'certain', null, `No trim box: the printer has to take the edge of the page, ${sheet(all[0].media)}, as the cut.`, `Say that it is: sn pdf mend in.pdf out.pdf --trim ${all[0].media.map(Math.round).join('x')}`);
    const near = all.filter((p) => p.near && p.near.mm < L.safe); if (near.length) { const worst = near.reduce((a, b) => (b.near.mm < a.near.mm ? b : a)); add('too-near-cut', worst.near.mm < 0.3 ? 'stop' : 'fix', 'likely', [worst.number, ...near.map((p) => p.number)], `The words ${quote(worst.near.text, 30)} stand ${worst.near.mm < 0 ? 'across the cut' : `${worst.near.mm.toFixed(1)} mm from the cut`}.`, 'Keep words 5 mm inside the trim, 3 mm at the least.'); }
    const low = new Map(); for (const x of f.pictures) { if (x.mm[0] < 5 || x.mm[1] < 5 || x.w * x.h < 64) continue; const page = all[x.page - 1], [, ask, fix, stop] = L.ppi.find(([to]) => Math.max(...page.trim) <= to), line = x.bits === 1; if (line ? x.ppi < 600 : x.ppi < fix) low.set(`${x.page}|${x.w}|${x.h}|${x.ppi}`, { ...x, ask: line ? 1200 : ask, harm: !line && x.ppi < stop ? 'stop' : 'fix' }); }
    for (const x of [...low.values()].sort((a, b) => a.ppi - b.ppi).slice(0, 5)) add('ppi', x.harm, 'certain', x.page, `A picture is ${x.ppi} ppi at ${Math.round(x.mm[0])} × ${Math.round(x.mm[1])} mm; ask for ${x.ask}.`, `Place one at least ${Math.ceil((x.mm[0] / 25.4) * x.ask)} px wide, or set it at ${Math.max(1, Math.round((x.mm[0] * x.ppi) / x.ask))} mm.`);
    if (low.size > 5) add('ppi-more', 'fix', 'certain', [...low.values()].map((x) => x.page), `${low.size - 5} more pictures are too coarse.`, 'Replace them the same way.');
    const rgb = pagesWhere((p) => Object.keys(p.colours).some((k) => kind(k) === 'rgb')), job = pressColour(f) || claimsX || f.intents.some((i) => i.channels === 4);
    if (rgb.length) { if (job) add('rgb-in-cmyk', 'fix', 'certain', rgb, 'RGB colour in a file made for a CMYK press: it will be converted without you, and black text may turn into four inks.', 'Convert it to the printer’s profile and look at the proof.'); else add('all-rgb', 'fix', 'certain', null, 'Every colour is RGB; a press prints CMYK.', 'Ask the printer whether they convert. If not, convert to their profile before sending; the brightest blues and greens will dull.'); }
    const hair = all.filter((p) => p.thin); if (hair.length) { const thinnest = Math.min(...hair.map((p) => p.thinnest)); add('hairline', 'fix', 'certain', hair.map((p) => p.number), `${plural(hair.reduce((k, p) => k + p.thin, 0), 'line is', 'lines are')} thinner than ${L.hairline} pt (thinnest ${thinnest} pt) and may break up or vanish.`, 'Draw them at 0.25 pt or more, 0.5 pt when they are light on dark.'); }
    if (f.text.smallest && f.text.smallest < L.smallPrint) add('small-print', 'fix', 'likely', f.text.smallPage, `The smallest words are ${f.text.smallest} pt.`, 'Print at 5 pt or more, 6 pt when light on dark.');
    const wet = all.filter((p) => p.ink > L.ink); if (wet.length) add('ink', 'fix', 'likely', wet.map((p) => p.number), `A colour adds up to ${Math.max(...wet.map((p) => p.ink))}% ink; papers take 240 to 330%.`, 'Build dark areas inside the limit of the printer’s profile.');
    const mixed = all.filter((p) => p.mixed); if (mixed.length) add('mixed-black', 'fix', 'likely', mixed.map((p) => p.number), `Small text ${quote(mixed[0].mixed.text, 24)} is black made of several inks: it blurs when they slip.`, 'Set small text in black ink only.');
    if (!f.intents.length) add('output-intent', claimsX ? 'stop' : 'note', 'certain', null, 'The file does not say which press and paper it was made for (no output intent).', 'Ask the printer for their profile and export with it, as PDF/X-4 when they take it.');
    if (f.fields.total || f.scripts) add('active', 'fix', 'certain', f.fields.list.map((x) => x.page), 'Form fields or scripts are in the file, and a printer’s system may drop or refuse them.', 'Flatten the form and export again.');
  }
  if (uses.includes('access')) {
    use = 'access';
    if (!f.tagged) add('untagged', 'stop', 'certain', null, f.tree ? 'The file has tags but does not declare them, so readers ignore them.' : 'No tags: a screen reader gets loose words, with no headings, lists, tables or order.', f.tree ? 'sn pdf mend declares them; then check the order.' : 'Export again with tags on. In Chrome: sn pdf print. In Playwright: tagged: true.');
    else {
      const order = f.headings, first = f.heads[0], skip = f.heads.findIndex((h, i) => i && h.level > f.heads[i - 1].level + 1), words = f.chars;
      if (!f.heads.length && (n > 2 || words > 2500)) add('no-headings', 'fix', 'certain', null, 'No headings are tagged, so there is nothing to jump between.', 'Use heading styles, not large bold text.');
      else if (order.length) { if (first.level > 1) add('heading-first', 'fix', 'certain', first.page, `The first heading ${quote(first.text)} is level ${first.level}; the title should be level 1.`, 'Give the title of the document level 1.'); if (skip > 0) add('heading-skip', 'fix', 'certain', f.heads[skip].page, `The headings jump from level ${f.heads[skip - 1].level} to ${f.heads[skip].level} at ${quote(f.heads[skip].text)}.`, `Make it level ${f.heads[skip - 1].level + 1}; change its size with a style.`); const empty = f.heads.filter((h) => !h.text); if (empty.length) add('heading-empty', 'fix', 'likely', empty.map((h) => h.page), `${plural(empty.length, 'heading is', 'headings are')} tagged but hold no words.`, 'Remove the empty heading, or give its picture a description.'); }
      const frames = f.figures.list.filter((x) => x.silent && x.holds); if (frames.length) add('figure-frame', 'fix', 'certain', frames.map((x) => x.page), 'The frame round a picture is tagged as a picture too, and has no description of its own.', 'In HTML, give the figure aria-labelledby with the id of its caption.');
      const silent = f.figures.list.filter((x) => x.silent && !x.holds); if (silent.length) add('alt', 'stop', 'certain', silent.map((x) => x.page), `${plural(silent.length, 'picture has', 'pictures have')} no description.`, `Say in one sentence what ${silent.length === 1 ? 'it' : 'each one'} tells, or mark it as decoration (alt="" in HTML).`);
      const weak = f.figures.list.filter((x) => x.alt && NOTHING_ALT.test(x.alt)); if (weak.length) add('alt-weak', 'fix', 'likely', weak.map((x) => x.page), `A picture is described as ${quote(weak[0].alt)}, which says nothing.`, 'Say what it shows and why it is there.');
      const lost = uniq(f.pictures.filter((x) => x.share > 0.2).map((x) => x.page)).filter((p) => !f.figures.list.some((x) => x.page === p) && all[p - 1].chars); if (lost.length) add('picture-untagged', 'note', 'maybe', lost, 'A large picture has no figure tag, so it is passed over in silence.', 'Right for decoration. If it tells something, tag it and describe it.');
      const bare = f.tables.filter((t) => !t.heads && t.rows > 1 && t.cells > t.rows); if (bare.length) add('table-heads', 'fix', 'certain', bare.map((t) => t.page), `The table that begins ${quote(bare[0].text, 28)} has no header cells: its figures are read without their names.`, 'Mark the first row, and the first column when it names the rows, as headers (th).');
      const loose = all.filter((p) => p.loose.chars); if (loose.length) add('loose-text', 'fix', 'certain', loose.map((p) => p.number), `Words outside the tags: ${quote(uniq(loose.flatMap((p) => p.loose.text)).slice(0, 4).join(' · '), 60)}. A screen reader may skip or misplace them.`, 'If they are running heads or page numbers, mark them as decoration (sn pdf mend does it for Chrome files). Otherwise tag them.');
      const back = new Map(); for (const j of f.jumps) back.set(j.page, [...(back.get(j.page) || []), j]); for (const [page, list] of [...back].slice(0, 5)) add('order', list.length > 3 ? 'fix' : 'note', 'maybe', page, `After ${quote(list[0].from, 30)} the reading order goes back up the page to ${quote(list[0].to, 30)}${list.length > 1 ? `, and ${plural(list.length - 1, 'more time')}` : ''}.`, 'Read the page aloud in tag order; move the part in the source if it is wrong.');
    }
    const tabs = all.filter((p) => p.tabs !== 'S' && (f.fields.list.some((x) => x.page === p.number) || f.links.list.some((x) => x.page === p.number))).map((p) => p.number); if (tabs.length && f.tagged) add('tab-order', f.fields.total ? 'fix' : 'note', 'certain', tabs, 'The Tab key does not follow the order of the tags here.', 'sn pdf mend sets it.');
    const nameless = f.fields.list.filter((x) => !x.says); if (nameless.length) add('field-name', 'stop', 'certain', nameless.map((x) => x.page), `${plural(nameless.length, 'form field has', 'form fields have')} no spoken name${nameless[0].name ? ` (the first is ${quote(nameless[0].name, 24)})` : ''}.`, 'Give each field a tooltip that repeats its label.');
    const quiet = f.links.list.filter((l) => !l.says); if (quiet.length) add('link-description', 'note', 'certain', quiet.map((l) => l.page), `${plural(quiet.length, 'link carries', 'links carry')} no description of where ${quiet.length === 1 ? 'it goes' : 'they go'}.`, 'sn pdf mend writes them from the words of the link.');
    if (f.claims.ua && found.some((x) => x.harm === 'stop')) add('claim', 'stop', 'certain', null, 'The file declares that it meets an accessibility standard, and the faults here say it does not.', 'Mend the faults and run a validator, or take the declaration out.');
  }
  return found.sort((a, b) => HARM[a.harm] - HARM[b.harm] || (a.page ?? 0) - (b.page ?? 0));
}

const pagesOf = (list) => (!list.length ? 'file' : `p ${list.slice(0, 3).join(', ')}${list.length > 3 ? ` +${list.length - 3}` : ''}`);
/** The findings of one file as plain lines. */
export function report({ file, uses, facts: f, findings }) {
  const worst = findings[0]?.harm, w = Math.max(4, ...findings.map((x) => pagesOf(x.pages).length)), id = Math.max(4, ...findings.map((x) => x.id.length));
  const out = [`${worst === 'stop' ? 'STOPPED' : worst === 'fix' ? 'FIX' : 'PASSES OUR CHECKS'}   ${basename(file)}   for ${and(uses)}: ${plural(f.pages.length, 'page')}, ${sheet(f.pages[0].trim)}, ${size(f.bytes)}`];
  for (const x of findings) out.push(`  ${x.harm.padEnd(4)}  ${pagesOf(x.pages).padEnd(w)}  ${x.id.padEnd(id)}  ${x.said} ${x.fix} (${x.sure})`);
  out.push(`  ${worst === 'stop' || worst === 'fix' ? '' : 'No validator has run, so claim no standard. '}Not checked: contrast, whether a picture’s description is true, how it looks. Open it and look at every page.`);
  return out.join('\n');
}

/* ── Mending ──────────────────────────────────────────────────────────── */

const isDict = (v) => !!v && v.constructor === Object;
/** A text string as PDF bytes: plain when it can be, else UTF-16. */
const str = (s) => (/^[\x20-\x7e]*$/.test(s) ? Buffer.from(s, 'latin1') : Buffer.concat([Buffer.from([0xfe, 0xff]), Buffer.from(s, 'utf16le').swap16()]));
function put(v) {
  if (v instanceof Name) return `/${v.name.replace(/[^!-~]|[#()<>[\]{}/%]/g, (c) => `#${c.charCodeAt(0).toString(16).padStart(2, '0')}`)}`;
  if (v instanceof Ref) return `${v.num} ${v.gen} R`;
  if (Buffer.isBuffer(v)) return /^[\x20-\x7e]*$/.test(v.toString('latin1')) ? `(${v.toString('latin1').replace(/[\\()]/g, '\\$&')})` : `<${v.toString('hex')}>`;
  if (Array.isArray(v)) return `[${v.map(put).join(' ')}]`;
  if (typeof v === 'number') return Number.isInteger(v) ? String(v) : String(v).includes('e') ? v.toFixed(10) : String(v);
  if (isDict(v)) return `<<${Object.entries(v).filter(([, x]) => x !== undefined).map(([k, x]) => `${put(new Name(k))} ${put(x)}`).join(' ')}>>`;
  if (v === null || v === undefined || typeof v === 'boolean') return String(v ?? null);
  throw fail('The PDF holds a value that is not in the format, so nothing was changed. Save a new copy from a viewer first.');
}

/** Collects changed and new objects, and writes them after the end of the file with a table that points back to the old one. */
class Update {
  constructor(file) { this.f = file; this.changed = new Map(); this.next = Math.max(file.trailer.Size || 0, ...[...file.at.keys()].map((n) => n + 1)); }
  /** The dictionary of an object, to be changed. */
  edit(ref) { if (!this.changed.has(ref.num)) this.changed.set(ref.num, { gen: this.f.at.get(ref.num)?.gen || 0, value: { ...this.f.get(ref) } }); return this.changed.get(ref.num).value; }
  add(value, bytes) { const num = this.next++; this.changed.set(num, { gen: 0, value: bytes ? { ...value, Length: bytes.length } : value, bytes }); return new Ref(num); }
  write() {
    const { f } = this, parts = [f.b], places = []; let at = f.b.length; const push = (s) => { const b = Buffer.isBuffer(s) ? s : Buffer.from(s, 'latin1'); parts.push(b); at += b.length; };
    if (f.b.at(-1) !== 10) push('\n');
    for (const [num, { gen, value, bytes }] of [...this.changed].sort((a, b) => a[0] - b[0])) { places.push([num, at, gen]); push(`${num} ${gen} obj\n${put(value)}${bytes ? '\nstream\n' : ''}`); if (bytes) { push(bytes); push('\nendstream'); } push('\nendobj\n'); }
    const start = at, id = createHash('md5').update(Buffer.concat(parts.slice(1))).digest(), was = f.get(f.trailer.ID), end = { Root: f.trailer.Root, Info: f.trailer.Info, ID: [Array.isArray(was) && Buffer.isBuffer(was[0]) ? was[0] : id, id], Prev: f.how.startxref };
    const stream = f.how.table === 'stream'; if (stream) { places.push([this.next, at, 0]); this.next++; } end.Size = this.next;
    const groups = []; for (const p of places) { const g = groups.at(-1); if (g && g.at(-1)[0] === p[0] - 1) g.push(p); else groups.push([p]); }
    if (stream) {
      const rows = Buffer.alloc(places.length * 7); places.forEach(([, off, gen], i) => { rows[i * 7] = 1; rows.writeUInt32BE(off, i * 7 + 1); rows.writeUInt16BE(gen, i * 7 + 5); });
      push(`${this.next - 1} 0 obj\n${put({ Type: new Name('XRef'), W: [1, 4, 2], Index: groups.flatMap((g) => [g[0][0], g.length]), ...end, Length: rows.length })}\nstream\n`); push(rows); push('\nendstream\nendobj\n');
    } else { push('xref\n0 1\n0000000000 65535 f \n'); for (const g of groups) { push(`${g[0][0]} ${g.length}\n`); for (const [, off, gen] of g) push(`${String(off).padStart(10, '0')} ${String(gen).padStart(5, '0')} n \n`); } push(`trailer\n${put(end)}\n`); }
    push(`startxref\n${start}\n%%EOF\n`); return Buffer.concat(parts);
  }
}

const PATHS = new Set(['m', 'l', 'c', 'v', 'y', 'h', 're', 'W', 'W*']), PAINTS = new Set(['f', 'F', 'f*', 'B', 'B*', 'b', 'b*', 's', 'S']), SHOWS = new Set(['Tj', 'TJ', "'", '"']);
/** Put decoration marks round everything in a page's drawing that has no mark of its own. `skip(name)` keeps out placed forms that hold marks. */
export function decorate(bytes, skip = () => false) {
  const lex = new Lexer(bytes, 0, true), cuts = []; let depth = 0, from = null, path = null, block = null, args = [], done = 0;
  const wrap = (a, b) => { cuts.push([a, '/Artifact BMC\n'], [b, '\nEMC\n']); done++; };
  for (;;) {
    lex.space(); const at = lex.i, v = lex.next(); if (v === undefined) break;
    if (!(v instanceof Op)) { from ??= at; args.push(v); continue; }
    const start = from ?? at, op = v.op, end = lex.i; from = null;
    if (op === 'BMC' || op === 'BDC') { depth++; if (block) block.marked = true; } else if (op === 'EMC') depth = Math.max(0, depth - 1);
    else if (op === 'BT') block = { start, shows: [], marked: depth > 0 };
    else if (op === 'ET') { if (block && !depth) { if (block.shows.length && !block.marked) wrap(block.start, end); else for (const [a, b] of block.shows) wrap(a, b); } block = null; } else if (SHOWS.has(op)) { if (!depth && block) block.shows.push([start, end]); } else if (PATHS.has(op)) path ??= start;
    else if (PAINTS.has(op) || op === 'n') { if (op !== 'n' && path !== null && !depth) wrap(path, end); path = null; } else if (op === 'sh') { if (!depth) wrap(start, end); } else if (op === 'Do') { if (!depth && !skip(args.at(-1)?.name)) wrap(start, end); } else if (op === 'BI') path = start;
    else if (op === 'ID') { let e = end; do e = bytes.indexOf('EI', e + 1); while (e > 0 && !/\s/.test(String.fromCharCode(bytes[e - 1]))); lex.i = e < 0 ? bytes.length : e + 2; if (!depth && e > 0) wrap(path ?? start, lex.i); path = null; }
    args = [];
  }
  if (!cuts.length) return { bytes, done };
  const out = []; let p = 0; for (const [at, text] of cuts.sort((a, b) => a[0] - b[0])) { out.push(bytes.subarray(p, at), Buffer.from(text, 'latin1')); p = at; } out.push(bytes.subarray(p)); return { bytes: Buffer.concat(out), done };
}

/** Tags that came with PDF 2.0 or from HTML, and the older tag that every reader knows. */
const ROLES = { Em: 'Span', Strong: 'Span', Sub: 'Span', Aside: 'Div', Title: 'P', FENote: 'Note', Artifact: 'NonStruct', DocumentFragment: 'Div' };
const KNOWN = new Set('Document Part Art Sect Div BlockQuote Caption TOC TOCI Index NonStruct Private P H H1 H2 H3 H4 H5 H6 L LI Lbl LBody Table TR TH TD THead TBody TFoot Span Quote Note Reference BibEntry Code Link Annot Ruby RB RT RP Warichu WT WP Figure Formula Form'.split(' '));
const xml = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/**
 * Mend what can be mended without changing what is seen. Options: title, lang, trim [w, h] in mm, outline.
 * Returns { pdf, done: what was changed, left: what a person must still do }.
 */
export function mendPDF(buffer, { title = '', lang = '', trim = null, outline = false } = {}) {
  const f = openPDF(buffer), facts = readPDF(buffer), g = (v) => f.get(v), done = [], left = [];
  if (f.how.repaired) throw fail(`The file is damaged: ${f.how.repaired}. Adding to it could make that worse. Open it in a viewer, save a new copy and mend that.`);
  if (f.how.base) throw fail(`There are ${f.how.base} stray bytes before the PDF begins. Open it in a viewer, save a new copy and mend that.`);
  if (facts.signed) throw fail('The file is signed, and any change would break the signature. Mend it before it is signed.');
  if (!(f.trailer.Root instanceof Ref)) throw fail('The catalogue is written in a way that cannot be added to. Save a new copy from a viewer first.');
  const up = new Update(f), root = up.edit(f.trailer.Root), head = facts.heads.find((h) => h.level === 1 && h.text)?.text || '';

  const name = (title || (!facts.title || FILENAME.test(facts.title) ? head : '')).trim();
  if (name && name !== facts.title) { let info; if (f.trailer.Info instanceof Ref && isDict(g(f.trailer.Info))) info = up.edit(f.trailer.Info); else { info = { ...(g(f.trailer.Info) || {}) }; f.trailer.Info = up.add(info); } info.Title = str(name); done.push(`title set to ${quote(name)}${title ? '' : ', from the first heading'}`); } else if (!facts.title) left.push('The title: give it with --title "…".');
  const shown = name || facts.title, tongue = lang || facts.lang;
  if (lang && lang !== facts.lang) { root.Lang = str(lang); done.push(`language set to ${lang}`); } else if (!facts.lang) left.push('The language: give it with --lang en-GB. It is not guessed.');
  if (shown && !facts.showsTitle) { root.ViewerPreferences = { ...(g(root.ViewerPreferences) || {}), DisplayDocTitle: true }; done.push('the window shows the title'); }
  if (facts.tree && !facts.tagged && Object.keys(facts.tags).length) { root.MarkInfo = { ...(g(root.MarkInfo) || {}), Marked: true }; done.push('the tags are declared'); }

  // The description that library and search programs read
  if (shown || tongue) {
    const block = `<rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/">${shown ? `<dc:title><rdf:Alt><rdf:li xml:lang="x-default">${xml(shown)}</rdf:li></rdf:Alt></dc:title>` : ''}${tongue ? `<dc:language><rdf:Bag><rdf:li>${xml(tongue)}</rdf:li></rdf:Bag></dc:language>` : ''}</rdf:Description>`, meta = g(root.Metadata), old = meta?.dict ? f.data(meta)?.toString('utf8') : '';
    let text = null;
    if (!old) text = `<?xpacket begin="\ufeff" id="W5M0MpCehiHzreSzNTczkc9d"?>\n<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">${block}</rdf:RDF></x:xmpmeta>\n<?xpacket end="w"?>`;
    else if (name && /<dc:title>[\s\S]*?<rdf:li[^>]*>[^<]*</.test(old)) text = old.replace(/(<dc:title>[\s\S]*?<rdf:li[^>]*>)[^<]*(?=<)/, (_, a) => a + xml(name)); else if (!/<dc:title>/.test(old) && shown && /<\/rdf:RDF>/.test(old)) text = old.replace('</rdf:RDF>', `${tongue && !/<dc:language>/.test(old) ? block : block.replace(/<dc:language>.*<\/dc:language>/, '')}</rdf:RDF>`);
    if (text) { root.Metadata = up.add({ Type: new Name('Metadata'), Subtype: new Name('XML') }, Buffer.from(text, 'utf8')); done.push(old ? 'the title added to the description block (XMP)' : 'a description block (XMP) added'); }
  }

  // Links say where they go
  let said = 0, stuck = 0;
  for (const l of facts.links.list) {
    if (l.says) continue; const there = l.uri ? l.uri.replace(/^(mailto|tel):/i, '').replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '') : l.to ? `page ${l.to}` : '', what = VAGUE.test(l.text) || !l.text ? '' : l.text, words = what && there && !what.includes(there) ? `${what}, ${there}` : what || there;
    if (!words || l.num === null) { stuck++; continue; } up.edit(new Ref(l.num)).Contents = str(words); said++;
  }
  if (said) done.push(`${plural(said, 'link')} described`); if (stuck) left.push(`${plural(stuck, 'link')} without words or address: describe ${stuck === 1 ? 'it' : 'them'} in the source.`);

  if (facts.tagged || root.MarkInfo?.Marked) {
    const tabs = facts.pages.filter((p) => p.num !== null && p.tabs !== 'S' && g(g(new Ref(p.num))?.Annots)?.length); for (const p of tabs) up.edit(new Ref(p.num)).Tabs = new Name('S'); if (tabs.length) done.push(`the Tab key follows the tags on ${plural(tabs.length, 'page')}`);
    if (!/^2/.test(facts.version) && root.StructTreeRoot instanceof Ref) {
      const strange = Object.entries(facts.rawTags).filter(([raw, to]) => raw === to && !KNOWN.has(raw)).map(([raw]) => raw), can = strange.filter((t) => ROLES[t]), not = strange.filter((t) => !ROLES[t]);
      if (can.length) { const tree = up.edit(root.StructTreeRoot); tree.RoleMap = { ...(g(tree.RoleMap) || {}), ...Object.fromEntries(can.map((t) => [t, new Name(ROLES[t])])) }; done.push(`plain meanings for the tags ${and(can)}`); } if (not.length) left.push(`The tags ${and(not.slice(0, 5))} are not in the standard set: map them where the file was made.`);
    }
    // In a Chrome file, what has no mark is page furniture: running heads, folios, rules, grounds and empty-alt pictures
    if (/Skia\/PDF/.test(facts.producer)) {
      let marks = 0; const words = [];
      for (const p of facts.pages) {
        if (p.num === null || (!p.loose.chars && !p.loose.art)) continue; const page = g(new Ref(p.num)), parts = [g(page.Contents)].flat().map((c) => f.data(g(c))); if (!parts.length || parts.includes(null)) continue;
        const things = g(g(page.Resources)?.XObject) || {}, r = decorate(Buffer.concat(parts.flatMap((x) => [x, Buffer.from('\n')])), (n) => { const x = g(things[n]); return x?.dict?.Subtype?.name === 'Form' && /\/MCID\b|\bBDC\b/.test(f.data(x)?.toString('latin1') || 'BDC'); }); if (!r.done) continue;
        up.edit(new Ref(p.num)).Contents = up.add({ Filter: new Name('FlateDecode') }, zlib.deflateSync(r.bytes)); marks += r.done; words.push(...p.loose.text);
      }
      if (marks) done.push(`${plural(marks, 'item')} marked as decoration${words.length ? `, with these words: ${quote(uniq(words).join(' · '), 90)}` : ''}`);
    }
  }

  // Bookmarks from the headings
  const heads = facts.heads.filter((h) => h.text && h.page && facts.pages[h.page - 1].num !== null && h.level < 4);
  if (!facts.outline && heads.length > 1 && (outline || facts.pages.length >= LIMITS.bookmarksNote)) {
    const top = up.add({ Type: new Name('Outlines') }), nodes = heads.map((h) => ({ h, ref: up.add({}), kids: [] })), open = [{ ref: top, kids: [], h: { level: 0 } }], base = open[0];
    for (const n of nodes) { while (open.at(-1).h.level >= n.h.level) open.pop(); n.up = open.at(-1); n.up.kids.push(n); open.push(n); }
    const fill = (n) => { const d = up.changed.get(n.ref.num).value; if (n.kids.length) { d.First = n.kids[0].ref; d.Last = n.kids.at(-1).ref; d.Count = (n === base ? 1 : -1) * n.kids.length; } n.kids.forEach((k, i) => { const page = facts.pages[k.h.page - 1], unit = g(g(new Ref(page.num)).UserUnit) || 1; Object.assign(up.changed.get(k.ref.num).value, { Title: str(k.h.text), Parent: n.ref, Dest: [new Ref(page.num), new Name('XYZ'), null, k.h.y === null || page.rotate ? null : Math.round((k.h.y + 6) / unit), null], Prev: n.kids[i - 1]?.ref, Next: n.kids[i + 1]?.ref }); fill(k); }); }; fill(base);
    root.Outlines = top; done.push(`${heads.length} bookmarks from the headings`);
  }

  // Trim and bleed boxes, for a page that already has the bleed round it
  if (trim) {
    let set = 0; for (const p of facts.pages) {
      if (p.num === null) continue; const [x0, y0, x1, y1] = p.boxes.media, unit = g(g(new Ref(p.num)).UserUnit) || 1, [tw, th] = (p.rotate % 180 ? [...trim].reverse() : trim).map((v) => (v / 25.4) * 72), dx = (x1 - x0 - tw) / 2, dy = (y1 - y0 - th) / 2;
      if (dx < -1 || dy < -1) throw fail(`Page ${p.number} is ${sheet(p.media)}, smaller than the trim asked for. Print the page with its bleed first.`, 'EUSAGE');
      const b = Math.min(8.504, Math.max(0, dx), Math.max(0, dy)), box = (m) => [x0 + dx - m, y0 + dy - m, x1 - dx + m, y1 - dy + m].map((v) => Math.round((v / unit) * 1000) / 1000), page = up.edit(new Ref(p.num)); page.TrimBox = box(0); page.BleedBox = box(b); set++;
      if (b < 8.2 && p.number === 1) left.push(`The page has only ${((b * 25.4) / 72).toFixed(1)} mm round the trim; printers ask for 3 mm.`);
    }
    done.push(`trim box ${trim.map((v) => Math.round(v * 10) / 10).join(' × ')} mm and bleed box on ${plural(set, 'page')}`);
  }

  if (!done.length) return { pdf: f.b, done, left };
  if (f.how.linearised) left.push('The file was arranged for fast opening on the web; that arrangement no longer holds. Rarely matters under 10 MB.');
  const pdf = up.write(), now = readPDF(pdf), same = (k) => JSON.stringify(k(facts)) === JSON.stringify(k(now));
  if (now.how.repaired || !same((x) => [x.pages.map((p) => [p.media, p.rotate, p.chars, p.paints, p.big]), x.pictures.map((p) => [p.page, p.w, p.h, p.mm]), x.fonts.map((p) => [p.name, p.chars]), Object.keys(x.rawTags), x.headings])) throw fail('The mended copy did not read back the same as the original, so nothing was written. Please report the file’s maker and version.');
  return { pdf, done, left };
}

/* ── Printing ─────────────────────────────────────────────────────────── */

/** "A4", "Letter", "210x297" (mm) → [w, h] in mm. */
export function parseSize(text) {
  const name = Object.keys(SHEETS).find((k) => k.toLowerCase() === String(text).toLowerCase()); if (name) return SHEETS[name];
  const m = /^(\d+(?:\.\d+)?)\s*[x×]\s*(\d+(?:\.\d+)?)\s*(mm|in)?$/i.exec(String(text)); if (!m) throw usage(`A size is ${Object.keys(SHEETS).join(', ')} or width x height in mm, such as 210x297. This one is "${text}".`);
  const v = [Number(m[1]), Number(m[2])].map((n) => (/in/i.test(m[3] || '') ? n * 25.4 : n)); if (v.some((n) => n < 10 || n > 5000)) throw usage('A side of the page is between 10 and 5000 mm.'); return v;
}

/** Print a page or an address with tags. Returns { pdf, title, lang, outline (whether it wants bookmarks: give it to mendPDF), notes }. Codes: ENOBROWSER, ENOTARGET, EPRINT. */
export async function printPDF(target, { paper = null, outline = false, title = '', lang = '', timeoutMs = 60_000 } = {}) {
  if (!/^https?:\/\//i.test(target) && (!existsSync(target) || !statSync(target).isFile())) throw fail(`No such file: ${target}`, 'ENOTARGET');
  const browser = findBrowser(); if (!browser) throw fail('No Chrome, Edge, Chromium or Brave found. Install one, or point SN_BROWSER at a browser.', 'ENOBROWSER');
  const site = await serve(target), profile = mkdtempSync(join(tmpdir(), 'sn-pdf-'));
  const child = spawn(browser.path, ['--headless=new', '--remote-debugging-pipe', '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--mute-audio', '--disable-background-networking', `--user-data-dir=${profile}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'], windowsHide: true });
  const waiting = new Map(), ears = new Map(), notes = []; let id = 0, rest = '', timer;
  const closed = () => { for (const w of waiting.values()) w.no(fail(`${browser.name} closed while printing. Try again.`, 'EPRINT')); waiting.clear(); };
  child.on('exit', closed); child.on('error', closed); child.stdio[3].on('error', () => {}); child.stdio[4].setEncoding('utf8');
  child.stdio[4].on('data', (d) => { rest += d; for (let i; (i = rest.indexOf('\0')) >= 0;) { const m = JSON.parse(rest.slice(0, i)); rest = rest.slice(i + 1); if (m.id) { const w = waiting.get(m.id); waiting.delete(m.id); if (m.error) w?.no(fail(`${browser.name} could not print: ${m.error.message}`, 'EPRINT')); else w?.yes(m.result); } else ears.get(m.method)?.(m.params); } });
  const send = (method, params = {}, sessionId) => new Promise((yes, no) => { waiting.set(++id, { yes, no }); child.stdio[3].write(`${JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) })}\0`); });
  const work = async () => {
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' }), { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true }), s = (m, p) => send(m, p, sessionId);
    const run = async (expression) => { const r = await s('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw fail(`The page could not be prepared: ${r.exceptionDetails.exception?.description?.split('\n')[0] || r.exceptionDetails.text}`, 'EPRINT'); return r.result.value; };
    await s('Page.enable'); await s('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }, { name: 'prefers-color-scheme', value: 'light' }] });
    const loaded = new Promise((r) => ears.set('Page.loadEventFired', r)), went = await s('Page.navigate', { url: site.base + site.path }); if (went.errorText) throw fail(`Could not open ${target}: ${went.errorText}`, 'ENOTARGET'); await loaded;
    const page = await run(`(async()=>{const wait=(ms)=>new Promise(r=>setTimeout(r,ms));document.querySelectorAll('img[loading=lazy]').forEach(i=>{i.loading='eager'});
      await Promise.race([Promise.all([document.fonts.ready,...[...document.images].map(i=>i.decode().catch(()=>0))]),wait(15000)]);await wait(150);
      const T=${JSON.stringify(title)},L=${JSON.stringify(lang)},first=document.querySelector('h1')?.innerText.replace(/\\s+/g,' ').trim()||'',said=document.title.trim();
      if(T||!said)document.title=T||first;if(L)document.documentElement.lang=L;
      const a=document.createElement('style');a.textContent='@page{size:A4}';document.head.prepend(a);${paper ? `const z=document.createElement('style');z.textContent='@page{size:${paper[0]}mm ${paper[1]}mm}';document.head.append(z);` : ''}
      return{title:document.title,fromHead:!T&&!said&&!!first,lang:document.documentElement.lang,heads:document.querySelectorAll('h1,h2,h3').length,count:document.querySelectorAll('a[href^="#"] [data-page]').length,lost:[...document.images].filter(i=>!i.naturalWidth).map(i=>i.getAttribute('src')).slice(0,3)}})()`);
    if (page.fromHead) notes.push(`The page has no title, so its first heading was used: ${quote(page.title)}.`); if (page.lost.length) notes.push(`${plural(page.lost.length, 'picture')} did not load: ${page.lost.map((x) => quote(x || 'no address', 50)).join(', ')}.`);
    const press = async () => {
      const { stream } = await s('Page.printToPDF', { preferCSSPageSize: true, printBackground: true, generateTaggedPDF: true, transferMode: 'ReturnAsStream' }), parts = [];
      for (;;) { const r = await s('IO.read', { handle: stream, size: 1 << 20 }); parts.push(Buffer.from(r.data, r.base64Encoded ? 'base64' : 'utf8')); if (r.eof) break; } return Buffer.concat(parts);
    };
    let pdf = await press();
    if (page.count) { // the browser cannot write "see page 4" itself, so read where each part landed and print once more
      const where = (b) => Object.fromEntries(readPDF(b).links.list.filter((l) => l.name && l.to).map((l) => [l.name, l.to])), first = where(pdf), wrong = await run(`(()=>{const at=${JSON.stringify(first)};let n=0;for(const e of document.querySelectorAll('a[href^="#"] [data-page]')){const id=decodeURIComponent(e.closest('a').hash.slice(1)),p=at[id];if(p&&e.textContent.trim()!==String(p)){e.textContent=p;n++}}return n})()`);
      if (wrong) { pdf = await press(); notes.push(JSON.stringify(where(pdf)) === JSON.stringify(first) ? `${plural(wrong, 'page number')} in the contents corrected.` : 'The page numbers in the contents moved the text they count: give them a fixed width and print again.'); }
    }
    return { pdf, title: page.title, lang: page.lang, outline: outline || page.heads >= 4, notes }; // mendPDF writes the bookmarks: Chrome 159 joins the words at each line end
  };
  try { return await Promise.race([work(), new Promise((_, no) => { timer = setTimeout(() => no(fail(`${target} was not printed in ${timeoutMs / 1000} s.`, 'EPRINT')), timeoutMs); })]); } finally {
    clearTimeout(timer); if (child.exitCode === null) { const gone = new Promise((r) => child.once('exit', r)); send('Browser.close').catch(() => {}); await Promise.race([gone, new Promise((r) => setTimeout(r, 3000))]); child.kill(); } site.close();
    for (let i = 0; i < 8; i++) { try { rmSync(profile, { recursive: true, force: true }); break; } catch { await new Promise((r) => setTimeout(r, 200)); } }
  }
}

/* ── Command line ─────────────────────────────────────────────────────── */

async function main(argv) {
  const take = (n) => { const i = argv.indexOf(`--${n}`); if (i < 0) return undefined; const v = argv.splice(i, 2)[1]; if (v === undefined || v.startsWith('--')) throw usage(`--${n} needs a value after it.`); return v; }, flag = (n) => { const i = argv.indexOf(`--${n}`); return i >= 0 && !!argv.splice(i, 1); };
  const json = flag('json'), force = flag('force'), outline = flag('outline'), wanted = take('for'), title = take('title') || '', lang = take('lang') || '', sizeText = take('size'), trimText = take('trim'), help = flag('help'), odd = argv.find((a) => /^--?[a-z]/i.test(a)); if (odd) throw usage(`There is no option ${odd}.`);
  const [what, ...files] = argv;
  if (help || !what) { const own = readFileSync(new URL(import.meta.url), 'utf8').split(/\r?\n/); console.log(own.slice(4, own.findIndex((l) => l.startsWith(' * Exports')) - 1).map((l) => l.replace(/^ \* ?/, '')).join('\n')); return 2; }
  const uses = wanted ? uniq(wanted.split(',').map((u) => u.trim())) : null; if (uses?.some((u) => !USES.includes(u))) throw usage('--for is screen, print or access, or several with commas between.');
  if (lang && !/^[a-z]{2,3}(-[a-z0-9]{2,8})*$/i.test(lang)) throw usage(`"${lang}" is not a language code. Use one such as en-GB, fr or ta.`);
  const read = (p) => { if (!existsSync(p) || !statSync(p).isFile()) throw usage(`No such file: ${p}`); return readFileSync(p); };
  const judge = (file, bytes) => { const facts = readPDF(bytes), u = uses || guessUse(facts), findings = checkPDF(facts, { uses: u }); return { file, uses: u, facts, findings }; };
  const data = ({ file, uses: u, facts: f, findings }) => ({ file, uses: u, passes: !findings.some((x) => x.harm !== 'note'), pages: f.pages.length, page: f.pages[0].trim, bytes: f.bytes, title: f.title, lang: f.lang, tagged: f.tagged, fonts: f.fonts.map((x) => x.name), producer: f.producer, findings });
  const code = (list) => (list.some((r) => r.findings.some((x) => x.harm !== 'note')) ? 1 : 0);
  const target = (p, from) => { if (!p) throw usage(`Say where to write: sn pdf ${what} ${what === 'mend' ? 'in.pdf' : 'page.html'} out.pdf`); if (existsSync(p) && !force) throw usage(`${p} exists. Add --force to write over it.`); if (from && resolve(p) === resolve(from)) throw usage('Write to a new file, so the original stays.'); if (!existsSync(dirname(resolve(p)))) throw usage(`There is no folder ${dirname(resolve(p))}.`); return p; };
  if (what === 'check') {
    if (!files.length) throw usage('Name a PDF: sn pdf check file.pdf'); const list = files.map((p) => { const bytes = read(p); try { return judge(p, bytes); } catch (e) { e.message = `${basename(p)}: ${e.message}`; throw e; } });
    console.log(json ? JSON.stringify(list.length === 1 ? data(list[0]) : list.map(data), null, 2) : list.map(report).join('\n\n')); return code(list);
  }
  if (what === 'mend') {
    const [from, to, extra] = files; if (!from || extra) throw usage('sn pdf mend in.pdf out.pdf'); const bytes = read(from), out = target(to, from), r = mendPDF(bytes, { title, lang, trim: trimText ? parseSize(trimText) : null, outline }); writeFileSync(out, r.pdf);
    const after = judge(out, r.pdf); console.log(json ? JSON.stringify({ wrote: out, done: r.done, left: r.left, check: data(after) }, null, 2) : [`Wrote ${out}`, ...(r.done.length ? r.done.map((x) => `  done  ${x}`) : ['  done  nothing: there was nothing here that can be mended safely']), ...r.left.map((x) => `  left  ${x}`), '', report(after)].join('\n')); return code([after]);
  }
  if (what === 'print') {
    const [from, to, extra] = files; if (!from || extra) throw usage('sn pdf print page.html out.pdf'); const out = target(to, from), r = await printPDF(from, { paper: sizeText ? parseSize(sizeText) : null, outline, title, lang }); let pdf = r.pdf, m = { done: [], left: [] };
    try { m = mendPDF(r.pdf, { trim: trimText ? parseSize(trimText) : null, outline: r.outline }); pdf = m.pdf; } catch (e) { if (e.code !== 'EPDF') throw e; r.notes.push(e.message); }
    writeFileSync(out, pdf); const after = judge(out, pdf); console.log(json ? JSON.stringify({ wrote: out, notes: r.notes, done: m.done, left: m.left, check: data(after) }, null, 2) : [`Wrote ${out}`, ...r.notes.map((x) => `  note  ${x}`), ...m.done.map((x) => `  done  ${x}`), ...m.left.map((x) => `  left  ${x}`), '', report(after)].join('\n')); return code([after]);
  }
  throw usage(`There is no command "${what}". Use check, print or mend.`);
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) main(process.argv.slice(2)).then((c) => { process.exitCode = c; }, (e) => {
  console.error(e.code === 'EUSAGE' || e.code === 'EPDF' || /^E[A-Z]+$/.test(e.code || '') ? e.message : `Something went wrong inside pdf.mjs: ${e.message}`); process.exitCode = e.code === 'ENOBROWSER' ? 3 : 2;
});
