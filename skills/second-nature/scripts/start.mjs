#!/usr/bin/env node
/**
 * second-nature · start.mjs
 *
 * Where to begin. Give it the request in the words it came in, however short. It looks into the folder, says what kind of work this
 * is and how far it may go, what people want from this trade and what its pages usually look like, what may be assumed, the one
 * question worth asking, and the steps in order. About 800 tokens instead of a reading list.
 *
 *   node start.mjs "a flex banner, 10 by 4 feet, for a school science fair"
 *   node start.mjs "make this look better" --dir ./shop                  it reads the pages there and says which kind they are
 *   node start.mjs "make the checkout calmer" --dir ./shop
 *   node start.mjs "logo, menu and website for a dosa counter"         several pieces, in the order to make them
 *   node start.mjs "my resturant site looks dated, a bit more premium"   vague and misspelt: it says what it understood (understand.mjs)
 *   --as <card>     you know better which card it is       --dir <folder>  the project (default: here)       --json   data
 *   --meant calm,-pop,older:3   what you, having read the request, say is meant, by the names it offers: it answers with what is known of each
 *
 * Lanes: "fit in" is a change to something that has a look already, and good means nobody notices.
 * "Stand out" is a piece with a face of its own, and good means nobody takes it for somebody else's.
 * "Renew" is "make this better": the words, the data and what works stay, the look may change as far as it needs.
 *
 * It matches words, it does not understand them: say what is meant beyond the words with --meant, by the names it offers.
 * Words alone: on 100 requests written by somebody who had not seen its words it named the
 * right card for 67 of 92, was sure and wrong for 3, and saw all 8 that nobody could place. Unsure, it offers a short choice.
 *
 * What it knows of a trade is judgement (assets/trades.json); a project may put its own in .second-nature/trades.json.
 *
 * Run as a command, it writes what it read from the request and what it took as given into the record of the job (job.mjs), each with
 * its reason, once: .second-nature/job.json. Not for a small change, and not with SN_RECORD=0 in the environment.
 * Exits: 0 ok, 2 not usable as asked. Exports: route, sizeIn, known, trade, meant, hardParts, worn, survey, start, reasons, text. Importing runs nothing.
 */
import { existsSync, readFileSync, readdirSync, realpathSync, statSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { questions } from './concept.mjs';
import { STEPS, keep, load as jobEntries, state as jobState } from './job.mjs';
import { load as formats, search } from './format.mjs';
import { lessons, read as trace } from './learn.mjs';
import { readLock } from './lock.mjs';
import { card, load } from './pack.mjs';
import { find as partsFor, load as snippets } from './snippet.mjs';
import { limits, mend, sense, table, tell, understand } from './understand.mjs';

const plain = (s) => ` ${String(s).toLowerCase().normalize('NFKD').replace(/\p{M}+/gu, '').replace(/[’']s\b/g, '').replace(/[^\p{L}\p{N}.×]+/gu, ' ').replace(/\.(?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim()} `;
const usage = (message) => Object.assign(new Error(message), { code: 'EUSAGE' });

/** Words that say "a change to something that exists" and words that say "a new thing with a face". */
const SMALL = /\b(fix|tweak|adjust|align|misaligned|broken|bug|typo|nudge|smaller|bigger|tidy|clean up|polish|spacing issue|looks off|jumps|jumpy|janky|stutters?|flickers?|add (?:a|an|one|another)|one more|another screen|change the|update the|make the|swap)\b/;
const LARGE = /\b(re ?design|re ?brand|from scratch|new (?:brand|identity|logo|look|site|website|app|product|visual)|launch|campaign|unique|memorable|stand out|striking|bold|premium|world class|not generic|nothing generic|unlike)\b/;
/** What the piece is made of comes before what it is for: "a poster for our app" is a poster. */
const AFTER = / (?:for|about|of|on|in|to|from|announcing|promoting|advertising|like|selling|showing|using|with|inside|into|at) /;
/** "The first screen of a phone app" is still an app: these words only name a part of the thing that follows. */
const PART = / (?:screens?|pages?|designs?|sets?|series|versions?|drafts?|states?|look|layout|redesign|covers?|kind|sort|piece) of /g;
/** "Something to plan who works when" is a tool, though nobody called it one: for work, or for the pocket. */
const TOOL = /\b(?:something|some way|a way|anything|somewhere) (?:to|that|where|which|for)\b.*\b(?:plan(?:s|ning)?|tracks?|tracking|manage|organi[sz]e|schedule|record|log|remind(?:s)?|remember|split|calculate|keep(?:s)? track|book(?:s|ing)?|follow|check|sort|find out)\b/, WORK = /\b(?:staff|team|shifts?|employees?|colleagues?|clients?|customers?|orders?|stock|invoices?|patients?|home|office|warehouse|company|business|works|workers?|deliveries|jobs?|volunteers?)\b/;
/** Several pieces are made in this order, because each one settles things for the next. */
const ORDER = ['rebrand', 'logo', 'colour', 'type', 'icons', 'favicon', 'website', 'app', 'saas', 'shop'];
/** The questions in concept.mjs know these kinds of work. */
const ASK = { website: 'page', saas: 'dashboard', app: 'screen', desktop: 'screen', plugin: 'screen', assistant: 'screen', game: 'screen', poster: 'poster', banner: 'poster', sign: 'signage', social: 'social', ads: 'social', packaging: 'packaging', rebrand: 'identity', logo: 'identity', deck: 'deck', pdf: 'document', book: 'document', print: 'document', email: 'email', shop: 'shop', film: 'social' };

/** Hints: words that go with a kind of work without naming it. A project may add its own. */
let hints = null;
function clues(dir = '.') {
  const read = (f) => { try { return JSON.parse(readFileSync(f, 'utf8')); } catch { return {}; } }, pull = (c) => ({ thin: new Set(String(c.thin || '').split(' ').filter(Boolean)), not: (c.not || []).map((x) => plain(x)), when: (c.when || []).map(([w, ctx, card, k]) => [plain(w).trim(), new Set(String(ctx).split(' ').filter(Boolean)), card, k || 1.1]), clues: Object.entries(c.clues || {}).map(([id, w]) => [id, new Set(plain(w).trim().split(' ').filter((x) => x.length > 1))]) });
  hints ||= pull(read(fileURLToPath(new URL('../assets/clues.json', import.meta.url)))); const own = join(resolve(dir), '.second-nature', 'clues.json'); if (!existsSync(own)) return hints;
  const mine = pull(read(own)); return { thin: new Set([...hints.thin, ...mine.thin]), not: [...hints.not, ...mine.not], when: [...mine.when, ...hints.when], clues: [...hints.clues, ...mine.clues] };
}

/** Which cards the request is about: { lead, others, parts, lane, because, unsure }. */
export function route(task, { dir = '.', as = null } = {}) {
  const packs = load({ dir }), line = plain(task), hits = [], count = line.trim().split(' ').length, hint = clues(dir), taken = hint.not.flatMap((x) => { const out = []; for (let i = line.indexOf(x); i >= 0; i = line.indexOf(x, i + 1)) out.push([i, i + x.length]); return out; });
  if (!line.trim()) throw usage('Say what is wanted: sn start "a menu for a dosa counter"');
  // Where each clause turns from what it is to what it is for.
  const clauses = []; { let at = 0; for (const piece of line.split(/(?<= and | then | plus | also )|(?= (?:need|needs|want|wants|would like|looking for) (?:a|an|some|our|my|the|new|to have) )/)) { const m = AFTER.exec(piece.replace(PART, (x) => x.replace(/ of $/, ' -- ')).replace(/looking for /, 'looking --- ')); clauses.push({ from: at, turn: at + (m ? m.index : piece.length), to: at + piece.length }); at += piece.length; } }
  const weigh = (i) => { const c = clauses.find((x) => i >= x.from && i < x.to) || clauses.at(-1); return i <= c.turn ? 1 : 0.38; };
  for (const p of packs.values()) {
    // a name with a second meaning is the thing itself when it is used as one: "a sign for the stall" is a sign
    const found = [], own = new Set([p.name, p.id.replace(/-/g, ' ')].map((x) => plain(x).trim())); // called by its own name counts for more
    for (const w of new Set([...p.words, p.name.toLowerCase(), p.id.replace(/-/g, ' ')].map((x) => plain(x).trim()))) {
      for (const form of [w, `${w}s`, `${w}es`, ...(w.length > 5 && w.endsWith('s') ? [w.slice(0, -1)] : [])]) { const i = line.indexOf(` ${form} `); if (i >= 0 && !taken.some(([a, b]) => i >= a && i + form.length + 2 <= b)) { const thin = hint.thin.has(w) && count > w.split(' ').length + 2 && !(/ (?:a|an|new) $/.test(line.slice(0, i + 1)) && /^ (?:for|about|above|outside) /.test(line.slice(i + form.length + 1))); found.push({ w, i, thin, to: i + form.length + 1, long: w.split(' ').length, k: (1 + 0.9 * (w.split(' ').length - 1)) * (own.has(w) && !thin ? 1.2 : 1) * weigh(i) }); break; } }
    }
    const near = new Set(hint.clues.filter(([id]) => id === p.id).flatMap(([, set]) => [...set].filter((w) => line.includes(` ${w} `)))); // each hint counts once
    if (found.length || near.size) hits.push({ id: p.id, kind: p.kind, found, near: [...near] });
  }
  // A word that names a kind of work only in company: "a banner for my channel", "a form of four pages". There it counts for that card, and for every other only as a hint.
  for (const [w, ctx, id, k] of hint.when) { const i = [w, `${w}s`].map((f) => line.indexOf(` ${f} `)).find((x) => x >= 0); if (i === undefined || !packs.has(id)) continue; const by = [...ctx].find((c) => line.includes(` ${c} `)); if (!by) continue;
    for (const h of hits) if (h.id !== id) for (const f of h.found) if (f.w === w) { f.thin = true; f.k = Math.min(f.k, 0.55); }
    let h = hits.find((x) => x.id === id); if (!h) hits.push((h = { id, kind: packs.get(id).kind, found: [], near: [] })); if (!h.found.some((f) => f.k >= k)) h.found.push({ w: `${w}, ${by}`, i, thin: false, to: i + w.length + 1, long: 1, k }); }
  // Nothing was named before the "on": then "on my app" is the work itself. "Make the three lines bigger on my app" is an app; "a poster for our app" is still a poster.
  if (!hits.some((h) => h.found.some((f) => !(hint.thin.has(f.w) && count > f.long + 2) && weigh(f.i) === 1))) for (const h of hits) if (h.kind === 'medium') for (const f of h.found) if (/ (?:on|in|of|to) (?:my|our) $/.test(line.slice(0, f.i + 1))) f.k /= weigh(f.i);
  // A longer phrase owns its words: "app icon" is not an app.
  const all = hits.flatMap((h) => h.found.map((f) => ({ ...f, id: h.id })));
  for (const h of hits) {
    h.found = h.found.filter((f) => !all.some((o) => o.id !== h.id && o.long > f.long && o.i <= f.i && o.to >= f.to)); h.near = h.near.filter((w) => !h.found.some((f) => ` ${f.w} `.includes(` ${w} `)));
    const loud = h.found.filter((f) => !f.thin); h.named = Math.max(0, ...loud.map((f) => f.k)); // a name with a second meaning is only a strong hint
    h.score = Math.max(h.named, h.found.length ? 0.55 : 0) + 0.25 * Math.max(0, h.found.length - 1) + 0.3 * Math.min(5, h.near.length); h.at = h.found.length ? Math.min(...h.found.map((f) => f.i)) : 9999;
  }
  const called = hits.some((h) => h.named >= 1); for (const h of hits) if (called && h.named < 0.9) h.score = Math.min(h.score, 0.95); // a kind of work that was named beats one that was hinted at
  const live = hits.filter((h) => h.found.length || h.near.length).sort((a, b) => b.score - a.score || a.at - b.at);
  if (as) { const p = card(as, { dir }); const lead = { id: p.id, kind: p.kind, score: 9, named: 9, found: [], near: [], at: 0 }; const rest = live.filter((h) => h.id !== p.id); return settle(p.id, [lead, ...rest], packs, line, [], dir); }
  if (TOOL.test(line) && !live.some((h) => h.kind === 'medium' && h.named >= 0.9)) { const id = WORK.test(line) ? 'saas' : 'app', p = packs.get(id); return { ...settle(id, [{ id, kind: p.kind, score: 2, named: 1, found: [], near: [], at: 0 }, ...live.filter((h) => h.id !== id)], packs, line, [], dir), taken: id === 'saas' ? 'a tool for people at work. In the pocket of each of them: --as app' : 'an app for the pocket. A tool for people at work: --as saas' }; }
  if (!live.length) return { lead: null, others: [], parts: [], lane: LARGE.test(line) ? 'out' : SMALL.test(line) ? 'in' : null, because: [], unsure: true };
  // Several pieces asked for by name, each before its own "for": a list of works.
  const piece = live.filter((h) => h.kind === 'medium' || ['logo', 'favicon', 'icons'].includes(h.id)), media = piece.filter((h) => h.named >= 1 || (piece.some((o) => o.named >= 1) && h.found.some((f) => f.thin && f.k >= 1 && new RegExp(`(?:,|\\band|\\bplus)\\s+(?:an? |the |our |new )*${f.w}`).test(task.toLowerCase())))); // in a list, a name with two meanings is a name
  // The kind of work leads. A part of design leads when it is named first and the work is only where it goes ("icons for our app").
  const top = live[0], medium = live.find((h) => h.kind === 'medium' && h.score >= 1);
  // A feeling is not the kind of work: "the website is too busy" is a website, and how it should feel is read apart. A part of design that was only hinted at,
  // or found by a vague word, or by "colours" said after the work, or by the name of their trade ("my photography site"), or by what is only to be kept ("keep the fonts"), gives way to the work that was found.
  vague ||= new Set(table().filter((w) => w.kind === 'feel' || w.kind === 'colour' || w.kind === 'style').flatMap((w) => w.words.map((x) => plain(x).trim())));
  const theirs = trade(task, { dir })?.called || '', held = ` ${Object.values(limits(task)).flat().map((x) => plain(x).trim()).join(' | ')} `, soft = (f) => vague.has(f.w) || ` ${theirs} `.includes(` ${f.w} `) || held.includes(` ${f.w} `) || held.includes(` ${f.w}s `), faint = top.kind === 'element' && top.found.every((f) => soft(f) || /^colou?rs?$/.test(f.w)), work = !faint ? null : live.find((h) => h.kind === 'medium' && (h.found.length ? top.found.every(soft) || h.at < top.at : h.score >= 0.3 * Math.min(5, top.near.length) * (top.found.length ? 1 : 0.75) && top.found.every(soft)));
  const lead = work || (medium && top.kind === 'element' && medium.score >= top.score * 0.75 && !['logo', 'favicon', 'icons'].includes(top.id) ? medium : top);
  const several = media.length > 1 && /,| and | plus /.test(` ${task.toLowerCase()} `) ? media.map((h) => h.id).sort((a, b) => rank(a) - rank(b)) : [];
  return settle(several[0] || lead.id, live, packs, line, several, dir);
}
let vague = null, longer = null;
/** The sayings of the table that are about how it should look, not for whom: a trade's word inside one of them is not the trade. */
const sayings = (dir) => (longer ||= table({ dir }).filter((w) => w.kind === 'feel' || w.kind === 'style' || w.kind === 'colour').flatMap((w) => w.words.map((x) => plain(x).trim())).filter((x) => x.includes(' ')));
const rank = (id) => { const i = ORDER.indexOf(id); return i < 0 ? 50 : i; };
function settle(id, live, packs, line, parts, dir) {
  const p = packs.get(id), small = SMALL.test(line), large = LARGE.test(line), decided = existsSync(join(resolve(dir), 'DESIGN.md'));
  const lane = large ? 'out' : small ? 'in' : p.lane === 'out' ? 'out' : 'in';
  const me = live.find((h) => h.id === id), other = live.find((h) => h.id !== id), next = live.find((h) => h.id !== id && h.score >= (me?.score || 0) * 0.97 && h.kind === me?.kind && !parts.length);
  const guess = me && me.score < 9 && !parts.length && me.named < 0.9 && !(me.near.length >= 3 && me.score - (other?.score || 0) >= 0.55); // nobody named it: three hints that point one way will do, fewer is a guess
  return { lead: id, others: live.filter((h) => h.id !== id && !parts.includes(h.id)).slice(0, 3).map((h) => h.id), parts, lane, because: [...(me?.found || []).sort((a, b) => b.k - a.k).map((f) => f.w), ...(me?.near || [])].slice(0, 3), named: !!me && me.named >= 0.9, decided, unsure: guess ? other?.id || 'something else' : !!next && me.score < 2 ? next.id : false };
}

const MM = { mm: 1, cm: 10, m: 1000, metre: 1000, metres: 1000, meter: 1000, meters: 1000, in: 25.4, inch: 25.4, inches: 25.4, ft: 304.8, foot: 304.8, feet: 304.8 };
/** Pictures for a shop's shelf are only meant when somebody says so: "an extension popup" is not the extension's icon. */
const STORE = /\b(icons?|screenshots?|store|tile|marquee|capsule|promo|installer|listing|cover art)\b/;
/** The size the request gives or implies: { said, w, h, unit } or { name, w, h, unit, others }. Null when nothing points to one. */
export function sizeIn(task, words = [], db = null) {
  const t = String(task).toLowerCase().replace(/[×*]/g, 'x').replace(/["”]/g, ' in ').replace(/′/g, ' ft '), n = '(\\d+(?:\\.\\d+)?)', u = '(mm|cm|metres?|meters?|m|inches|inch|in|feet|foot|ft|px|pixels?)?', m = new RegExp(`${n}\\s*${u}\\s*(?:x|by)\\s*${n}\\s*${u}(?![a-z])`).exec(t);
  if (m) {
    const unit = m[4] || m[2]; if (!unit && Number(m[1]) < 200) return { said: m[0].trim(), unit: null };
    if (!unit || /^p/.test(unit)) return { said: m[0].trim(), w: Number(m[1]), h: Number(m[3]), unit: 'px' };
    return { said: m[0].trim(), w: Math.round(Number(m[1]) * MM[m[2] || unit]), h: Math.round(Number(m[3]) * MM[unit]), unit: 'mm' };
  }
  const entries = (db || formats()).entries, paper = /\b(a[0-7]|b[1-5]|us letter|legal|tabloid)\b/.exec(t)?.[1], where = /\b(instagram|youtube|linkedin|facebook|tiktok|x|pinterest|steam|figma|chrome|play store|app store)\b/.exec(t)?.[1];
  for (const q of [paper && words[0] ? `${paper} ${words[0]}` : null, paper, where && words[0] ? `${where} ${words[0]}` : null, ...words.map((w) => w)].filter(Boolean)) {
    const hit = search(entries, q, { limit: 8 }).filter((x) => !['store-art', 'desktop-icon', 'installer'].includes(x.entry.group) || STORE.test(t)).slice(0, 4); if (!hit.length || hit[0].score < 3) continue;
    const e = hit[0].entry; if (e.width == null || e.height == null) continue; return { id: e.id, name: e.name, w: e.width, h: e.height, unit: e.unit, bleed: e.bleed || 0, others: hit.slice(1).map((x) => x.entry.name), sure: q === paper || (!!paper && q.startsWith(paper)) || hit.length === 1 };
  }
  return null;
}

/** What the project has already settled, so that nobody decides it twice. */
export function known({ dir = '.' } = {}) {
  const root = resolve(dir), file = join(root, 'DESIGN.md'), out = { lock: null, lessons: [], brand: null };
  if (existsSync(file)) { try { out.lock = readLock(readFileSync(file, 'utf8')) || { plain: true }; } catch { out.lock = { plain: true }; } }
  try { out.lessons = lessons(trace({ dir: root })).slice(0, 3).map((l) => l.say); } catch { /* a damaged trace never stops the work */ }
  for (const b of ['brand.json', join('brand', 'brand.json')]) if (existsSync(join(root, b))) { out.brand = b; break; }
  return out;
}

/* ── What nobody told us ───────────────────────────────────────────────── */

let ours = null;
/** What people want from this trade, its usual look, where a true thing hides, and the one question. Null when nobody has written the trade down. */
export function trade(task, { dir = '.' } = {}) {
  const line = plain(task), get = (f) => { try { return JSON.parse(readFileSync(f, 'utf8')).trades || []; } catch { return []; } }; ours ||= get(fileURLToPath(new URL('../assets/trades.json', import.meta.url)));
  // The name of more words first, then their own trade ("my gym", "we are a bakery"), then the longer, then the one said first: "no stock photos" is not a stock room
  let best = null; for (const t of [...get(join(resolve(dir), '.second-nature', 'trades.json')), ...ours]) for (const w of t.words || []) {
    const x = plain(w).trim(), at = [x, `${x}s`, `${x}es`].map((f) => line.indexOf(` ${f} `)).filter((i) => i >= 0)[0]; if (at === undefined) continue;
    if (sayings(dir).some((f) => f.length > x.length && f.includes(x) && line.includes(` ${f} `) && line.indexOf(` ${f} `) <= at && line.indexOf(` ${f} `) + f.length >= at + x.length)) continue; // "old-school" is no school
    const before = line.slice(0, at + 1), own = /\b(?:my|our|we are an?|i am an?|i m an?|im an?|(?:i|we) (?:run|have|own) (?:an?|the)) (?:\S+ ){0,2}$/.test(before), barred = /\b(?:no|not|without|avoid) (?:\S+ )?$/.test(before);
    const now = { t: { ...t, called: x }, long: x.length, own: own && !barred ? 1 : 0, many: x.split(' ').length, at }, order = (a, b) => b.many - a.many || b.own - a.own || (a.many > 1 ? b.long - a.long : 0) || a.at - b.at || b.long - a.long;
    if (!barred && (!best || order(now, best) < 0)) best = now;
  }
  return best?.t || null;
}

/** The hard parts this work will need that are already worked out: named by the trade, or asked for in so many words. At most four. */
export function hardParts(task, of = null) {
  let all; try { all = snippets(); } catch { return []; } const out = new Map(), add = (id) => { const p = all.get(id); if (p && !out.has(id)) out.set(id, { id, name: p.name }); };
  try { for (const f of partsFor(task, { all }).fits) add(f.id); } catch { /* nothing fits */ }
  for (const id of of?.parts || []) add(id);
  return [...out.values()].slice(0, 4);
}

let atlas = null;
/** One need of the map (assets/map.json), read here and not through map.mjs, which asks this file where a request leads. Null in a copy without the map. */
const mapped = (id) => { try { atlas ||= JSON.parse(readFileSync(fileURLToPath(new URL('../assets/map.json', import.meta.url)), 'utf8')); return atlas.needs.find((n) => n.id === id) || null; } catch { return null; } };

/**
 * Has this already been made better, again and again, without a gain? Reads what `sn next` kept (.second-nature/next): { versions, best, idle }
 * when the last three versions or more are no better than an earlier one, else null. In a trial, blind judges chose the fifth version over the
 * third in 1 of 6 choices (benchmark/RESULTS.md): after that many rounds, a word from the person or a judge does more than another pass.
 */
export function worn(dir = '.') {
  const home = join(resolve(dir), '.second-nature', 'next'), weigh = (t) => [t.works, t.read, t.order, t.holds, t.finish + t.own], less = (a, b) => { const x = weigh(a), y = weigh(b); for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return x[i] < y[i]; return false; };
  let out = null; try { for (const f of readdirSync(home)) { let log; try { log = JSON.parse(readFileSync(join(home, f, 'log.json'), 'utf8')); } catch { continue; } const seen = (Array.isArray(log) ? log : []).filter((v) => v.tally); if (seen.length < 4) continue; let best = 0; for (let i = 1; i < seen.length; i++) if (less(seen[i].tally, seen[best].tally)) best = i; const idle = seen.length - 1 - best; if (idle >= 3 && (!out || idle > out.idle)) out = { versions: seen.at(-1).n, best: seen[best].n, idle }; } } catch { /* nothing was kept */ }
  return out;
}

/** What people usually mean by the vague words in a request ("make it pop", "more premium"): the feelings they want, at most two, in the order said. The whole reading is understand.mjs. */
export function meant(task, { dir = '.' } = {}) { return sense(task, { dir }).filter((f) => f.kind === 'feel' && f.way === 'want').slice(0, 2).map((f) => ({ ...f.word, called: f.called })); }

const SKIP = /^(node_modules|\.git|dist|build|out|coverage|vendor|\..*)$/, PAGE = /\.(html?|jsx|tsx|vue|svelte|astro)$/i;
/** The pages that are there already: { pages: [{ file, title, card }], stack }. Reads at most 40 files, three folders deep. */
export function survey(dir = '.') {
  const root = resolve(dir), pages = []; let stack = null; const at = (p) => relative(root, p).split(sep).join('/'); let looked = 0;
  const walk = (d, deep) => { let names = []; try { names = readdirSync(d).sort(); } catch { return; } for (const n of names) { if (SKIP.test(n) || looked >= 40) continue; const p = join(d, n); let s; try { s = statSync(p); } catch { continue; } if (s.isDirectory()) { if (deep < 3) walk(p, deep + 1); } else if (PAGE.test(n) && s.size < 2e6 && !/\.(test|spec|stories)\./.test(n)) { looked++; const t = readFileSync(p, 'utf8'); pages.push({ file: at(p), ...kindOf(t) }); } } };
  if (existsSync(root) && statSync(root).isDirectory()) walk(root, 0);
  try { const d = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')); const all = { ...d.dependencies, ...d.devDependencies }; stack = ['next', 'nuxt', 'astro', '@sveltejs/kit', '@angular/core', 'react-native', 'react', 'vue', 'svelte', 'solid-js'].find((x) => all[x]) || null; if (all.tailwindcss) stack = [stack, 'tailwindcss'].filter(Boolean).join(' with '); } catch { /* no package.json */ }
  pages.sort((a, b) => /(^|\/)index\./.test(b.file) - /(^|\/)index\./.test(a.file) || a.file.split('/').length - b.file.split('/').length || b.weight - a.weight); return { pages, stack };
}
function kindOf(t) {
  // a page in several chapters with one form on it is a site, not a tool
  const n = (re) => (t.match(re) || []).length, title = (/<title[^>]*>([^<]{1,80})/i.exec(t)?.[1] || /<h1[^>]*>([^<]{1,80})/i.exec(t)?.[1] || '').trim(), rows = n(/<(table|thead)\b/gi) * 4 + n(/<tr\b/gi), fields = n(/<(input|select|textarea)\b/gi), prices = n(/[$€£₹]\s?\d/g), text = t.replace(/<(script|style)[\s\S]*?<\/\1>/gi, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().length;
  const says = `${title} ${/<h1[^>]*>([\s\S]{0,120}?)<\/h1>/i.exec(t)?.[1] || ''}`.toLowerCase(), work = /\b(dashboard|admin|orders|users|settings|inventory|stock|tickets|reports|customers|console|analytics)\b/.test(says) || /\b(sidebar|dashboard|admin)\b/i.test(t.slice(0, 6000));
  const card = rows >= 4 || (work && fields + rows > 1) || work ? 'saas' : /add to (cart|basket|bag)|checkout/i.test(t) ? 'shop' : fields >= 4 && text < 3000 && n(/<h2\b/gi) < 3 ? 'saas' : 'website'; return { title, card, form: fields >= 4 && rows < 4, weight: t.length };
}

/** Work that is only looked at, as next.mjs calls it. */
const SEEN = { poster: 'poster', banner: 'banner', sign: 'banner', social: 'social', ads: 'social', deck: 'slide', packaging: 'pack', print: 'card' };
/** "Better", "nicer", "this is ugly": a wish about the look of something that is there, naming no part of it. */
const BETTER = /\b(better|nicer|prettier|improve|beautif\w+|ugly|awful|horrible|terrible|hideous|boring|bland|cheap|dated|outdated|old fashioned|moderni[sz]e|modern|professional|polish(?:ed)?|refresh|restyle|make ?over|clean(?:er)?(?: up)?|looks? (?:bad|off|wrong|amateurish))\b/;
/** Work that is a page and lives in a browser: these are tried out, not only looked at. */
const LIVE = { website: 'page', shop: 'page', app: 'app', saas: 'tool', system: 'tool', assistant: 'tool', desktop: 'tool', plugin: 'tool' };
const FRESH = /\b(new|create|build|need|want|make (?:me|us)|design (?:a|an|me|us)|start)\b/;

export function start(asked, { dir = '.', as = null, meant: byName = '' } = {}) {
  const task = mend(asked).text; // a word spelt nearly like a known one is read as that one; what was read how is told with the answer
  let r = route(task, { dir, as }); const packs = load({ dir }), line = plain(task).trim(), has = known({ dir }), there = survey(dir), better = BETTER.test(line) || / (?:fix|sort out|help with|do something about) (?:it|this|that|these)(?: up| please)? $/.test(` ${line} `);
  // "Make this look better" names no kind of work, because the work is lying there: read it off the page.
  const page = there.pages[0], renew = !!page && better && (r.lane !== 'out' || !FRESH.test(line)) && (!r.lead || !r.named || packs.get(r.lead)?.kind === 'element' || !!LIVE[r.lead]);
  if (renew && !as && (!r.lead || !r.named || packs.get(r.lead)?.kind === 'element')) r = { ...route(task, { dir, as: page.card }), because: [page.title ? `${page.file}, "${page.title}"` : page.file], named: true, unsure: false };
  const p = r.lead ? packs.get(r.lead) : null, live = p && LIVE[p.id], of = trade(renew ? `${task} ${page.title}` : task, { dir }) || (renew && p ? (ours || []).find((t) => t.id === { saas: 'work-tool', shop: 'online-shop' }[p.id]) || null : null);
  const size = live && !/\d\s*(?:x|×|by)\s*\d/.test(task) && !STORE.test(task.toLowerCase()) ? null : sizeIn(task, p?.kind === 'medium' ? r.because : []), kind = p && ASK[p.id], bare = !there.pages.length && ![there.stack].flat().filter(Boolean).length && !has.lock && !has.brand,
    lane = renew && p ? 'renew' : r.lane === 'in' && live && bare && !SMALL.test(line) ? 'out' : r.lane; // where nothing is, there is nothing to fit into
  const old = lane === 'out' && kind ? questions(kind, { redesign: /\bre ?(design|brand|do|fresh)/.test(task.toLowerCase()) }).round1.slice(0, 4).map((q) => ({ id: q.id, ask: q.ask, else: q.ifUnknown })) : [];
  const ask = lane === 'out' && p ? (of && live ? [{ id: 'trade', ask: of.ask, else: of.else }] : old.filter((q) => q.id !== 'truth').slice(0, 1)) : [];
  const read = understand(asked, { dir, meant: byName, also: [...(r.because || []), of?.called, of?.name, p?.name, p?.id].filter(Boolean) });
  Object.defineProperty(read, 'dir', { value: dir, enumerable: false });
  const tired = lane === 'renew' ? worn(dir) : null;
  // a job that keeps a record says where it stands, so that the work goes on at that step and not from the top
  let job = null; try { const e = jobEntries(dir); if (e.length) { const st = jobState(e), at = STEPS.find((x) => st[x.id].is !== 'closed'); job = at ? { step: at.name, again: st[at.id].is === 'again' } : { step: null }; } } catch { /* a record that cannot be read says nothing here */ }
  return { task: asked, ...r, lane, read, job, worn: tired, said: meant(task, { dir }), hard: live ? hardParts(task, of) : [], name: p?.name || null, for: p?.for || null, size, known: has, ask, given: lane === 'out' ? old.filter((q) => !ask.some((a) => a.ask === q.ask) && q.id !== 'truth' && !(ask[0]?.id === 'trade' && q.id === 'next')).slice(0, 3) : [], trade: of, live: live || null, there: { pages: there.pages.slice(0, 6), stack: there.stack }, pack: p, packs };
}

const show = (s) => (!s ? null : s.unit === null ? `${s.said}: say the unit` : s.said ? `${s.w} × ${s.h} ${s.unit} (${s.said})` : `${s.sure ? '' : 'probably '}${s.w} × ${s.h} ${s.unit}${s.bleed ? `, bleed ${s.bleed}` : ''} (${s.name}${s.sure || !s.others.length ? '' : `; or ${s.others.slice(0, 2).join(', ')}`})`);
const LANES = { in: 'to fit in', out: 'to stand out', renew: 'to renew' };
/** The answer as text, under about 1000 tokens. */
export function text(s) {
  const out = [], say = (title, rows) => { if (rows.length) out.push('', title, ...rows.map((r) => `  ${r}`)); };
  const understood = s.read ? tell(s.read, { ask: true, dir: s.read.dir || '.' }) : [], words = understood.length ? ['', ...understood] : [];
  if (!s.pack || (s.unsure && !s.named)) { // nobody named it: offer a choice, not a whole card that may be the wrong one
    const near = [s.lead, ...s.others].filter(Boolean).map((id) => s.packs.get(id)), rest = [...s.packs.values()].filter((p) => !near.includes(p)), names = (kind) => rest.filter((p) => p.kind === kind).map((p) => p.id).join(', '), wide = Math.max(0, ...near.map((p) => p.id.length));
    return [`These words do not name a kind of work.${s.lane === 'in' ? ' If it is a small change, read nothing: match what is there, then run sn audit and sn look on the result.' : ''}`, ...(near.length ? ['Nearest, best guess first:', ...near.map((p) => `  ${p.id.padEnd(wide)}  ${p.for}`)] : []), `${near.length ? 'Other kinds' : 'Kinds'} of work: ${names('medium')}.`, `Parts of design: ${names('element')}.`, 'You understand the request better than a word list does: choose one and run it again with --as, for example --as poster.', ...words].join('\n');
  }
  const p = s.pack, k = s.known, t = s.trade, page = s.there.pages[0]?.file || 'index.html', kind = s.live || 'poster', phone = p.id === 'app' || p.id === 'website' || p.id === 'shop', num = (l) => l.map((x, i) => `${i + 1}. ${x}`);
  out.push(`${p.name}, ${LANES[s.lane] || LANES.out}${s.size ? ` · ${show(s.size)}` : ''}${s.lane === 'renew' ? ` · ${s.there.pages.slice(0, 3).map((x) => x.file).join(', ')}${s.there.stack ? ` (${s.there.stack})` : ''}` : ''}`, p.for);
  if (s.taken) out.push(`Nobody said what it should be. Taken as ${s.taken}.`);
  if (s.unsure) out.push(`Not sure: it could also be ${s.unsure} (run again with --as ${s.unsure}).`);
  out.push(...words);
  if (s.parts.length > 1) out.push(`${s.parts.length} pieces. Make them in this order, one at a time, and run sn lock write on the first so the rest follow it: ${s.parts.join(', ')}. This is the card for ${s.lead}.`);
  say('Already decided here', [...(k.lock ? [k.lock.plain ? 'DESIGN.md: read it first; it outranks everything below.' : `DESIGN.md: ${[k.lock.concept && `"${k.lock.concept}"`, `${k.lock.colours.slice(0, 5).join(' ')}`, k.lock.faces.join(', ')].filter(Boolean).join(' · ')}`] : []), ...(k.brand ? [`${k.brand}: colours, type and mark come from it.`] : []), ...k.lessons]);
  if (s.lane === 'in') {
    say('Keep it small', ['Change what was asked for and nothing else. The tokens and components in the project outrank this card.']);
    say('Decide', num(p.decide.slice(0, 3).map((d) => `${d.ask} ${d.pick}`))); say('Do', p.do.map((d) => d.run || d.act));
  } else if (s.lane === 'renew') {
    if (s.worn) say('Made better before, without a gain', [`The last ${s.worn.idle} versions are no better, by anything that can be measured, than version ${s.worn.best}. In one small trial of this skill, blind judges chose a fifth version over a third in 1 of 6 choices: what had gone was something a visitor used.`, `So do not polish it again. Ask the person, in one sentence, what bothers them. Or let somebody who did not make it choose between this and version ${s.worn.best} (sn judge prepare; sn next ${page} --back brings it back). With neither, change nothing, and say why.`]);
    say('Ask nothing. Keep, and change', ['Keep the words, the data, the order of the work, the ids that scripts use, and the brand colour. The look may change as far as it needs.', 'What does not work yet is part of the job: mend it, or say plainly that it still does nothing.']);
    if (t) say(`What people want here (${t.name}), first thing first`, num(t.wants)); say('Decide', num(p.decide.slice(0, 3).map((d) => `${d.ask} ${d.pick}`)));
    if (s.hard?.length) say('Hard parts that are already worked out, with every state and the bad day. Take them, do not write them again', s.hard.map((x) => `sn snippet ${x.id}   ${x.name}`));
    say('Do, in this order', num([`sn next ${page} --kind ${kind}   what does not work, what cannot be read, what is seen first; and a picture of every state`, 'Write down what must be seen first, second and last: data-stop="1", "2", "3". Then change the order, the sizes and the space before any colour.', `sn next ${page} again after each change. It says the one thing to do now, and when a change made it worse.`, 'Tell them what you kept, what you changed and why, and what still does nothing.']));
  } else {
    if (t) { if (s.live) say(`What people want here (${t.name}), first thing first`, num(t.wants)); say(`What the usual one looks like${s.live ? '' : ` (${t.name})`}. Refuse most of it`, [`${t.usual.join('; ')}.`]); say('Where something true hides, that no rival could use', [`${t.true.join('; ')}.`]); } else if (s.live || SEEN[p.id]) say('Nobody has written this trade down. Do it before you draw, a line each', [s.live ? 'What five things does somebody come for, first thing first?' : 'What must somebody know after one look, and what after the second?', 'What does nearly every one of them look like? Ten things. Refuse most of them.', 'What object, habit or hour belongs to this work and to no rival?']);
    if (s.ask.length) say(s.live ? 'One question, if somebody is there. Do not wait for the answer' : 'Ask once. If nobody can answer, go on with what stands in brackets', [`${s.ask[0].ask} [${s.ask[0].else}]`]);
    say('Take the rest as given, and tell them with the result, so that one word changes it', [...s.given.map((q) => `${q.ask} [${q.else}]`), s.live ? 'Names, prices, hours, addresses that nobody gave: an example in their place at the size the answer will have, marked data-fill="street" data-example and shown as an example (a dotted line under it). Add assets/fill.js: the page then asks its owner. Never as a fact.' : 'Names, dates, prices that nobody gave: an example in their place at the size the answer will have, plainly marked as an example (data-fill, data-example and assets/fill.js where it is a page), and listed when you hand it over. Never as a fact.']);
    say('Decide, in this order', num(p.decide.map((d) => `${d.ask} ${d.pick}`))); say('Write down before drawing', ['What is seen first, second and last, and one word for how it should feel. Mark them in the file: data-stop="1", "2", "3".']);
    if (s.live && s.hard?.length) say('Hard parts that are already worked out, with every state and the bad day. Take them, do not write them again', s.hard.map((x) => `sn snippet ${x.id}   ${x.name}`));
    if (s.live) say('Do, in this order', num([`sn widen ask concept --subject "…"   five unlikely ideas from the true things above; then sn widen draw ideas.json`, `Three rough first screens with the same real words, each from another idea. sn concept board a.html b.html c.html${phone ? ' --phone' : ''} --png roughs.png, and choose by looking.`, 'Build the chosen one, with every want in its place. No photographs? Draw, or let type and colour carry it; never a grey box.', `sn next index.html --kind ${kind}   after each change. It uses the page, looks at it and says the one thing to do now, until nothing stops it.`, 'Tell them: the idea in a sentence, what you took as given, what only they can fill in.']));
    else say('Do', [...(SEEN[p.id] ? ['sn widen ask concept --subject "…"   five unlikely ideas from what is true here; then three small roughs side by side, and choose by looking'] : []), ...p.do.filter((d) => !SEEN[p.id] || !/^sn (concept deal|fix next)/.test(d.run || '')).map((d) => (SEEN[p.id] && /^sn look /.test(d.run || '') ? `sn next ${/^sn look (\S+)/.exec(d.run)[1]} --kind ${SEEN[p.id]}   after each change: the one thing to do now` : d.run || d.act))]);
  }
  say('Not finished while', p.stops.slice(0, s.live && s.lane === 'out' ? 3 : 4).map((x) => `${x.fault} [${x.seen}]`));
  const more = [...s.others, ...p.with].filter((x, i, a) => a.indexOf(x) === i && x !== p.id).slice(0, 4);
  out.push('', `Open a file only for a stated trouble: sn pack ${p.id} lists them.${more.length ? ` Other cards, when you reach them: ${more.join(', ')}.` : ''}`);
  if (s.job?.began) out.push('What was read from the request and what was taken as given is now in the record of this job, each with its reason. Add every decision of yours when you make it, with what you dropped and what shows it:', '  sn job decide directions "<what you chose>" --why "<the reason>" --not "<what you dropped>" --not "<and what else>" --proof <the sheet of roughs>     ·  people read them with sn job why');
  else if (s.job) out.push(s.job.step ? `This job keeps a record and stands at "${s.job.step}"${s.job.again ? ', to be looked at again' : ''}: sn job` : 'This job keeps a record, and every step of it is closed: sn job log');
  // the layer over the card: the laws that apply here, and everything else the library holds for this need
  let wide = null; try { wide = mapped(p.id); } catch { /* a copy without the map */ }
  if (wide) { const sure = (l) => l.filter(([, how]) => how >= 2).length, laws = s.lane === 'in' ? [] : wide.laws.slice(0, 3);
    out.push('', `More than the card names: sn map ${p.id} (${sure(wide.read)} to read, ${sure(wide.take)} to take, ${wide.ask.length} to ask).${laws.length ? ` Laws that apply: ${laws.map((l) => `${l.name} (${l.grade || '-'})`).join(' · ')}: sn map --law "<name>".` : ''}`); }
  return out.join('\n');
}

/** What this answer decided, each with its reason and what the reason rests on, for the record of the job (job.mjs): [{ key, what, why, not, said, from, given }]. */
export function reasons(s) {
  if (!s.pack || (s.unsure && !s.named)) return []; const p = s.pack, card = [`assets/packs/${p.id}.json`], out = [], others = (s.others || []).map((id) => s.packs?.get(id)?.name || id);
  out.push({ key: 'kind', what: `It is read as: ${p.name}.`, why: s.taken ? `Nobody said what it should be. Taken as ${s.taken}.` : s.because?.length ? `The request names it: ${s.because.map((w) => `"${w}"`).join(', ')}.${s.unsure ? ` Not sure: it could also be ${s.unsure}.` : ''}` : 'It was given with --as.', not: others, said: s.task, from: card });
  out.push({ key: 'lane', what: `The work is ${LANES[s.lane] || LANES.out}.`, why: s.lane === 'renew' ? `There is a page here already (${s.there.pages[0]?.file}), and the request is a wish about how it looks.` : s.lane === 'in' ? 'The request reads as a small change to what is there: match it and change nothing else.' : 'The request does not read as a small change to something that is already there.', not: Object.keys(LANES).filter((l) => l !== (s.lane || 'out')).map((l) => LANES[l]), said: s.task });
  if (s.size && s.size.w) out.push({ key: 'size', what: `Size: ${show(s.size)}.`, why: s.size.said ? `The request says "${s.size.said}".` : s.size.sure ? 'The request names this format.' : `No size was given. ${s.size.name} is the nearest format in the table for these words; it is a guess, and one word changes it.`, not: s.size.others || [], ...(s.size.said || s.size.sure ? { said: s.task } : { given: true }), from: ['assets/formats.json'] });
  for (const q of s.ask || []) out.push({ key: `ask:${q.id}`, what: `Asked once: ${q.ask}`, why: `It is the one question put for this kind of work${q.id === 'trade' ? ', from what is known about this trade' : ''}. If nobody answers, the work goes on with: ${q.else}.`, given: true });
  for (const q of s.given || []) out.push({ key: `given:${q.id}`, what: `${q.ask} Taken as: ${q.else}.`, why: 'Nobody said. This is what is taken for this kind of work when nobody says, and it is told with the result so that one word changes it.', given: true });
  return out;
}

const isMain = () => { try { return import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href; } catch { return false; } };
if (isMain()) {
  const argv = process.argv.slice(2), take = (n) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : null; }, json = argv.includes('--json');
  const words = argv.filter((a, i) => !a.startsWith('--') && !['--dir', '--as', '--meant'].includes(argv[i - 1]));
  try {
    const odd = argv.find((a) => a.startsWith('--') && !['--json', '--dir', '--as', '--meant', '--help'].includes(a)); if (odd) throw usage(`${odd} is not an option of this command.`);
    if (!words.length || argv.includes('--help')) { console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').match(/\/\*\*([\s\S]*?)\*\//)[1].replace(/^ \* ?/gm, '').trim()); process.exitCode = argv.includes('--help') ? 0 : 2; } else { const s = start(words.join(' '), { dir: take('--dir') || '.', as: take('--as'), meant: take('--meant') || '' });
      // a job that begins keeps its reasons: what was read from the request, and what was taken as given
      if (process.env.SN_RECORD !== '0' && s.lane !== 'in') { try { if (keep(take('--dir') || '.', reasons(s)) && !s.job) s.job = { step: STEPS[0].name, again: false, began: true }; } catch { /* a record that cannot be written never stops the work */ } }
      console.log(json ? JSON.stringify({ ...s, packs: undefined }, null, 2) : text(s)); }
  } catch (e) { if (e.code !== 'EUSAGE') throw e; console.error(e.message); process.exitCode = 2; }
}
