#!/usr/bin/env node
/**
 * second-nature · understand.mjs
 *
 * Reads a request as it was said, however vague or badly spelt, and says what was understood, each thing with the words it was read from,
 * so that one word from the person changes it. start.mjs uses it; by itself it shows the reading alone.
 *
 *   node understand.mjs "<the request, in the words it came in>" [--dir .] [--json]
 *   node understand.mjs "<the request>" --meant calm,-pop,older:3     what you, having read it, say is meant: by the table's names
 *   node understand.mjs --names                                      every name of the table, with what it means
 *
 * mend     a word spelt nearly like one the library knows is read as that word, and it says so ("resturant" as "restaurant")
 * sense    the table of vague words (assets/words.json): how it should feel, who it is for, what they point at, which colours.
 *          "not", "less" and "too" before a word turn it round; "a bit" and "much" say how strongly; a complaint ("too busy") asks for its opposite
 * limits   what must stay and what must not be there, in their own words
 * far      how far to go: a small change or a new start
 * own      the words that are theirs alone: the subject, which no table knows
 *
 * It matches words; it does not understand sentences. People seldom say "calm": they say "it gives me a headache". Words alone found
 * 6 of 41 such wishes in requests written freely (docs/VERIFIED.md). So the reading is in two steps: this finds what words can give, and
 * whoever reads the request (you) names the rest with --meant; the table then says what is known about each name.
 *
 * Exits: 0 ok, 2 not usable as asked. Exports: flat, near, vocabulary, ordinary, mend, table, sense, names, named, torn, limits, far, own, understand, offer, tell. Importing runs nothing.
 */
import { existsSync, readFileSync, readdirSync, realpathSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const asset = (f) => fileURLToPath(new URL(`../assets/${f}`, import.meta.url)), json = (f) => { try { return JSON.parse(readFileSync(f, 'utf8')); } catch { return {}; } };

/** Lower case, no accents, no marks. A comma, a full stop or a "but" ends a clause and stands as "|", so that a "not" does not reach across it. */
export const flat = (s) => ` ${String(s).toLowerCase().normalize('NFKD').replace(/\p{M}+/gu, '').replace(/[’']s\b/g, '').replace(/[,;:!?()\n]|\.(?=\s|$)|\s[-–]\s|\b(?:but|however|though|although|except|and also|plus)\b/g, ' | ').replace(/[^\p{L}\p{N}|+&]+/gu, ' ').replace(/\s+/g, ' ').trim()} `;

/** How many letters must change to make one word of the other (a swap of two neighbours counts once). More than `most` comes back as most + 1. */
export function near(a, b, most = 2) {
  if (Math.abs(a.length - b.length) > most) return most + 1; let two = null, one = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const now = [i]; let least = i;
    for (let j = 1; j <= b.length; j++) { let v = Math.min(one[j] + 1, now[j - 1] + 1, one[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (two && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, two[j - 2] + 1); now[j] = v; if (v < least) least = v; }
    if (least > most) return most + 1; two = one; one = now;
  }
  return one[b.length];
}

let real = null;
/** The ordinary words taken as correctly spelt (assets/known.txt). Without the list nothing is mended: a word is only a slip when it is no word. */
export function ordinary() { if (real) return real; try { real = new Set(readFileSync(asset('known.txt'), 'utf8').split(/\s+/).filter(Boolean)); } catch { real = new Set(); } return real; }

let lexicon = null;
/** Every word the library knows, five letters and longer: from the cards, the trades, the table of vague words and the worked-out parts. */
export function vocabulary() {
  if (lexicon) return lexicon; const out = new Set(), add = (t) => { for (const w of flat(t).split(' ')) if (w.length >= 4 && /^\p{L}+$/u.test(w)) out.add(w); };
  try { for (const f of readdirSync(asset('packs'))) { const p = json(join(asset('packs'), f)); add(`${p.name || ''} ${(p.words || []).join(' ')}`); } } catch { /* a copy without cards */ }
  for (const t of json(asset('trades.json')).trades || []) add(`${t.name} ${t.words.join(' ')}`);
  for (const w of json(asset('words.json')).words || []) add(w.words.join(' '));
  try { for (const f of readdirSync(asset('snippets'))) add(/^\s*words:(.*)$/m.exec(readFileSync(join(asset('snippets'), f), 'utf8').slice(0, 3000))?.[1] || ''); } catch { /* a copy without them */ }
  add(HUES.join(' ')); add('design redesign rebrand colour color colours colors layout homepage background picture pictures photo photos image images button buttons headline title text font fonts typeface animation simple better nicer prettier beautiful gorgeous stunning awesome amazing customers clients company business products services information section sections screen screens phone phones mobile tablet desktop computer laptop version update improve improved improvement');
  return (lexicon = out);
}
const HUES = 'red orange yellow green blue purple violet pink brown black white grey gray navy teal turquoise gold golden silver beige cream burgundy maroon olive mint lavender coral peach mustard charcoal ivory emerald indigo magenta cyan lilac salmon tan khaki crimson scarlet bronze copper rose aqua lime plum'.split(' ');

/** How a word sounds, roughly: what dictation and spelling by ear get wrong. */
const sound = (t) => t.replace(/ph/g, 'f').replace(/ck/g, 'k').replace(/c(?=[eiy])/g, 's').replace(/[cq]/g, 'k').replace(/z/g, 's').replace(/(.)\1+/g, '$1');
const VOWEL = /[aeiouy]/, ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'], beside = (a, b) => ROWS.some((r) => Math.abs(r.indexOf(a) - r.indexOf(b)) === 1 && r.includes(a) && r.includes(b));
/**
 * Is `t` a slip of the hand for `w`, and not another word? By ear the same ("proffesional"); two or three neighbouring letters in another order
 * ("modren", "morden"); one letter dropped or added ("resturant"); a vowel for a vowel, or the key beside the right one ("elegent").
 * Never two unrelated changes: "retention" is not "reception".
 */
function slip(t, w) {
  if (sound(t) === sound(w)) return true; if (t.startsWith(w) || (w.startsWith(t) && (w !== `${t}e` || t.length < 6))) return false; // another form of the word, not a slip; but a last "e" left off is one ("websit")
  if (t.length === w.length) {
    const at = [...t].map((c, i) => (c === w[i] ? -1 : i)).filter((i) => i >= 0), span = at.at(-1) - at[0] + 1;
    if ([...t].sort().join('') === [...w].sort().join('')) return span === 2 || (span === 3 && t.length >= 6);
    return at.length === 1 && t.length >= 6 && ((VOWEL.test(t[at[0]]) && VOWEL.test(w[at[0]])) || beside(t[at[0]], w[at[0]]));
  }
  return Math.min(t.length, w.length) >= 6 && near(t, w, 1) === 1;
}
/**
 * Reads words spelt nearly like a known one as that one: { text, read: [[as said, as read]] }. Only a word that is no word here, only a slip of
 * the hand, and only when one known word is nearest. Two words that dictation tore apart ("leaf let") are joined when the whole is known.
 */
export function mend(text, { words = vocabulary(), usual = ordinary() } = {}) {
  if (!usual.size) return { text: String(text), read: [] };
  const read = [], is = (t) => words.has(t) || usual.has(t), known = (t) => is(t) || ['s', 'es', 'ed', 'd', 'ing', 'ly', 'er', 'est', 'y', 'ies', 'ier', 'iest', 'ness', 'ment', 'ful', 'less', 'able', 'al'].some((e) => t.endsWith(e) && t.length - e.length >= 3 && (is(t.slice(0, -e.length)) || is(`${t.slice(0, -e.length)}e`) || is(`${t.slice(0, -e.length)}y`) || (t.at(-e.length - 1) === t.at(-e.length - 2) && is(t.slice(0, -e.length - 1)))));
  // read only as a word of the library, since only those change what is done. But any real word that is as near speaks against it: "collegue" is as near to colleague as to college, so it is left as it is
  const fits = (t, w, least) => w.length >= least && Math.abs(w.length - t.length) <= 2 && (w[0] === t[0] || (w[0] === t[1] && w[1] === t[0])) && slip(t, w);
  const nearest = (t, least = 5) => { let best = 2, hit = null, tie = false; for (const w of words) { if (!fits(t, w, least)) continue; const d = sound(t) === sound(w) ? 0 : 1; if (d < best) { best = d; hit = w; tie = false; } else if (d === best && hit && w !== hit && !w.startsWith(hit) && !hit.startsWith(w)) tie = true; } if (!hit || tie) return null; for (const w of usual) if (w !== hit && !words.has(w) && !w.startsWith(hit) && !hit.startsWith(w) && fits(t, w, least) && (sound(t) === sound(w) ? 0 : 1) <= best) return null; return hit; };
  // two words that are one, when one of them is no word alone: torn apart, and perhaps misheard as well ("resta rant")
  const joined = String(text).replace(/\b(\p{L}{3,6}) (\p{L}{3,6})\b/gu, (said, a, b) => {
    const t = `${a}${b}`.toLowerCase(), both = known(a.toLowerCase()) && known(b.toLowerCase()); if (t.length < 7 || both || /\p{Lu}/u.test(b)) return said; // two real words stay two: "take away" is not a takeaway
    const hit = words.has(t) ? t : nearest(t, 7); if (!hit || hit === a.toLowerCase() || hit === b.toLowerCase()) return said; read.push([said, hit]); return hit;
  });
  const out = joined.replace(/\p{L}{5,}/gu, (said, at, whole) => {
    const t = said.toLowerCase().normalize('NFKD').replace(/\p{M}+/gu, ''); if (known(t) || /\p{Lu}/u.test(said.slice(1)) || (/^\p{Lu}/u.test(said) && at > 0 && !/[.!?]\s*$/.test(whole.slice(0, at)))) return said; // a name is not a slip
    const hit = nearest(t) || (t.endsWith('s') && t.length >= 7 && nearest(t.slice(0, -1)) ? `${nearest(t.slice(0, -1))}s` : null); // more than one of them: "invatations"
    if (hit && (hit === `${t}s` || t === `${hit}s`)) return said; // one or many of the same word is no slip
    if (!hit) return said; read.push([said, hit]); return hit;
  });
  return { text: out, read };
}

let dict = null;
/** The table of vague words. A project's own (.second-nature/words.json) comes first, and replaces an entry of the same name. */
export function table({ dir = '.' } = {}) {
  dict ||= json(asset('words.json')).words || []; const own = json(join(resolve(dir), '.second-nature', 'words.json')).words || [];
  return [...own, ...dict.filter((w) => !own.some((o) => o.id === w.id))].map((w) => ({ kind: 'feel', against: [], ...w }));
}

const NOT = new Set('not no non never without less nothing avoid avoiding too hate hates dislike nor neither stop zero anti dont doesnt isnt wasnt arent cant wont lose drop remove fewer minus'.split(' ')), NOT2 = ['don t', 'doesn t', 'isn t', 'wasn t', 'aren t', 'can t', 'won t', 'sick of', 'tired of', 'rid of', 'instead of', 'rather than', 'away from', 'tone down', 'toned down'];
const LITTLE = new Set('bit little slightly touch somewhat subtle subtly tad kinda hint mild mildly lightly gently smidge'.split(' ')), LOT = new Set('much lot lots way far really very super ultra extremely totally completely seriously massively hugely insanely max maximum proper properly incredibly crazy mega extra highly'.split(' '));
const POINTS = /\b(like|similar|inspired|style|styled|think|vibe|vibes|feel|look|looks|reminds|level|esque|ish|quality|grade|energy|aesthetic|a la|kind of|sort of|same as|standard)\b/;
/** Words that say "this is what I want" and words that say "this is what is wrong with it": they decide a saying that can be either ("old-fashioned"). */
const WISH = new Set('want wants wanted like love prefer need needs make should must something please go going keep more be feel rather ideally hoping hope aim aiming'.split(' ')), WRONG = new Set('is are was looks look seems seem feels too so very really getting kinda such its current currently now old existing'.split(' '));
/** Pairs that pull against each other. Both can be had, but not by taking half of each. */
const AGAINST = [['bold', 'calm'], ['pop', 'calm'], ['pop', 'minimal'], ['fun', 'professional'], ['fun', 'premium'], ['retro', 'modern'], ['techy', 'natural'], ['vivid', 'muted'], ['vivid', 'minimal'], ['dark', 'light'], ['bold', 'minimal'], ['friendly', 'premium'], ['pastel', 'bold'], ['experts', 'newcomers'], ['children', 'older']];

/**
 * What the table finds in a request, in the order it was said:
 * [{ id, kind, called, way: 'want' | 'away', much: 'little' | 'lot' | null, strength: 1 | 2 | 3, word }].
 * A longer saying owns its words. Something pointed at ("apple") only counts with a word of pointing beside it: an apple may be a fruit.
 * A saying that is a complaint under one word and a wish under another is decided by the words round it.
 */
export function sense(text, { dir = '.' } = {}) {
  const line = flat(text), hits = [], said = [];
  for (const w of table({ dir })) for (const x of w.words || []) { const f = flat(x).trim(), at = f ? line.indexOf(` ${f} `) : -1; if (at >= 0) said.push({ f, x, at, word: w, complaint: (w.against || []).includes(x) }); }
  // one saying, two words of the table: which is meant?
  const round = (h) => { const from = line.slice(0, h.at + 1).split(' | ').at(-1).trim().split(' ').filter(Boolean).slice(-4), after = line.slice(h.at + h.f.length + 1).split(' | ')[0].trim().split(' ').filter(Boolean).slice(0, 2); return { from, after }; };
  for (const h of said) {
    const twin = said.find((o) => o !== h && o.f === h.f && o.at === h.at && o.complaint !== h.complaint);
    if (twin) { const { from, after } = round(h), wish = [...from].reverse().findIndex((t) => WISH.has(t)), wrong = [...from].reverse().findIndex((t) => WRONG.has(t)), wished = after.includes('please') || (wish >= 0 && (wrong < 0 || wish <= wrong)) || (wish < 0 && wrong < 0 && !from.length); if (h.complaint === wished) continue; }
    const best = hits.find((o) => o.word.id === h.word.id); if (!best) hits.push(h); else if (h.f.length > best.f.length) hits[hits.indexOf(best)] = h;
  }
  { const m = /\b(?:made|built|done|designed|set up|from|since|back in) (?:in |about |around )?((?:19|20)\d\d)\b/.exec(line), modern = table({ dir }).find((w) => w.id === 'modern'); if (m && modern && Number(m[1]) < new Date().getFullYear() - 2 && !hits.some((h) => h.word.id === 'modern')) hits.push({ f: m[0], x: m[0], at: m.index - 1, word: modern, complaint: true }); } // "made in 2009" is a complaint about its age
  for (const h of HUES) { const at = line.indexOf(` ${h} `); if (at >= 0) hits.push({ f: h, x: h, at, word: { id: h, kind: 'hue', against: [] } }); }
  const alive = hits.filter((h) => !hits.some((o) => o !== h && (o.f.length > h.f.length || (o.f.length === h.f.length && o.word.kind !== 'hue' && h.word.kind === 'hue')) && o.at <= h.at && o.at + o.f.length >= h.at + h.f.length)).sort((a, b) => a.at - b.at);
  return alive.map((h, n) => {
    // what stands before it in its clause, back to the word found before it: a "not" or a "bit" belongs to the nearest word only. "More" begins anew: less of this, more of that
    const from = n && alive[n - 1].at + alive[n - 1].f.length + 1 < h.at ? alive[n - 1].at + alive[n - 1].f.length + 1 : 0, before = line.slice(from, h.at + 1).split(' | ').at(-1).split(' more ').at(-1).trim().split(' ').filter(Boolean).slice(-5), after = line.slice(h.at + h.f.length + 1).split(' | ')[0].trim().split(' ').filter(Boolean).slice(0, 2), near5 = ` ${before.join(' ')} `;
    const part = h.word.kind === 'part'; if (h.word.kind === 'like' && !POINTS.test(h.f) && !POINTS.test(`${before.slice(-3).join(' ')} | ${after.join(' ')}`)) return null;
    const turned = before.some((t) => NOT.has(t) && !(part && (t === 'too' || t === 'less'))) || NOT2.some((n) => near5.includes(` ${n} `)), enough = after[0] === 'enough' || after[1] === 'enough';
    const all = [...before.slice(-3), ...after.slice(0, 1)], much = all.some((t) => LITTLE.has(t)) ? 'little' : all.some((t) => LOT.has(t)) ? 'lot' : null;
    // the whole entry goes with it for those who print it, but not into data: `word` is not listed
    return Object.defineProperty({ id: h.word.id, kind: h.word.kind, called: h.x, way: (h.complaint && !part) || enough || !turned ? 'want' : 'away', much, strength: much === 'little' ? 1 : much === 'lot' ? 3 : 2 }, 'word', { value: h.word, enumerable: false });
  }).filter(Boolean);
}

/** Every name of the table by its kind: { feel: [ids], reader, like, colour, part, style }. */
export function names({ dir = '.' } = {}) { const out = {}; for (const w of table({ dir })) (out[w.kind] ||= []).push(w.id); return out; }
/**
 * What somebody who read the request says is meant, by the table's names: "calm,-pop,older:3" is calm wanted, pop not wanted, older strongly.
 * Returns things as sense() does, each marked `named`. A name the table does not have is refused, with the nearest ones.
 */
export function named(list, { dir = '.' } = {}) {
  const all = table({ dir }), out = [];
  for (const raw of String(list || '').split(/[,\s]+/).filter(Boolean)) {
    const m = /^(-|not-)?([a-z0-9-]+?)(?::([123]))?$/i.exec(raw), id = m?.[2].toLowerCase(), word = all.find((w) => w.id === id);
    if (!word) { const close = all.map((w) => w.id).filter((x) => id && (x.startsWith(id.slice(0, 3)) || near(x, id, 2) <= 2)).slice(0, 4); throw Object.assign(new Error(`"${raw}" is not a name of the table.${close.length ? ` Nearest: ${close.join(', ')}.` : ''} All of them: node understand.mjs --names`), { code: 'EUSAGE' }); }
    const strength = Number(m[3]) || 2; out.push(Object.defineProperty({ id: word.id, kind: word.kind, called: word.id, way: m[1] ? 'away' : 'want', much: strength === 1 ? 'little' : strength === 3 ? 'lot' : null, strength, named: true }, 'word', { value: word, enumerable: false }));
  }
  return out;
}

/** Wishes that pull against each other: [[a, b]], each a thing that sense() found. */
export function torn(found) { const want = found.filter((f) => f.way === 'want'); return AGAINST.map(([a, b]) => [want.find((f) => f.id === a), want.find((f) => f.id === b)]).filter(([a, b]) => a && b).map((pair) => pair.sort((a, b) => want.indexOf(a) - want.indexOf(b))); }

const END = '(?=\\s+(?:but|and|or|please|though|thanks|because|if|when|so|on|in|at|for|as|to|it|is|are|that|which|we|i|alone|anywhere|anymore|at all|either)\\b|\\s*[,.;:!?()\\n]|\\s*$)', THING = "((?:[\\p{L}\\p{N}&'’-]+)(?:\\s+(?!and\\b|but\\b|or\\b|please\\b|because\\b)[\\p{L}\\p{N}&'’-]+){0,5}?)";
const NOTHING = /^(idea|ideas|clue|time|rush|hurry|problem|problems|worries|need|longer|matter|way|doubt|budget|money|experience|one|thanks|more|less|it|this|that|them|me|us|you|sure|much|many|mind|point|reason|chance|luck|joke|offence|offense|stress|pressure|limit|limits|preference|preferences|particular|real|other|good|big|small|too|so|very|enough|fuss|frills|soul|personality|room|space|life|different|wonder)\b/i;
/** What must stay and what must not be there, in their own words: { keep: [], not: [] }. Short, as said; "keep the name and the colours" is two. */
export function limits(text) {
  const t = String(text).replace(/[’]/g, "'"), tidy = (x) => x.trim().replace(/^(?:the|our|my|any|a|an|those|these|that|this|all|all the|all those|so many|too many|more|using|having|usual|another)\s+/i, '').replace(/^(?:the|our|my|usual)\s+/i, '').toLowerCase();
  const take = (verbs, drop = NOTHING) => { const out = []; for (const m of t.matchAll(new RegExp(`\\b(?:${verbs})\\s+${THING}${END}`, 'giu'))) { out.push(tidy(m[1])); const more = new RegExp(`^\\s+and\\s+(?:the|our|my|its|their)\\s+${THING}${END}`, 'iu').exec(t.slice(m.index + m[0].length)); if (more) out.push(tidy(more[1])); } return [...new Set(out.filter((x) => x && !drop.test(x)))].slice(0, 5); };
  const where = /\b(?:don'?t|do not|never) (?:change|move|touch) (where (?:things|everything|it all) (?:are|is|go|goes|sits?))/i.exec(t);
  // "the orange stays", "the logo is fine": said after the thing, not before it
  const stays = [...t.matchAll(/\b(?:the|our|my)\s+((?:[\p{L}\p{N}&'-]+)(?:\s+[\p{L}\p{N}&'-]+){0,2}?)\s+(?:stays?|remains?|(?:must|should|has to|have to|needs? to|can) stay|is staying|(?:is|are) (?:fine|good|perfect|great|ok|okay)(?! but)|(?:is|are) not to be (?:changed|touched))\b/giu)].map((m) => m[1].toLowerCase()).filter((x) => !/^(rest|it|this|that|site|website|app|page|design|whole thing|thing)$/.test(x));
  return {
    not: take("no|without(?! (?:changing|touching|losing|moving))|avoid(?:ing)?|don'?t (?:use|want|like|add|include|need|do|put)|do not (?:use|want|add|include|need|put)|doesn'?t need|never use|nothing (?:with|like)|not the usual|not another|anything but|none of (?:that|those|the)|no more|hates?|sick of|tired of|get rid of|remove|ditch|lose|drop|stay away from|not a fan of|can'?t stand|skip|leave out|minus"),
    keep: take("keep(?:ing)?|don'?t (?:change|touch|move|remove|lose|mess with|redo|alter)|do not (?:change|touch|remove|move|alter)|must (?:have|keep|include|stay|use)|has to (?:have|stay|keep|use)|have to (?:keep|use|have)|needs? to (?:have|keep|stay|use|include)|stick (?:to|with)|preserve|still (?:have|use|need)|make sure (?:it has|there is|we keep|to keep|to use)|stay(?:s|ing)? with|use our|using our|with our|without (?:changing|touching|losing)|leave(?! out)(?: alone)?|hold on to", /^(it|this|that|them|things?|in mind|going|up|simple|clean|short|minimal|light|real|quiet|calm|fun|professional|modern|fresh|friendly|consistent|me|us|an eye|track|out|where|how|what)\b/i).concat(where ? [where[1].toLowerCase()] : [], stays).filter((x, i, all) => all.indexOf(x) === i).slice(0, 5),
  };
}

const SMALL = /\b(just (?:a|some|the|make|tidy|fix|tweak|clean|freshen|polish|change|move|needs?)\b(?! (?:new|whole|complete))|only (?:a|the|small|change)|quick (?:fix|change|tweak|job|one|update|tidy)|small(?:er)? (?:change|changes|tweak|tweaks|fix|update|refresh|touch|thing|adjustment)s?|(?:tiny|minor) (?:change|tweak|fix|update|thing|adjustment|bit)s?|tweaks?|(?:a|bit of|quick) polish|polish (?:it|up|the)|touch[- ]?up|tidy(?: it)? up|only a bit|just a (?:little|bit|touch|tad)|slightly|nothing (?:big|major|drastic|crazy|fancy)|don'?t (?:change|touch) (?:much|too much|everything|a lot|anything else)|don'?t change .{0,30}too much|leave everything else|everything else (?:stays|the same|as it is|is fine)|rest (?:is fine|stays|can stay)|not (?:a )?(?:big|complete|full|total|whole) (?:change|redesign|overhaul)|light (?:touch|refresh)|spruce|freshen|face ?lift)\b/i,
  LARGE = /\b(complete(?:ly)? (?:new|redo|redesign|rebuild|rethink|change|overhaul|different)|total(?:ly)? (?:new|redo|redesign|rebuild|rethink|change|overhaul|different)|full (?:redesign|rebuild|rework|rebrand)|whole new|brand[- ]new|from scratch|from the ground up|start(?:ing)? (?:over|again|afresh|fresh|from)|re-?design(?:ed|ing)?|re-?brand(?:ing)?|re-?do(?:ne|ing)?|re-?build|re-?think|overhaul|revamp|make-?over|new look|new (?:website|site|app|logo|brand|identity|design|name)|scrap (?:it|the)|tear (?:it|the) down|bin (?:it|the)|transform|reinvent|drastic|big change|major (?:change|update|redesign)|everything (?:new|must change|has to change|needs to change))\b/i;
/** How far to go: { how: 'small' | 'large' | null, said }. When both are said, the words about not changing much win: they are the limit. */
export function far(text) { const s = SMALL.exec(text), l = LARGE.exec(text); return s ? { how: 'small', said: s[0].toLowerCase() } : l ? { how: 'large', said: l[0].toLowerCase() } : { how: null, said: '' }; }

const HOLLOW = new Set(`a an the and or of for to in on at by with from as is are was were be been it its this that these those i we you he she they me us my our your his her their mine ours can could would should will shall may might must do does did have has had get got make makes made making want wants wanted need needs needed like likes look looks looking looked something anything thing things stuff kind sort bit lot way please thanks thank hi hello hey so very really just also too not no yes ok okay well maybe some any all more most much many few less than then there here when where what which who how why if because about into out up down over under again new old good nice better best great little big small one two three first use using used help try trying am im ive id dont doesnt isnt cant wont let lets know think feel feels thought sure going go goes put give gives take it's i'm don t s m ve ll d re website site page web app design designed designs bigger smaller larger nicer prettier look looks looking online`.split(/\s+/));
/** The words that are theirs alone, as phrases, in the order said: what no table knows and what the piece is really about. */
export function own(text, taken = []) {
  let line = flat(text); for (const t of [...taken].map((x) => flat(x).trim()).filter(Boolean).sort((a, b) => b.length - a.length)) line = line.split(` ${t} `).join(' | ');
  const out = []; let now = [];
  for (const w of [...line.trim().split(' '), '|']) { if (w === '|' || HOLLOW.has(w) || NOT.has(w) || LITTLE.has(w) || LOT.has(w) || w.length < 2) { if (now.length) out.push(now.join(' ')); now = []; } else now.push(w); }
  return [...new Set(out)].filter((p) => p.length > 2).slice(0, 8);
}

const NAME = "([A-Z][\\p{L}\\p{N}.&+]{2,}(?:\\s+[A-Z][\\p{L}\\p{N}.&+]+){0,2})", NOBODY = /^(The|This|That|These|Those|Our|Your|Their|What|When|Something|Someone|Maybe|Just|Please|Thanks|And|But|Also|It|We|You|They|My|How|One)$/;
const VERBS = /\b(?:is|are|was|were|be|do|does|did|have|has|had|can|could|will|would|should|made|make|makes|work|works|live|lives|care|cares|know|knows|go|goes|come|comes|use|uses|used|want|wants|need|needs|see|sees|get|gets|it|this|that|them|you|we|they|he|she|me|us|to)\b/i;
/**
 * What they point at that the table does not know: a name ("like Monzo", "Figma-style") or a thing ("like old beer mats").
 * A name needs its capital letter; a thing needs "like" and no verb, so that "like it used to be" is not one.
 */
function pointed(text, known, taken = []) {
  const out = [], have = (n) => known.some((k) => flat(k).includes(flat(n))) || taken.some((k) => flat(n).includes(flat(k)) || flat(k).includes(flat(n))) || out.some((o) => o.toLowerCase() === n.toLowerCase());
  for (const re of [new RegExp(`\\b(?:like|similar to|inspired by|à la|a la|think|reminds? (?:me )?of|same as|on par with|as \\w+ as)\\s+(?:the\\s+|how\\s+)?${NAME}`, 'gu'), new RegExp(`\\b${NAME}(?:[- ](?:like|style|styled|level|esque|ish|inspired|vibes?|feel|look|quality|energy))\\b`, 'gu')]) for (const m of String(text).matchAll(re)) { const n = m[1].replace(/'s$/, ''); if (!NOBODY.test(n.split(' ')[0]) && !have(n)) out.push(n); }
  for (const m of String(text).matchAll(/(?<!\b(?:would|i|we|they|you|don't|dont|not|really|also|people|who|customers|if you|do|did)\s)\b(?:like|similar to|inspired by|reminds? (?:me )?of)\s+(?:an?\s+|the\s+|those\s+|these\s+|one of those\s+|some\s+)?((?:old|vintage|classic|traditional|antique)\s+[\p{Ll}][\p{L}'-]+(?:\s+[\p{Ll}][\p{L}'-]+){0,2}|[\p{Ll}][\p{L}'-]+\s+(?:posters?|signs?|labels?|tins?|tickets?|magazines?|newspapers?|books?|shops?|menus?|maps?|stamps?|packets?|records?|sleeves?|covers?|adverts?|ads|films?|games?|cards?|notes|manuals?|catalogues?|mats))(?=\s*[,.;:!?()\n]|\s+(?:but|and|or|with|so|because|please)\b|\s*$)/giu)) { const n = m[1].trim(); if (!VERBS.test(n) && !have(n)) out.push(n); }
  return out.slice(0, 3);
}

/**
 * Everything read from one request: { text (as mended), read, feel, away, readers, like, styles, parts, points, colour, keep, not, far, torn, own }.
 * `also` are words already understood elsewhere (the kind of work, the trade), so that they are not counted as the person's own.
 * `meant` is what a reader of the request says is meant, by the table's names (see named()): it is added to what the words gave, and wins over them.
 */
export function understand(text, { dir = '.', also = [], meant = '' } = {}) {
  const said = named(meant, { dir }), fixed = mend(text), found = [...sense(fixed.text, { dir }).filter((f) => !said.some((n) => n.id === f.id)), ...said], lim = limits(fixed.text), of = (kind, way = 'want') => found.filter((f) => f.kind === kind && f.way === way), like = of('like');
  const colour = [...of('colour'), ...of('hue')], away = found.filter((f) => f.way === 'away' && f.kind !== 'like' && f.kind !== 'part'), how = far(fixed.text);
  // a limit said in the table's own words is already understood: "no animations" is not said twice
  const not = lim.not.filter((n) => !away.some((a) => !a.named && (flat(n).includes(flat(a.called)) || flat(a.called).includes(flat(n)))));
  // what is theirs alone: not the words of a table, of a limit or of the kind of work
  const taken = [...also, ...found.filter((f) => !f.named).map((f) => f.called), ...lim.keep, ...lim.not, how.said, ...'keep keeping must have without avoid make sure stick redesign rebrand leave everything else'.split(' ')], points = pointed(fixed.text, like.flatMap((l) => l.word.words), found.filter((f) => !f.named).map((f) => f.called));
  return { text: fixed.text, read: fixed.read, feel: of('feel'), away, readers: of('reader'), like, styles: of('style'), parts: of('part'), points, colour, keep: lim.keep, not, far: how, torn: torn(found), own: own(fixed.text, [...taken, ...points]), named: said.length > 0 };
}

const HOW = { 1: 'only a little: the first change alone, and gently', 2: null, 3: 'strongly: all of these, and let it lead the whole' };
const strength = (f) => (f.strength === 3 ? ' (strongly)' : f.strength === 1 ? ' (only a little)' : '');
/** The names of the table in a few lines, for a reader who understood more than the words gave. */
export function offer({ dir = '.' } = {}) {
  const n = names({ dir }), label = { feel: 'feel', reader: 'for', like: 'like', colour: 'colour', part: 'part', style: 'look' };
  return ['Is more meant than these words say? You read people better than a table of words does. Name what is meant and get what is known about it:', '  sn start "<the request>" --meant calm,older,writing     (-name: not wanted · name:3 strongly · name:1 only a little)', ...Object.entries(label).filter(([k]) => n[k]).map(([k, l]) => `  ${`${l}:`.padEnd(8)}${n[k].join(' ')}`)];
}
/**
 * The reading as lines for a person: first what has no more to say, then up to four words with what they usually mean, in the order said
 * (what the reader named comes first, and up to six are shown then). `ask`: also offer the table's names, when nothing was named yet.
 */
export function tell(r, { ask = false, dir = '.' } = {}) {
  const out = [], q = (l) => l.map((x) => `"${x}"`).join(', '), every = [...r.feel, ...r.readers, ...r.like, ...(r.styles || []), ...(r.parts || []), ...r.colour.filter((c) => c.kind === 'colour')], full = [...every.filter((f) => f.named), ...every.filter((f) => !f.named)], most = r.named ? 6 : 4, shown = full.slice(0, most), rest = full.slice(most);
  if (r.read.length) out.push(`Read ${r.read.map(([a, b]) => `"${a}" as "${b}"`).join(', ')}.`);
  if (r.far.how) out.push(`How far: ${r.far.how === 'small' ? 'a small change. Touch what was named, keep the rest' : 'a new start. What is there may go'} (said: "${r.far.said}").`);
  if (r.keep.length) out.push(`Keep, in their words: ${q(r.keep)}.`); if (r.not.length) out.push(`Not wanted, in their words: ${q(r.not)}.`);
  for (const a of r.away) out.push(a.kind === 'hue' ? `Not wanted: the colour ${a.called}.` : a.kind === 'reader' ? `Not for: "${a.called}".` : `Not wanted: "${a.called}"${strength(a)}. That is: ${a.word.means}. Hold back what makes it so: ${a.word.try.slice(0, 2).join('; ')}.`);
  const hues = r.colour.filter((c) => c.kind === 'hue'); if (hues.length) out.push(`Colour named: ${hues.map((h) => h.called).join(', ')}. Build on it: sn palette "${hues[0].called}", then measure every pair.`);
  if (r.points.length) out.push(`They point at ${q(r.points)}, which is not written down here. Look at the thing itself and take what it does, not its look; if you cannot, ask what they like about it.`);
  for (const [a, b] of r.torn || []) out.push(`"${a.called}" and "${b.called}" pull against each other. Do not take half of each: let ${a.strength === b.strength ? 'the one said first' : 'the stronger'}, "${(b.strength > a.strength ? b : a).called}", lead the whole, and give "${(b.strength > a.strength ? a : b).called}" one place of its own.`);
  if (rest.length) out.push(`Also said, and to be honoured: ${q(rest.map((x) => x.called))}.`);
  if (r.own.length && (out.length || shown.length)) out.push(`Theirs alone, where the idea should come from: ${r.own.join(' · ')}.`); // alone it says nothing that the request did not
  const head = out.length || shown.length ? ['Understood, each from their own words. One word from them changes it', ...out.map((l) => `  ${l}`)] : [];
  for (const w of shown) head.push('', w.named ? `${w.id}${strength(w)}, as you read it, ${w.kind === 'part' ? `is ${w.word.means}` : `means: ${w.word.means}`}` : w.kind === 'part' ? `"${w.called}" is ${w.word.means}` : `"${w.called}"${strength(w)} usually means: ${w.word.means}`, ...(HOW[w.strength] && w.kind !== 'part' ? [`  How much: ${HOW[w.strength]}.`] : []), `  Try first: ${(w.strength === 1 && w.kind !== 'part' ? w.word.try.slice(0, 1) : w.word.try).join('; ')}.`, `  It is not: ${w.word.not.join('; ')}.`, `  It worked when: ${w.word.check}.`);
  // the names are offered when words are left over that could mean more than they say. "An online shop" leaves none
  return ask && !r.named && (head.length || r.own.length) ? [...head, ...(head.length ? [''] : []), ...offer({ dir })] : head;
}

const isMain = () => { try { return import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href; } catch { return false; } };
if (isMain()) {
  const argv = process.argv.slice(2), value = (n) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : null; }, dir = value('--dir') || '.', asJson = argv.includes('--json'), words = argv.filter((a, i) => !a.startsWith('--') && !['--dir', '--meant'].includes(argv[i - 1]));
  const odd = argv.find((a) => a.startsWith('--') && !['--json', '--dir', '--help', '--meant', '--names'].includes(a));
  try {
    if (odd) throw Object.assign(new Error(`${odd} is not an option of this command.`), { code: 'EUSAGE' });
    if (argv.includes('--names')) { const all = table({ dir }); console.log(asJson ? JSON.stringify(all.map((w) => ({ id: w.id, kind: w.kind, means: w.means })), null, 2) : Object.entries(names({ dir })).map(([k, ids]) => `${k}\n${ids.map((id) => `  ${id.padEnd(15)} ${all.find((w) => w.id === id).means}`).join('\n')}`).join('\n\n')); }
    else if (!words.length || argv.includes('--help')) { console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').match(/\/\*\*([\s\S]*?)\*\//)[1].replace(/^ \* ?/gm, '').trim()); process.exitCode = argv.includes('--help') ? 0 : 2; }
    else if (!existsSync(resolve(dir))) throw Object.assign(new Error(`No such folder: ${dir}`), { code: 'EUSAGE' });
    else { const r = understand(words.join(' '), { dir, meant: value('--meant') || '' }); console.log(asJson ? JSON.stringify(r, null, 2) : tell(r, { ask: true, dir }).join('\n')); }
  } catch (e) { if (e.code !== 'EUSAGE') throw e; console.error(e.message); process.exitCode = 2; }
}
