/**
 * second-nature · logo/ideas.mjs
 *
 * Starting points for a mark: what a name's own letters offer, and five briefs that differ in kind.
 *
 *   study(name)                          letters that mirror, turn, share a stroke or hold a hole; which kinds suit it
 *   fieldFor(words)                      the field that some words describe, or null
 *   deal(field, { name, subject, seed }) five starting points, the last one a stretch
 *   cross(words)                         every pair of words from the brief, to look for one shape in both
 */
import { readFileSync } from 'node:fs';

const data = JSON.parse(readFileSync(new URL('../../assets/logos.json', import.meta.url), 'utf8'));
export const KINDS = data.kinds, GROUPS = data.groups, MOVES = data.moves, FIELDS = data.fields;
const words = (s) => String(s || '').toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
const stem = (w) => w.replace(/(?:ing|ies|es|s)$/, '').slice(0, 9);

/* What single letters can do. Sans serif shapes; a face can take any of it away. */
const MIRROR = 'AHIMOTUVWXYilovwx', TURN = 'HINOSXZlosxz', HOLES = { A: 1, B: 2, D: 1, O: 1, P: 1, Q: 1, R: 1, a: 1, b: 1, d: 1, e: 1, g: 1, o: 1, p: 1, q: 1 };
const LEFT = 'BDEFHKLMNPRUbhikmnpru', RIGHT = 'HIMNUJdhilmnuqa', ROUND_L = 'CGOQScdegoqs', ROUND_R = 'DOQBPSbceops', RARE = 'JQXZKVWY';
const BECOMES = { M: 'W', W: 'M', N: 'Z', Z: 'N', b: 'q', q: 'b', d: 'p', p: 'd', n: 'u', u: 'n', m: 'w', w: 'm', h: 'y', y: 'h', C: 'U', U: 'C', E: 'M or W on its side', H: 'I on its side', T: 'a rail or a table on its side', A: 'V without its bar', V: 'A without its bar', L: 'a corner or an arrow', J: 'a hook', O: 'any round thing', K: 'an upright and an arrow', Y: 'a fork or a branch', X: 'a crossing', S: 'a road or a turn', I: 'a post' };
const LIGATURES = ['ff', 'fi', 'fl', 'tt', 'ti', 'th', 'ct', 'st', 'ch', 'ck', 'ry', 'ty', 'rt', 'ft', 'TT', 'TH', 'LL', 'LA', 'CO', 'OO', 'oo', 'll', 'TI', 'LI'];

/** What a name offers before anything is drawn. */
export function study(name) {
  const clean = String(name).trim(); if (!/\p{L}/u.test(clean)) throw new Error('Give a name with letters in it.');
  const forms = { capitals: clean.toUpperCase(), lowercase: clean.toLowerCase() }, first = clean.split(/[\s&+.-]+/).filter(Boolean), initials = first.map((w) => w[0].toUpperCase()).join(''), length = [...clean.replace(/\s/g, '')].length, out = { name: clean, length, words: first.length, initials, finds: [] }, add = (say, move, letters = '') => out.finds.push({ say, move, letters });
  for (const [form, text] of Object.entries(forms)) {
    const c = [...text.replace(/\s/g, '')], spaced = [...text.replace(/\s+/g, ' ')], breaks = new Set(); let seen = -1; for (const q of spaced) if (q === ' ') breaks.add(seen); else seen++;
    if (c.length > 1 && c.every((x) => MIRROR.includes(x)) && c.join('') === [...c].reverse().join('')) add(`The ${form} read the same in a mirror.`, 'reads-both', text); if (c.length > 1 && c.every((x) => TURN.includes(x)) && c.join('') === [...c].reverse().join('')) add(`The ${form} read the same upside down.`, 'reads-both', text);
    c.forEach((x, i) => { const y = c[i + 1]; if (!y || breaks.has(i)) return; const p = x + y;
      if (x === y) add(`Double ${x} in ${form}: link them, share a side, or make one answer the other.`, HOLES[x] ? 'joinery' : 'shared-stem', p); else if (LIGATURES.includes(p)) add(`${p} in ${form} can join into one shape.`, 'shared-stem', p);
      else if (RIGHT.includes(x) && LEFT.includes(y) && form === 'capitals') add(`${p} in ${form} can share one upright.`, 'shared-stem', p);
      if (form === 'capitals' && /^(AV|VA|AW|WA|AY|YA)$/.test(p)) add(`${p}: the two slopes are parallel, so the gap can be the same all the way down.`, 'between', p); if (ROUND_R.includes(x) && ROUND_L.includes(y) && x !== y && form === 'lowercase') add(`${p} in ${form}: two bowls side by side can overlap or kiss.`, 'woven', p); });
  }
  const seen = new Set(); [...initials].forEach((x) => { if (seen.has(x)) return; seen.add(x); if (BECOMES[x]) add(`${x} turned: ${BECOMES[x]}.`, 'turned', x); if (HOLES[x]) add(`${x} has ${HOLES[x] === 1 ? 'a hole' : 'two holes'} that could hold the subject.`, 'counter', x); });
  if (initials.length === 2 || initials.length === 3) { const [a, b] = initials; if (a === b) add(`${a} twice: one letter, used again.`, 'two-of-one', a + b); else if (BECOMES[a] === b) add(`${a} and ${b} are one shape turned: a single drawing can be both.`, 'two-of-one', a + b); else if (RIGHT.includes(a) && LEFT.includes(b)) add(`${a} and ${b} can stand on one stem.`, 'shared-stem', a + b); else add(`${a}${b}: look for the shape left between them.`, 'between', a + b); }
  out.finds = out.finds.filter((f, i, l) => l.findIndex((g) => g.letters.toLowerCase() === f.letters.toLowerCase() && g.move === f.move) === i).slice(0, 14);
  out.trouble = [...forms.capitals].slice(0, -1).map((x, i) => x + forms.capitals[i + 1]).filter((p) => /^(LA|LT|LY|LV|TA|TO|AT|PA|FA|RA|KA|RV|TY|AC|AO|WO|VO|YO|DJ)$/.test(p)); // wide gaps to close by eye
  const tall = [...forms.lowercase].filter((x) => 'bdfhklt'.includes(x)).length, deep = [...forms.lowercase].filter((x) => 'gjpqy'.includes(x)).length; out.shape = !tall && !deep ? 'no letter rises or falls in lowercase: a calm, even band' : `${tall} rise and ${deep} fall in lowercase: that is its outline`; out.rare = [...new Set([...forms.capitals].filter((x) => RARE.includes(x)))];
  out.kinds = length <= 9 && first.length === 1 ? ['wordmark', out.rare.includes(initials) ? 'letter' : 'combination'] : first.length > 2 || length > 16 ? ['monogram', 'combination'] : ['combination', 'wordmark']; if (first.length === 1 && length <= 2) out.kinds = ['wordmark', 'system'];
  return out;
}

/** The field that some words describe, or null. */
export function fieldFor(query) {
  const exact = FIELDS.find((f) => f.id === String(query || '').trim().toLowerCase()); if (exact) return exact;
  const q = words(query); let best = null, top = 0;
  for (const f of FIELDS) { const n = q.reduce((s, w) => s + (f.id === w ? 6 : 0) + (f.words.includes(w) ? 4 : f.words.some((x) => stem(x).length > 2 && stem(x) === stem(w)) ? 3 : 0), 0); if (n > top) { top = n; best = f; } }
  return best;
}
const mix = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const hash = (s) => [...String(s)].reduce((h, c) => Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0, 2166136261);
const NEAR = new Set(['tool', 'label', 'section', 'one-feature', 'notation']); // the first places anyone looks

/**
 * Five starting points. No two share a group of moves until every group has been used, no two look at the same
 * thing, and the fifth goes further than was asked. Same words and seed, same five.
 */
const ANY = ['the tool nobody outside the trade has seen', 'the mark it leaves on the hand, the bench or the paper', 'what is thrown away', 'how it is packed, tied or carried', 'what a customer brings in, and how it looks when it goes home', 'the moment just before it is finished'];
/** True things in what was said about the client: each part between commas, semicolons or full stops. */
const facts = (s) => String(s || '').split(/[,;.\n]+/).map((x) => x.trim().replace(/^and\s+/i, '')).filter((x) => words(x).length > 1);
export function deal(kind, { name = '', subject = '', seed = 1 } = {}) {
  const found = fieldFor(kind) || (kind ? null : fieldFor(subject)), true_ = facts(subject);
  if (!found && !true_.length) throw new Error(`${kind ? `No field matches "${kind}".` : 'Say what kind of organisation it is.'} Either give --subject with two or three true facts, or use one of: ${FIELDS.map((f) => f.id).join(', ')}.`);
  const field = found || { id: 'other', name: kind || 'Not in the list', words: [], usual: [], also: 'not listed here: look at five real ones and write down what they share', look: ANY, tone: 'take it from the client\'s own words', place: 'the smallest place it has to work' };
  const own = name ? study(name) : null, random = mix(hash(`${field.id}|${name}|${subject}`) ^ Math.imul(seed, 2654435761)), pull = (l) => l.splice(Math.floor(random() * l.length), 1)[0];
  const kinds = [...new Set([...(own ? own.kinds : []), 'pictorial', 'wordmark', 'abstract', 'monogram', 'letter', 'emblem'])].filter((k) => !(k === 'monogram' && own && own.initials.length < 2)), looks = [...field.look], own_ = [...true_], groups = GROUPS.map((g) => g.id).filter((g) => g !== 'rule'), used = new Set(), left = [...groups], out = [];
  for (let i = 0; i < 5; i++) {
    const stretch = i === 4, k = stretch ? 'system' : kinds[i], g = stretch ? 'rule' : null;
    let pool = MOVES.filter((m) => !used.has(m.id) && m.suits.includes(k === 'combination' ? 'pictorial' : k) && (g ? m.group === g : left.includes(m.group))); if (!pool.length) pool = MOVES.filter((m) => !used.has(m.id) && m.group !== 'rule' && m.suits.includes(k === 'combination' ? 'abstract' : k)); if (random() < 0.75) { const far = pool.filter((m) => !NEAR.has(m.id)); if (far.length) pool = far; }
    const hint = own?.finds.find((f) => pool.some((m) => m.id === f.move) && !used.has(f.move)), m = !stretch && hint && random() < 0.6 ? pool.find((x) => x.id === hint.move) : pull([...pool]); used.add(m.id); const at = left.indexOf(m.group); if (at >= 0) left.splice(at, 1); if (!left.length) left.push(...groups);
    out.push({ kind: KINDS.find((x) => x.id === k), move: m, ...(own_.length ? { look: pull(own_), own: true } : { look: pull(looks), own: false }), letters: hint && hint.move === m.id ? hint.say : null, stretch });
  }
  return { field, name, subject, seed, study: own, cards: out };
}
/** Pairs of words, the farthest apart in the list first. */
export function cross(list, name = '') { const same = words(name).join(''); const w = [...new Set(list.map((x) => x.trim()).filter(Boolean))], out = []; for (let i = 0; i < w.length; i++) for (let j = i + 1; j < w.length; j++) if (!(same.includes(w[i].toLowerCase()) && same.includes(w[j].toLowerCase()))) out.push([w[i], w[j], j - i]); return out.sort((a, b) => b[2] - a[2]).map(([a, b]) => [a, b]); }
