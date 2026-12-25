#!/usr/bin/env node
/**
 * second-nature · map.mjs
 *
 * Everything the library holds for one need, best first. A card names about five things; the library has some 500 files and 568 laws.
 * This is the layer over the cards: what to run, what to read, which laws apply and how solid each is, what to take, whom to ask.
 *
 *   node map.mjs list                    the whole map: every kind of work, every part of design, every part of the library
 *   node map.mjs colour                  one need by its name: a card (colour, logo, app, 3d …) or a part of the library (people, practice …)
 *   node map.mjs "a pricing page that people trust"     or a request in plain words: the card it leads to, and what else speaks of it
 *   node map.mjs colour --all            also what only stands near it
 *   node map.mjs --where references/principles/deciding.md      from the other side: which needs a file serves
 *   node map.mjs --unused                what no card leads to, and where it is found instead
 *   node map.mjs --used                  what agents ran or opened in recorded builds, and how much of each kind nobody reached for
 *   node map.mjs --law "hick"             one law in full: where it comes from, how solid it is, what to use it for, how it is misused
 *   node map.mjs --open layout           one guide by its headings, each with its length: the way in, without reading 300 lines
 *   node map.mjs --open layout 5         one section of it and nothing else, by its number or by words of its heading ("composition")
 *   --json   data
 *
 * How sure each place is: "the card names it" · "one link from the card's files" · "about the same thing, by its own words" · "stands near it".
 * The first is a person's choice; the others were worked out by tools/build-map.mjs from links and words, and can be wrong: read the line
 * before you open the file. Laws are found the same way; their grade says how solid the finding is, not how well it fits your case.
 *
 * Exits: 0 ok, 2 not usable as asked. Exports: load, need, find, where, unused, law, open, text. Importing runs nothing.
 */
import { existsSync, readFileSync, readdirSync, realpathSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const usage = (message) => Object.assign(new Error(message), { code: 'EUSAGE' }), plain = (s) => ` ${String(s).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()} `;
let cache = null;
const REFS = fileURLToPath(new URL('../references', import.meta.url));
const guides = (dir = REFS) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? guides(join(dir, e.name)) : e.name.endsWith('.md') ? [relative(REFS, join(dir, e.name)).split(sep).join('/')] : []));
/**
 * One guide by its headings, or one section of it and nothing else.
 * { file, title, sections: [{ n, level, heading, lines }] } and, when a part was asked for, section: { heading, text, lines, more }.
 * A part is a number ("5" is the heading that begins with 5), or words of a heading. At most `most` lines are given; more says how many were left out.
 */
export function open(guide, part = '', { most = 90 } = {}) {
  const want = String(guide || '').trim().replace(/\\/g, '/').replace(/^(\.\/)?references\//, '').replace(/\.md$/, '').toLowerCase(); if (!want) throw usage('Name a guide: sn map --open layout   or one section of it: sn map --open layout 5');
  const all = guides(), rel = all.find((f) => f.toLowerCase() === `${want}.md`) || (() => { const by = all.filter((f) => f.toLowerCase().endsWith(`/${want}.md`)); return by.length === 1 ? by[0] : null; })();
  if (!rel) { const near = all.filter((f) => f.toLowerCase().includes(want.split('/').pop())).slice(0, 6); throw usage(`No guide is called "${guide}".${near.length ? ` Near it: ${near.map((f) => f.replace(/\.md$/, '')).join(', ')}.` : ''} All of them: references/INDEX.md`); }
  const lines = readFileSync(join(REFS, rel), 'utf8').replace(/\r\n/g, '\n').split('\n'), heads = []; let fence = false;
  lines.forEach((l, i) => { if (/^(```|~~~)/.test(l)) fence = !fence; const m = !fence && /^(#{1,4}) +(.+?)\s*#*$/.exec(l); if (m) heads.push({ at: i, level: m[1].length, heading: m[2].trim() }); });
  const title = heads.find((h) => h.level === 1)?.heading || rel, body = heads.filter((h) => h.level > 1 && !/^contents$/i.test(h.heading));
  const sections = body.map((h, n) => { const end = heads.find((x) => x.at > h.at && x.level <= h.level)?.at ?? lines.length; return { n: n + 1, level: h.level, heading: h.heading, at: h.at, end, lines: end - h.at - 1 }; });
  const out = { file: `references/${rel}`, title, sections: sections.map(({ n, level, heading, lines: k }) => ({ n, level, heading, lines: k })) }; if (!String(part).trim()) return out;
  const p = String(part).trim().toLowerCase(), words = p.split(/[^a-z0-9]+/).filter(Boolean), plainOf = (h) => h.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const hit = sections.find((s) => s.heading.toLowerCase() === p) || (/^\d+(\.\d+)*$/.test(p) ? sections.find((s) => new RegExp(`^${p.replace(/\./g, '\\.')}(?![\\d])`).test(s.heading)) : null) || sections.find((s) => plainOf(s.heading) === words.join(' ')) || sections.find((s) => words.length && words.every((w) => ` ${plainOf(s.heading)} `.includes(` ${w}`)));
  if (!hit) throw usage(`"${part}" is no section of ${out.file}. Its sections:\n${sections.map((s) => `  ${'  '.repeat(s.level - 2)}${s.heading}`).join('\n')}`);
  const text = lines.slice(hit.at, hit.end); while (text.length && !text.at(-1).trim()) text.pop(); const more = Math.max(0, text.length - most);
  return { ...out, section: { n: hit.n, heading: hit.heading, text: text.slice(0, most).join('\n'), lines: text.length, more } };
}
/** A guide or a section as it is printed. */
const opened = (o) => (o.section ? [`${o.file} · ${o.section.heading}   (${o.section.lines} lines${o.section.more ? `, the first ${o.section.lines - o.section.more} shown` : ''})`, '', o.section.text, ...(o.section.more ? ['', `${o.section.more} more lines: open ${o.file}`] : []), '', `The other sections of this guide: sn map --open ${o.file.replace(/^references\//, '').replace(/\.md$/, '')}`] : [`${o.file} · ${o.title}`, '', ...o.sections.map((s) => `  ${'  '.repeat(Math.max(0, s.level - 2))}${s.heading.padEnd(Math.max(8, 58 - 2 * Math.max(0, s.level - 2)))} ${String(s.lines).padStart(4)} lines`), '', `One section and nothing else: sn map --open ${o.file.replace(/^references\//, '').replace(/\.md$/, '')} "<its number, or words of its heading>"`]).join('\n');
/** The map as it was built: { counts, laws, needs, items }. */
export function load() { if (cache) return cache; try { cache = JSON.parse(readFileSync(fileURLToPath(new URL('../assets/map.json', import.meta.url)), 'utf8')); } catch { throw usage('The map is not part of this copy (assets/map.json). In the repository: node tools/build-map.mjs'); } return cache; }
const STOP = new Set('that this with from page make need want people their your have what which about into more some they them then than there here when where will would should could been being were does done only just also very much many each every other because while after before over under does have has had are was the and for not but you our can any all how why who its one two out get got use used using'.split(' '));
/** The words of a text as they are compared: lower case, no plural s, nothing short or empty of meaning. */
const stems = (text) => String(text).toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2 && !STOP.has(w)).map((w) => (w.length > 4 && w.endsWith('ies') ? `${w.slice(0, -3)}y` : w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w));
let shelf = null;
/** What every thing in the map says: a guide by its whole text, anything else by its line. Read once, when somebody asks in words. */
function said(m) {
  if (shelf) return shelf; const root = new URL('../', import.meta.url), docs = new Map(), df = new Map(); let total = 0;
  for (const [id, it] of Object.entries(m.items)) { let body = ''; if (it.kind === 'reference') { try { body = readFileSync(fileURLToPath(new URL(id, root)), 'utf8'); } catch { /* a copy without this guide */ } }
    const headText = `${id.replace(/^references\//, '').replace(/\.md$/, '')} ${it.what} ${(body.match(/^#{1,3} .*$/gm) || []).join(' ')}`, all = stems(`${headText} ${body}`), tf = new Map(); for (const w of all) tf.set(w, (tf.get(w) || 0) + 1);
    for (const w of tf.keys()) df.set(w, (df.get(w) || 0) + 1); docs.set(id, { tf, len: all.length, head: new Set(stems(headText)) }); total += all.length; }
  return (shelf = { docs, df, mean: total / Math.max(1, docs.size) });
}
const HOW = { 4: 'the card names it', 3: 'one link from the card\'s files', 2: 'about the same thing', 1: 'stands near it' };

/** One need by its id or its name: a card or a part of the library. Null when there is none. */
export function need(name) { const m = load(), n = plain(name).trim(); return m.needs.find((x) => x.id === n.replace(/ /g, '-') || plain(x.name).trim() === n || plain(x.name.split(':')[0]).trim() === n) || null; }

/**
 * What a request in plain words leads to: { need, also } where `need` is the card the first command would choose (or null) and `also` are
 * things that speak of the request in their own words, whatever need they stand under: [{ id, kind, what, hits }].
 */
export async function find(words) {
  const m = load(), direct = need(words); if (direct) return { need: direct, also: [] };
  let lead = null; try { const { route } = await import('./start.mjs'); const r = route(words); if (r.lead && (r.named || !r.unsure)) lead = m.needs.find((x) => x.id === r.lead) || null; } catch { /* no card says so */ }
  const ws = [...new Set(plain(words).trim().split(' ').filter((w) => w.length > 3 && !/^(that|this|with|from|page|make|need|want|people|their|your|have|what|which|about|into|more|some)$/.test(w)))];
  // A request in a person's own words is held against what each guide says, not only against its one line: a word that few guides use counts for more than one that all use,
  // and a long guide gains nothing by being long (the weighing known as BM25). Other things than guides have only their line to be found by.
  const book = said(m), qs = [...new Set(stems(words))].filter((w) => book.df.has(w)), N = book.docs.size;
  const also = [...book.docs].map(([id, d]) => { let score = 0, hits = 0; for (const w of qs) { const tf = d.tf.get(w); if (!tf) continue; hits++; const idf = Math.log(1 + (N - book.df.get(w) + 0.5) / (book.df.get(w) + 0.5)); score += idf * (tf * 2.2) / (tf + 1.2 * (0.25 + 0.75 * d.len / book.mean)) + (d.head.has(w) ? idf : 0); } return { id, kind: m.items[id].kind, what: m.items[id].what, hits, score: Math.round(score * 100) / 100 }; })
    .filter((x) => x.hits && (qs.length < 2 || x.hits >= Math.min(2, qs.length))).sort((a, b) => b.score - a.score || a.id.localeCompare(b.id)).slice(0, 12);
  const laws = (m.needs.flatMap((n) => n.laws)).filter((l, i, all) => all.findIndex((o) => o.at === l.at) === i).map((l) => ({ ...l, hits: ws.filter((w) => plain(`${l.name} ${l.line}`).includes(` ${w} `)).length })).filter((l) => l.hits).sort((a, b) => b.hits - a.hits).slice(0, 4);
  // a whole sentence is answered by what speaks of it first: the card is then a guess from one of its words
  return { need: lead, also, laws, first: also.length && plain(words).trim().split(' ').length >= 8 ? 'words' : 'card' };
}

/** From the other side: the needs a file, a command or a part serves, surest first: [{ id, name, kind, how }]. */
export function where(item) { const m = load(), key = Object.keys(m.items).find((k) => k === item || k === `references/${item}` || k === `sn ${item}` || k.endsWith(`/${item}`)); if (!key) throw usage(`"${item}" is not in the map. Paths are as in the skill folder: references/color.md, assets/trace.js, sn palette.`); return { id: key, ...m.items[key], needs: Object.entries(m.items[key].needs).map(([id, how]) => ({ id, name: m.needs.find((n) => n.id === id)?.name || id, kind: m.needs.find((n) => n.id === id)?.kind, how })) }; }

/** What no card leads to: found only under a part of the library, or only near a card. [{ id, kind, what, under }]. */
export function unused() { const m = load(), card = new Set(m.needs.filter((n) => n.kind === 'card').map((n) => n.id)); return Object.entries(m.items).filter(([, it]) => !Object.entries(it.needs).some(([n, how]) => card.has(n) && how >= 2)).map(([id, it]) => ({ id, kind: it.kind, what: it.what, under: Object.keys(it.needs) })); }

/**
 * One law in full, from the encyclopedia in references/principles, by its name or a part of it: { name, at, text }. Null when there is none.
 * It is read here, and not only by `sn principle`, because a project may hold nothing but the skill folder.
 */
export function law(name) {
  const dir = fileURLToPath(new URL('../references/principles/', import.meta.url)), n = plain(name).trim(), all = []; if (!n) return null;
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.md') && x !== 'INDEX.md').sort()) for (const block of readFileSync(dir + f, 'utf8').replace(/\r\n/g, '\n').split(/\n(?=### )/).slice(1)) { const body = block.split(/\n(?=## )/)[0].trim(), title = body.split('\n')[0].slice(4).trim(); all.push({ name: title, at: `references/principles/${f}`, text: body.split('\n').slice(1).join('\n').trim() }); }
  const by = (test) => all.filter((x) => test(plain(x.name))).sort((a, b) => a.name.length - b.name.length)[0]; return by((t) => t.trim() === n) || by((t) => t.includes(` ${n} `)) || by((t) => t.includes(` ${n}`)) || null;
}

const short = (s, n = 110) => (s.length > n ? `${s.slice(0, n - 1).replace(/\s+\S*$/, '')}…` : s), bare = (id) => id.replace(/^references\//, '');
/** One need as lines for a person: the surest things first, a few of each, and how many more there are. */
export function text(n, { all = false } = {}) {
  const m = load(), what = (id) => m.items[id]?.what || '', out = [`${n.name}${n.for ? `: ${n.for}` : ''}`], show = (title, list, most, line) => { const sure = list.filter(([, how]) => all || how >= 2), shown = all ? sure : sure.slice(0, most), rest = sure.length - shown.length, low = all ? 0 : list.length - sure.length; if (!shown.length && !low) return; out.push('', title, ...shown.map(([id, how]) => line(id, how))); if (rest || low) out.push(`  ${[rest ? `${rest} more` : '', low ? `${low} that stand near it` : ''].filter(Boolean).join(', ')}: --all`); };
  const wide = Math.min(34, Math.max(12, ...[...n.run, ...n.read, ...n.take].filter(([, how]) => all || how >= 2).slice(0, 30).map(([id]) => bare(id).length)));
  const row = (id, how) => `  ${bare(id).padEnd(wide)}  ${short(what(id), 96)}${how < 4 && n.kind === 'card' ? `  (${HOW[how]})` : ''}`;
  show('Run', n.run, 6, row); show('Read, one at a time, for a question you can state', n.read, 7, row);
  if (n.laws?.length) out.push('', 'Laws that apply, the most solid first (A measured and replicated · B measured but narrow · C a maxim of practice)', ...n.laws.slice(0, all ? 8 : 5).map((l) => `  ${l.grade || '-'}  ${l.name}: ${short(l.line, 120)}`), '  One in full, with its origin and how it is misused: sn map --law "<name>"');
  show('Take', n.take, 6, row); if (n.ask.length) out.push('', 'Ask', `  ${n.ask.map(([id]) => id).join(' · ')}`);
  if (n.with?.length) out.push('', `Goes with: ${n.with.map((w) => `sn map ${w}`).join(' · ')}`);
  return out.join('\n');
}

const isMain = () => { try { return import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href; } catch { return false; } };
if (isMain()) {
  const argv = process.argv.slice(2), asJson = argv.includes('--json'), all = argv.includes('--all'), at = argv.indexOf('--where'), rule = argv.indexOf('--law'), book = argv.indexOf('--open'), words = argv.filter((a, i) => !a.startsWith('--') && !['--where', '--law', '--open'].includes(argv[i - 1])).join(' ');
  try {
    const odd = argv.find((a) => a.startsWith('--') && !['--json', '--all', '--where', '--law', '--open', '--unused', '--used', '--help'].includes(a)); if (odd) throw usage(`${odd} is not an option of this command.`);
    const m = load();
    if (argv.includes('--help')) console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').match(/\/\*\*([\s\S]*?)\*\//)[1].replace(/^ \* ?/gm, '').trim());
    else if (book >= 0) { const o = open(argv[book + 1]?.startsWith('--') ? '' : argv[book + 1] || '', words); console.log(asJson ? JSON.stringify(o, null, 2) : opened(o)); }
    else if (at >= 0) { const w = where(argv[at + 1] || ''); console.log(asJson ? JSON.stringify(w, null, 2) : [`${w.id}: ${w.what}`, '', 'It serves', ...w.needs.map((n) => `  ${`sn map ${n.id}`.padEnd(28)} ${n.kind === 'card' ? HOW[n.how] : 'a part of the library'}`)].join('\n')); }
    else if (rule >= 0) { const l = law(argv[rule + 1] || ''); if (!l) throw usage(`No law is called "${argv[rule + 1] || ''}". All of them: references/principles/INDEX.md`); console.log(asJson ? JSON.stringify(l, null, 2) : `${l.name}   (${l.at})\n\n${l.text}`); }
    else if (argv.includes('--used')) { const u = m.used || { builds: 0, work: {}, things: 0 }, hit = Object.entries(m.items).filter(([, it]) => it.used).sort((a, b) => b[1].used - a[1].used || a[0].localeCompare(b[0])), kinds = [...new Set(Object.values(m.items).map((it) => it.kind))];
      console.log(asJson ? JSON.stringify({ ...u, used: Object.fromEntries(hit.map(([id, it]) => [id, it.used])) }, null, 2) : !u.builds ? 'No builds have been recorded for this copy of the map.' : [`In ${u.builds} recorded builds with the skill (${Object.entries(u.work).map(([k, n]) => `${n} ${k}`).join(', ')}), ${u.things} of ${Object.keys(m.items).length} things were run or opened at least once.`, 'The cards are read through sn start in every build and are not counted.', '', ...hit.map(([id, it]) => `  ${String(it.used).padStart(2)} of ${u.builds}  ${bare(id)}`), '', 'Reached for, of each kind', ...kinds.map((k) => { const all = Object.values(m.items).filter((it) => it.kind === k); return `  ${k.padEnd(10)} ${String(all.filter((it) => it.used).length).padStart(3)} of ${all.length}`; }), '', 'What nobody reached for is not thereby useless: these were one-line jobs of four kinds. It is where to look before adding more.'].join('\n')); }
    else if (argv.includes('--unused')) { const u = unused(); console.log(asJson ? JSON.stringify(u, null, 2) : [`${u.length} of ${Object.keys(m.items).length} things are named by no card and found under none. Each has a place all the same, under a part of the library:`, ...Object.entries(u.reduce((by, x) => { (by[x.under[0] || 'nowhere'] ||= []).push(x.id); return by; }, {})).map(([part, list]) => `\n${part} (sn map ${part})\n  ${list.map(bare).join(' · ')}`)].join('\n')); }
    else if (!words || words === 'list') { const cards = m.needs.filter((n) => n.kind === 'card'), groups = [...new Set(cards.map((c) => c.group))], sure = (n) => [...n.run, ...n.read, ...n.take].filter(([, how]) => how >= 2).length;
      console.log(asJson ? JSON.stringify({ counts: m.counts, laws: m.laws, needs: m.needs.map((n) => ({ id: n.id, name: n.name, kind: n.kind, group: n.group, things: sure(n), laws: n.laws.length })) }, null, 2) : [`The map: ${Object.keys(m.items).length} things and ${m.laws} laws under ${m.needs.length} needs. Ask for one: sn map <name>, or say what you need in plain words.`, '', 'Kinds of work and parts of design', ...groups.map((g) => `  ${g.padEnd(15)} ${cards.filter((c) => c.group === g).map((c) => `${c.id} ${sure(c)}`).join(' · ')}`), '', 'Parts of the library', ...m.needs.filter((n) => n.kind === 'theme').map((n) => `  ${n.id.padEnd(20)} ${n.name}${n.read.length ? ` · ${n.read.length} to read` : ''}${n.run.length ? ` · ${n.run.length} to run` : ''}${n.take.length ? ` · ${n.take.length} to take` : ''}`), '', 'The number after a name is how many things are found for it. What no card leads to: sn map --unused'].join('\n')); }
    else { const f = await find(words);
      if (asJson) console.log(JSON.stringify(f, null, 2));
      else if (!f.need && !f.also.length) { console.log(`Nothing in the map answers to "${words}". The needs: sn map. Or look down the list of every guide: references/INDEX.md`); }
      else { const card = f.need ? [text(f.need, { all })] : [`No card answers to "${short(words, 60)}".`], own = f.first === 'words' ? f.also : f.also.filter((x) => !f.need || !Object.keys(m.items[x.id].needs).includes(f.need.id)), spoken = own.length ? [`${f.need && f.first !== 'words' ? 'Also speaks' : 'What speaks'} of ${f.first === 'words' ? 'it' : `"${words}"`} in its own words, the nearest first`, ...own.slice(0, 8).map((x) => `  ${bare(x.id).padEnd(34)}  ${short(x.what, 90)}`)] : [], laws = f.laws?.length ? ['', 'Laws that speak of it', ...f.laws.map((l) => `  ${l.grade || '-'}  ${l.name}: ${short(l.line, 110)}`)] : [];
        console.log((f.first === 'words' ? [...spoken, ...laws, '', ...(f.need ? ['The kind of work it sounds like', ''] : []), ...card] : [...card, ...(spoken.length ? ['', ...spoken] : []), ...laws]).join('\n')); } }
  } catch (e) { if (e.code !== 'EUSAGE') throw e; console.error(e.message); process.exitCode = 2; }
}
