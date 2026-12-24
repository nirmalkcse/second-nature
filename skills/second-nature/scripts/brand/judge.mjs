/**
 * second-nature · brand/judge.mjs
 *
 * What a colour, a typeface, a mark or a sentence found in the wild means to one brand. No browser, no files: facts in,
 * findings out, so that every rule can be tried on planted faults (tests/brand.test.mjs).
 *
 *   court(brand, { masters, now })        everything the rules need, worked out once
 *   colourOf(hex, court, { mixed })       { status: 'on' | 'old' | 'near' | 'mix' | 'other', name, right, distance }
 *   judgePage(facts, court, { image })    { findings, colours, faces, marks, names, left } for one page
 *   judgeWords(texts, court)              old names, banned words, words the brand replaces
 *   judgeCode(text, kind, court)          colours, faces and names written in a file of code
 *   judgePicture(image, court)            the mark in a picture, and its flat areas of colour
 *
 * 'fail' is kept for what is measured and certain. Whatever a sensible person could argue with is 'look'.
 */
import { contrast, difference } from '../../assets/color.js';
import { colorsIn, readColor } from '../improve/values.mjs';
import { crop, resize } from '../eye/raster.mjs';
import { boxOf } from '../logo/draw.mjs';
import { ended, live } from './file.mjs';
import { dateSay } from './guide.mjs';
import { fromImage, fromSVG, identify } from './marks.mjs';

export const LIMITS = Object.freeze({ same: 0.5, old: 2, near: 5, picture: 2, loose: 3, area: 0.005, outside: 0.01, sure: 0.8, maybe: 0.7, stretch: 0.01, least: 20 });
const r1 = (v) => Math.round(v * 10) / 10, plural = (n, one, many = `${one}s`) => `${n.toLocaleString('en-GB')} ${n === 1 ? one : many}`, human = (s) => String(s).replace(/[_-]+/g, ' '), list = (a, most = 4) => (a.length > most ? `${a.slice(0, most).join(', ')} and ${a.length - most} more` : a.join(', '));
/** once, twice, 3 times */
const often = (n) => (n === 1 ? 'once' : n === 2 ? 'twice' : `${n.toLocaleString('en-GB')} times`);
const words = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+'), bounded = (s, flags = 'giu') => new RegExp(`(?<![\\p{L}\\p{N}])${words(s)}(?![\\p{L}\\p{N}])`, flags);
/** Slots in which a mark may be crowded: something else draws the space there. */
const CROWDED = new Set(['app_icon', 'avatar', 'favicon', 'profile_mark', 'social_profile_mark']);

export function court(brand, { masters = [], now } = {}) {
  const named = Object.entries(brand.colors).map(([name, c]) => ({ name, hex: c.hex })), derived = Object.values(brand.themes).flatMap((t) => Object.entries(t.roles).filter(([, x]) => !x.name).map(([k, x]) => ({ name: `${human(t.name)} ${human(k)}`, hex: x.hex, derived: true }))), colours = [...named, ...derived.filter((d, i) => derived.findIndex((x) => x.hex === d.hex) === i)], re = brand.rebrand || {}, old = (re.from?.colors || []).map((h) => h.toLowerCase()).filter((h) => !named.some((c) => difference(c.hex, h) < LIMITS.same));
  const kept = (re.old_kept_in_use || []).flatMap((s) => (re.from?.names || []).flatMap((n) => [...s.matchAll(new RegExp(`${words(n.split(' ')[0])}(?:\\s+\\p{Lu}[\\p{L}]+)+`, 'gu'))].map((m) => m[0]))).filter((s) => !(re.from?.names || []).includes(s));
  const names = brand.names.flatMap((n) => Object.values(n)), stand = brand.type.fonts.flatMap((f) => Object.entries(f.instead || {}).flatMap(([k, v]) => [v].flat().map((x) => ({ family: x, for: f.family, where: k }))));
  return { brand, now, masters, colours, old, over: !!re.old_ends && now > re.old_ends, ends: re.old_ends || null, names, oldNames: [...(re.from?.names || [])].sort((a, b) => b.length - a.length), kept, formerly: re.formerly || null, oldFonts: re.from?.fonts || [], fonts: brand.type.fonts.map((f) => f.family), stand, exceptions: brand.exceptions || [], voice: brand.voice || {} };
}
const lower = (s) => s.toLowerCase(), listed = (all, f) => all.find((x) => lower(x) === lower(f));

/* ── Colour ── */

/** Is it a straight mix of two colours the brand has, or of one and black or white? Pictures and mixed values only: in code this lets 14 of 58 framework greys through. */
export function mixOf(hex, hexes, limit = LIMITS.picture) {
  const v = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), c = v(hex), all = [...new Set([...hexes, '#000000', '#ffffff'])].map(v), to = (a) => `#${a.map((x) => Math.round(x).toString(16).padStart(2, '0')).join('')}`;
  for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) { const d = all[j].map((x, k) => x - all[i][k]), len = d.reduce((s, x) => s + x * x, 0); if (!len) continue; const t = Math.max(0, Math.min(1, c.reduce((s, x, k) => s + (x - all[i][k]) * d[k], 0) / len)), p = all[i].map((x, k) => x + d[k] * t); if (Math.hypot(...p.map((x, k) => x - c[k])) < 14 && difference(to(p), hex) < limit) return [to(all[i]), to(all[j])]; } return null;
}
export function colourOf(hex, c, { mixed = false, limit = LIMITS.same } = {}) {
  const near = (all) => all.reduce((best, x) => { const d = difference(hex, x.hex); return !best || d < best.distance ? { ...x, distance: d } : best; }, null), mine = near(c.colours), gone = near(c.old.map((h) => ({ hex: h }))), out = (status, x) => ({ status, name: x?.name || null, right: x?.hex || null, distance: x ? r1(x.distance) : null });
  if (mine && mine.distance <= limit) return out('on', mine); if (gone && gone.distance < LIMITS.old && gone.distance < (mine?.distance ?? 99)) return out('old', gone); if (mixed && mixOf(hex, c.colours.map((x) => x.hex))) return out('mix', mine); // Near a colour this tool worked out is no miss: the file never named it
  const given = near(c.colours.filter((x) => !x.derived)); if (given && given.distance <= LIMITS.near) return out('near', given); return out('other', given);
}
const BLACKWHITE = new Set(['#000000', '#ffffff']);

/* ── Findings ── */

const NOUN = { words: ['word colour', 'words'], ground: ['ground', 'grounds'], line: ['line', 'lines'], gradient: ['gradient', 'gradients'], drawing: ['drawing', 'drawings'] };
const useSay = (uses) => { const k = [...new Set(uses)].map((u) => (NOUN[u] ? NOUN[u][1] : u === 'value' ? 'a value in code' : u)); return k.length > 1 ? `${k.slice(0, -1).join(', ')} and ${k.at(-1)}` : k[0]; };
/** Findings about colours that share a hex are one finding: a person changes a colour, not an element. */
function judgeColours(items, c, add) {
  const by = new Map(); for (const i of items) { const o = by.get(i.hex) || { hex: i.hex, n: 0, uses: [], where: [], made: true, lines: [] }; o.n += i.n; o.uses.push(i.use); o.made &&= !!i.made; o.state = (o.state ?? true) && !!i.state; o.where.push(...(i.where || [])); if (i.line) o.lines.push(i.line); by.set(i.hex, o); }
  const all = [...by.values()].map((o) => ({ ...o, ...colourOf(o.hex, c, { mixed: o.made }) })).sort((a, b) => b.n - a.n), others = [];
  for (const o of all) {
    const seen = { box: o.where.find((w) => w.box)?.box || null, path: o.where[0]?.path || null, lines: o.lines.slice(0, 5), hex: o.hex, right: o.right };
    if (o.status === 'old') add(c.over ? 'fail' : 'look', 'colour-old', `${o.hex} is ${o.distance ? 'a near copy of ' : ''}the old brand’s ${o.distance ? o.right : 'colour'}. It is used ${often(o.n)}, for ${useSay(o.uses)}.`, c.over ? `The old brand ended on ${dateSay(c.ends)}.` : c.ends ? `Allowed until ${dateSay(c.ends)}.` : 'No end date is set for it.', seen);
    else if (o.status === 'near') {
      // Under 2 apart nobody can see the difference, so nobody meant it. From 2 to 5 it may be a colour of its own. A panel, a hairline or a pressed button may be one step off on purpose: that shows when the right colour does the same job beside it
      const flat = (u) => ['ground', 'line', 'value'].includes(u), beside = all.some((x) => x.status === 'on' && x.right === o.right && x.uses.some(flat)), step = o.state || o.distance >= LIMITS.old || (beside && o.uses.every(flat));
      const soft = step || BLACKWHITE.has(o.hex) || BLACKWHITE.has(o.right) || o.uses.every((u) => u === 'gradient'); add(soft ? 'look' : 'fail', 'colour-near', `${o.hex} is nearly ${human(o.name)}, and is not it (${o.distance} away). It is used ${often(o.n)}, for ${useSay(o.uses)}.`, step ? `Use ${o.right}, or write this one down as a step on purpose.` : `Use ${o.right}.`, seen); }
    else if (o.status === 'other') others.push(o);
  }
  if (others.length) add('look', 'colour-other', `${plural(others.length, 'colour')} here ${others.length === 1 ? 'is' : 'are'} not in the brand file: ${list(others.map((o) => o.hex), 6)}.`, `Bring ${others.length === 1 ? 'it' : 'them'} back to a brand colour, or write ${others.length === 1 ? 'it' : 'them'} down.`, { colours: others.map((o) => o.hex), box: others[0].where.find((w) => w.box)?.box || null, path: others[0].where[0]?.path || null, lines: others[0].lines.slice(0, 3), hex: others[0].hex });
  return all.map(({ where, lines, made, state, ...o }) => ({ ...o, uses: [...new Set(o.uses)] }));
}

const SAME_AS = [[/^(system-ui|-apple-system|blinkmacsystemfont|ui-sans-serif)$/i, 'the system’s own']];
function judgeType(type, c, add) {
  const total = type.reduce((a, t) => a + t.chars, 0) || 1, out = [], groups = new Map(); for (const t of type) { const k = `${t.asked}|${t.drawn}|${t.script}|${t.unsure}`, o = groups.get(k); if (o) { o.chars += t.chars; o.where.push(...t.where); } else groups.set(k, { ...t, where: [...t.where] }); }
  for (const t of groups.values()) {
    const share = t.chars / total, mine = listed(c.fonts, t.asked), drawnMine = t.drawn && listed(c.fonts, t.drawn), stand = t.drawn && c.stand.find((s) => lower(s.family) === lower(t.drawn)), old = listed(c.oldFonts, t.drawn || t.asked), seen = { box: t.where[0]?.box || null, path: t.where[0]?.path || null, face: t.drawn }, pct = share < 0.01 ? 'under 1%' : `${Math.round(share * 100)}%`, own = SAME_AS.find(([r]) => r.test(t.drawn || ''))?.[1] || t.drawn;
    const status = t.unsure ? 'not read' : old && !drawnMine ? 'old' : drawnMine ? 'on' : stand ? 'stand-in' : 'other'; out.push({ asked: t.asked, drawn: t.drawn, script: t.script, chars: t.chars, share: Math.round(share * 1000) / 1000, status });
    if (status === 'not read') add('not read', 'face', `It could not be measured which typeface draws the ${t.script} letters (${pct} of the text).`, 'Look at them.', seen);
    else if (status === 'old') add(c.over ? 'fail' : 'look', 'face-old', `${pct} of the letters are drawn in the old brand’s typeface, ${t.drawn}.`, `Use ${c.brand.type.roles.text}.`, seen);
    else if (status === 'stand-in') add('look', 'face-stand-in', `${mine ? `${mine} was asked for and is not there: ` : ''}${pct} of the letters are drawn in ${own}, a stand-in.`, mine ? `Load ${mine}, or accept the stand-in.` : `${stand.for} is the brand’s own.`, seen);
    else if (status === 'other' && mine) add('fail', 'face-missing', `${mine} was asked for and was not drawn. ${pct} of the letters came out in ${own}, which the brand file does not name.`, `Check that the font file loads, and put a named stand-in after it.`, seen);
    else if (status === 'other' && share > LIMITS.outside) add('look', 'face-other', `${pct} of the letters are drawn in ${own}, which is not in the brand file.`, `Use ${c.brand.type.roles.text}.`, seen);
  }
  return out.sort((a, b) => b.chars - a.chars);
}

/* ── Words ── */

/** Text without what belongs to somebody else: quotations, code, addresses. The length stays, so that places still fit. */
const ownWords = (t) => t.replace(/\u2039[^\u203a]*\u203a|“[^”]*”|"[^"]{2,}"|‘[^’]{12,}’|\b[\w.+-]+@[\w.-]+\b|\bhttps?:\/\/\S+|\b(?:www\.)?[\w-]+(?:\.[\w-]+)*\.(?:com|org|net|example|co\.uk|io|eu)\b\S*/giu, (m) => ' '.repeat(m.length));
export function judgeWords(texts, c, add = () => {}) {
  const found = new Map(), note = (kind, term, t, m, more = {}) => { const k = `${kind}|${lower(term)}`, o = found.get(k) || { kind, term, n: 0, where: [], ...more }; o.n++; if (o.where.length < 6) o.where.push({ path: t.path || null, line: t.line || null, box: t.box || null, text: around(t.text, m.index, m[0].length) }); found.set(k, o); };
  let formerly = 0;
  for (const t of texts) {
    if (t.partner || t.code || (t.brand && t.brand !== c.brand.id && t.brand !== c.brand.id.replace(/_/g, '-'))) continue; const quiet = t.quote ? ' '.repeat(t.text.length) : ownWords(t.text), taken = [];
    for (const n of c.oldNames) for (const m of quiet.matchAll(bounded(n))) {
      if (taken.some(([a, z]) => m.index >= a && m.index < z)) continue; taken.push([m.index, m.index + m[0].length]); const before = quiet.slice(Math.max(0, m.index - 48), m.index), after = quiet.slice(m.index + m[0].length, m.index + m[0].length + 24);
      if (/(formerly|previously|was called|used to be|was once|then called|known as|until (\d{4}|last)|before that|the old name)[^.!?]*$/iu.test(before) || (c.formerly && t.text.slice(Math.max(0, m.index - c.formerly.length), m.index + c.formerly.length).toLowerCase().includes(lower(c.formerly)))) { formerly++; continue; }
      if (c.kept.some((k) => t.text.slice(m.index, m.index + k.length + 1).toLowerCase().startsWith(lower(k)))) continue; note(/^\s+\p{Lu}\p{Ll}+/u.test(after) && !/[.!?]\s*$/.test(m[0]) ? 'name-longer' : 'name-old', n, t, m);
    }
    for (const w of c.voice.prohibited_terms || []) for (const m of quiet.matchAll(bounded(w))) note('word-banned', w, t, m);
    if (!t.alt) for (const p of c.voice.terms || []) for (const w of p.not || []) for (const m of quiet.matchAll(bounded(w))) note('word-swap', w, t, m, { use: p.use });
    for (const n of c.voice.spell || []) for (const m of quiet.matchAll(bounded(n))) if (m[0] !== n) note('name-spelling', m[0], t, m, { use: n });
  }
  for (const o of found.values()) {
    const seen = { ...o.where[0], text: o.where[0].text, more: o.where.slice(1), term: o.term };
    if (o.kind === 'name-old') add(c.over ? 'fail' : 'look', 'name-old', `The old name, “${o.term}”, is here ${often(o.n)}.`, c.over ? `It ended on ${dateSay(c.ends)}. The name is ${c.names[0]}.` : c.ends ? `Allowed until ${dateSay(c.ends)}. The name is ${c.names[0]}.` : `The name is ${c.names[0]}.`, seen);
    else if (o.kind === 'name-longer') add('look', 'name-longer', `“${o.term}” is here inside a longer name, ${often(o.n)}. It may be somebody else’s.`, '', seen);
    else if (o.kind === 'word-banned') add('fail', 'word-banned', `The brand never writes “${o.term}”. It is here ${often(o.n)}.`, '', seen);
    else if (o.kind === 'word-swap') add('look', 'word-swap', `“${o.term}” is here ${often(o.n)}. The brand says “${o.use}”.`, '', seen);
    else add('look', 'name-spelling', `The name is written “${o.term}” ${often(o.n)}. It is “${o.use}”.`, '', seen);
  }
  return { names: [...found.values()].filter((o) => /^name/.test(o.kind)).map(({ kind, term, n, where }) => ({ kind, term, n, text: where[0].text })), formerly };
}
const around = (t, i, n) => { const a = Math.max(0, i - 46), z = Math.min(t.length, i + n + 46); return { before: (a ? '…' : '') + t.slice(a, i), hit: t.slice(i, i + n), after: t.slice(i + n, z) + (z < t.length ? '…' : '') }; };

/* ── Marks ── */

/** What lies round a box in a picture: one colour when most of the ring agrees, or null. */
export function groundAt(image, [x, y, w, h], wide = 4) {
  const { width, height, data } = image, tone = new Map(); let n = 0; const X0 = Math.round(x) - wide, Y0 = Math.round(y) - wide, X1 = Math.round(x + w) + wide, Y1 = Math.round(y + h) + wide;
  for (let py = Math.max(0, Y0); py < Math.min(height, Y1); py++) for (let px = Math.max(0, X0); px < Math.min(width, X1); px++) { if (py >= Y0 + wide - 1 && py < Y1 - wide + 1 && px >= X0 + wide - 1 && px < X1 - wide + 1) continue; const i = (py * width + px) * 4, k = (data[i] << 16) | (data[i + 1] << 8) | data[i + 2]; tone.set(k, (tone.get(k) || 0) + 1); n++; }
  if (!n) return null; const top = [...tone].sort((a, b) => b[1] - a[1])[0], hex = `#${top[0].toString(16).padStart(6, '0')}`; let like = 0; for (const [k, m] of tone) if (difference(hex, `#${k.toString(16).padStart(6, '0')}`) < 3) like += m; return like / n > 0.8 ? hex : null;
}
/** Where the ink of a drawing lands on the page. */
function inkBox(m, shape, view) {
  const [a, b, c, d] = shape.box; if (m.kind === 'drawing' && m.scale && m.origin && !m.turn) { const [sx, sy] = m.scale, x0 = m.origin[0] + (m.flip ? -1 : 1) * a * sx, x1 = m.origin[0] + (m.flip ? -1 : 1) * c * sx; return [Math.min(x0, x1), m.origin[1] + b * sy, (c - a) * sx, (d - b) * sy]; }
  const [x, y, w, h] = m.box, [vx, vy, vw, vh] = view, k = Math.min(w / vw, h / vh), ox = x + (w - vw * k) / 2, oy = y + (h - vh * k) / 2; return [ox + (a - vx) * k, oy + (b - vy) * k, (c - a) * k, (d - b) * k];
}
const clearOf = (master, high) => { const s = String(master.clear || ''), m = /^([\d.]+)\s*(h|cap|px)$/.exec(s.trim()); if (!m) return 0; return m[2] === 'px' ? +m[1] : +m[1] * high * (m[2] === 'cap' ? master.cap || 1 : 1); };

function judgeMarks(facts, c, add, image) {
  const out = [], strangers = []; if (!c.masters.length) return { marks: out, strangers }; const mine = [], file = (id) => c.masters.find((x) => x.id === id)?.file || id;
  facts.marks.forEach((m, index) => {
    if (m.partner || (m.brand && m.brand !== c.brand.id && m.brand !== c.brand.id.replace(/_/g, '-'))) { out.push({ status: 'left out', why: m.partner ? 'a partner’s' : `belongs to ${m.brand}`, path: m.path, box: m.box }); return; }
    let shape = null, view = null, how = 'drawing'; if (m.markup) try { const s = fromSVG(m.markup); if (!s.notes?.some((n) => /ignored/.test(n)) || !image || !m.box) { shape = s; view = s.view; } } catch { /* a picture of it will do */ }
    if (!shape && image && m.box && m.kind !== 'background' && m.box[2] >= 12 && m.box[3] >= 12 && m.box[2] * m.box[3] < 400_000) { const pad = 2, [x, y, w, h] = m.box; let part = crop(image, Math.max(0, x - pad), Math.max(0, y - pad), w + 2 * pad, h + 2 * pad); const own = m.natural?.[1] && m.fit === 'fill' ? m.natural[0] / m.natural[1] : 0; if (own && Math.abs(w / h / own - 1) > 0.02) part = resize(part, Math.max(8, Math.round(part.height * own)), part.height); // a picture pulled out of shape is known by the shape it has in its file
      shape = fromImage(part); how = 'picture'; }
    if (!shape || (shape.layers.length > 60 && shape.layers.reduce((a, l) => a + l.subs.length, 0) > 400 && how === 'drawing')) { strangers.push({ m, shape }); return; }
    const small = how === 'picture' && m.box[3] < 24, ranks = identify(shape, c.masters), best = ranks[0], master = c.masters.find((x) => x.id === best.id); if (!best || best.score < (small ? LIMITS.maybe : LIMITS.sure)) { strangers.push({ m, shape }); return; }
    const rival = ranks.find((r) => r.old !== best.old), box = !m.box ? null : how === 'picture' ? m.box : inkBox(m, best.note && shape.bare ? { box: boxOf(shape.bare.layers) } : shape, view), entry = { status: best.old ? 'old' : 'on', id: best.id, score: best.score, how, box: box || m.box, path: m.path, kind: m.kind, height: box ? r1(box[3]) : null }, seen = { box: box || m.box, path: m.path, mark: best.id }; out.push(entry); if (box && !m.partner) mine.push(index);
    if (best.old) { add(c.over ? 'fail' : 'look', 'mark-old', `${m.kind === 'icon' ? 'The browser tab carries' : m.kind === 'background' ? 'A background carries' : 'Here is'} a retired mark, ${file(best.id)}.`, c.over ? `The old brand ended on ${dateSay(c.ends)}.` : c.ends ? `Allowed until ${dateSay(c.ends)}.` : 'No end date is set for it.', seen); return; }
    if (rival && best.score - rival.score < 0.01) add('look', 'mark-doubt', `This mark is as like the retired ${file(rival.id)} as it is like ${file(best.id)}.`, 'Look at it.', seen);
    if (/^turned/.test(best.how) || Math.abs(m.turn || 0) > 1) add('look', 'mark-turned', `The mark ${file(best.id)} is turned${m.turn ? ` by ${Math.abs(m.turn)}°` : ''}.`, 'It stands level.', seen);
    if (best.how === 'mirrored' || m.flip) { if ((best.how === 'mirrored') !== !!(m.flip && how === 'drawing')) add('fail', 'mark-mirrored', `The mark ${file(best.id)} is mirrored.`, 'In a right-to-left layout the mark changes sides. It is never turned round.', seen); }
    else if (how === 'drawing' && best.score < 0.985 && !best.note) add('look', 'mark-altered', `This is like ${file(best.id)} and is not the same drawing (${Math.round(best.score * 100)}% alike).`, `Use ${master.file}.`, seen);
    // Stretched: from the drawing's own numbers where there are any, from the pixels with a pixel's grace where there are not
    const pull = (m.scale && m.scale[1] ? m.scale[0] / m.scale[1] : 1) * (how === 'drawing' ? 1 + best.stretch : m.natural?.[1] && m.fit === 'fill' ? m.box[2] / m.box[3] / (m.scale?.[0] / m.scale?.[1] || 1) / (m.natural[0] / m.natural[1]) : 1) - 1, grace = how === 'drawing' ? 0.002 : 1.2 / m.box[3]; if (Math.abs(pull) > LIMITS.stretch + grace && !best.note && !m.turn) add('fail', 'mark-stretched', `The mark ${file(best.id)} is ${pull > 0 ? 'stretched' : 'squeezed'} by ${Math.round(Math.abs(pull) * 100) || 1}% in width.`, 'Set one side and let the other follow.', seen);
    if (m.kind === 'icon' || m.kind === 'background') return; const exempt = (master.slots || []).some((s) => CROWDED.has(s)) && master.variant === 'icon';
    if (master.minimum?.px && box && box[3] < master.minimum.px - 0.6 && !best.note) add('fail', 'mark-small', `The mark ${file(best.id)} is ${r1(box[3])} px high. Its smallest size is ${master.minimum.px} px.`, exempt ? '' : 'Make it larger, or use the small form.', seen);
    // Colours: every fill has to be one of the file's. A one-ink drawing may take any colour of the brand, black or white
    const fills = (best.note && shape.bare ? shape.bare : shape).fills, same = c.masters.filter((x) => !x.old && Math.abs((ranks.find((r) => r.id === x.id)?.score ?? 0) - best.score) < 0.02), inkOne = same.some((x) => x.inks === 1 || x.fills.length === 1), own = (h) => c.colours.some((x) => difference(x.hex, h) <= 2) || BLACKWHITE.has(h), right = same.some((x) => fills.every((f) => x.fills.some((g) => difference(f, g) <= (how === 'picture' ? 6 : LIMITS.same))));
    if (m.filter) add('look', 'mark-filter', `A filter (${m.filter.slice(0, 40)}) changes the colours of ${file(best.id)}.`, 'Use the file made for this ground.', seen);
    else if (how === 'drawing' && !right && !(fills.length === 1 && inkOne && own(fills[0]))) { const bad = fills.filter((f) => !same.some((x) => x.fills.some((g) => difference(f, g) <= LIMITS.same))); add('fail', 'mark-recoloured', `The mark ${file(best.id)} is drawn in ${list(bad.length ? bad : fills)}, which ${bad.length > 1 || (!bad.length && fills.length > 1) ? 'are not its colours' : 'is not its colour'}.`, fills.length === 1 && !inkOne ? 'There is no one-ink version in the file. Draw one.' : `Its colours are ${list(master.fills)}.`, seen); }
    const ground = image && box ? groundAt(image, box) : null; entry.ground = ground;
    if (ground && how === 'drawing' && !m.filter) { const lost = fills.filter((f) => contrast(f, ground) < 3); if (lost.length === fills.length) add('fail', 'mark-ground', `The mark ${file(best.id)} cannot be told from its ground: ${lost[0]} on ${ground} is ${Math.floor(contrast(lost[0], ground) * 10) / 10}:1, and a mark needs 3:1.`, other(c, ground), seen); else if (lost.length) add('look', 'mark-ground', `Part of ${file(best.id)}, ${lost[0]}, reaches only ${Math.floor(contrast(lost[0], ground) * 10) / 10}:1 on ${ground}.`, other(c, ground), seen); } else if (image && box && !ground && how === 'drawing') entry.busy = true;
    // Clear space: the nearest line of words, picture or drawing that is not this mark
    const need = clearOf(master, box[3]); if (need && !exempt && !best.note) { let close = null; for (const l of facts.leaves) { if (l.mark === index || l.box[2] * l.box[3] < 4) continue; const [x, y, w, h] = l.box, dx = Math.max(x - (box[0] + box[2]), box[0] - (x + w), 0), dy = Math.max(y - (box[1] + box[3]), box[1] - (y + h), 0), d = Math.max(dx, dy); if (dx === 0 && dy === 0 && x <= box[0] && y <= box[1] && x + w >= box[0] + box[2] && y + h >= box[1] + box[3]) continue; if (!close || d < close.d) close = { d, l }; } entry.near = close; entry.need = need; }
  });
  // Said once the page's own marks are all known: a symbol beside its own name is a lockup, not a crowd
  for (const e of out) if (e.near && e.near.d < e.need - 1.2 && !mine.includes(e.near.l.mark)) add('fail', 'mark-clear', `${e.near.l.says ? `“${e.near.l.says}”` : e.near.l.path} stands ${r1(Math.max(0, e.near.d))} px from ${file(e.id)}. It needs ${r1(e.need)} px clear.`, 'Move it away, or make the mark smaller.', { box: e.box, path: e.path, mark: e.id, other: e.near.l.box }); for (const e of out) delete e.near;
  const here = out.filter((e) => e.status === 'on' && e.kind !== 'icon'), gone = out.filter((e) => e.status === 'old' && e.kind !== 'icon'); return { marks: out, strangers, both: here.length && gone.length ? [here[0], gone[0]] : null };
}
const other = (c, ground) => { const fit = c.masters.find((x) => !x.old && x.fills?.length && x.fills.every((f) => contrast(f, ground) >= 3)); return fit ? `Use ${fit.file} here.` : 'Put it on a brand colour it can be read on.'; };

/* ── A page ── */

const excused = (c, target, add) => { const path = String(target || '').replace(/\\/g, '/'), on = c.exceptions.filter((e) => e.path && glob(e.path).test(path)); return (level, id, ...rest) => { const e = on.find((x) => (x.checks || []).some((k) => id === k || id.startsWith(k) || (k === 'clear-space' && id === 'mark-clear') || (/^old-/.test(k) && id === `${k.slice(4)}-old`) || (k === 'old-mark' && id === 'mark-both'))); if (e && (live(e, c.now) || !e.until) && !ended(e, c.now)) return add('excused', id, rest[0], rest[1] ?? '', rest[2] ?? {}, e); return add(level, id, ...rest); }; };
export const glob = (p) => new RegExp(`(^|/)${p.replace(/\\/g, '/').replace(/^\*\*\//, '').split(/(\*\*\/|\*\*|\*|\?)/).map((s) => (s === '**/' ? '(?:.*/)?' : s === '**' ? '.*' : s === '*' ? '[^/]*' : s === '?' ? '[^/]' : s.replace(/[.+^${}()|[\]\\]/g, '\\$&'))).join('')}$`, 'i');
const collector = (c, target) => { const findings = [], add = (level, id, say, fix = '', seen = {}, exception = null) => findings.push({ level, id, target, say, fix, ...seen, ...(exception ? { exception: exception.what, until: exception.until || null } : {}) }); return { findings, add: excused(c, target, add) }; };

export function judgePage(facts, c, { target = '', image = null } = {}) {
  const { findings, add } = collector(c, target), id = c.brand.id, ours = (x) => !x.partner && !x.code && (!x.brand || x.brand === id || x.brand === id.replace(/_/g, '-')), left = { ...facts.left };
  const { marks, strangers, both } = judgeMarks(facts, c, add, image);
  // Drawings that are no mark of ours are icons and illustrations: their colours count, a photograph's do not
  const drawn = strangers.filter(({ m, shape }) => m.kind === 'drawing' && shape && ours(m)).flatMap(({ m, shape }) => shape.fills.map((hex) => ({ hex, use: 'drawing', n: 1, where: [{ path: m.path, box: m.box }] })));
  const pictures = strangers.filter(({ m }) => m.kind === 'picture' && !m.markup).length; if (pictures) left['pictures with no mark of ours'] = pictures; const theirs = facts.colours.filter((x) => !ours(x)).length + marks.filter((m) => m.status === 'left out').length; if (theirs) left['parts of partners, other brands or code'] = theirs; if (left['links in the browser’s own blue']) add('look', 'link-plain', `${plural(left['links in the browser’s own blue'], 'link')} ${left['links in the browser’s own blue'] === 1 ? 'was' : 'were'} never given a colour, so the browser’s blue is there.`, `Use ${c.brand.themes.light.roles.link.hex}.`);
  const colours = judgeColours([...facts.colours.filter((x) => ours(x) && x.alpha > 0.02), ...drawn], c, add), faces = judgeType(facts.type.filter(ours), c, add), { names, formerly } = judgeWords(facts.said, c, add);
  if (both) add(formerly ? 'look' : 'fail', 'mark-both', `The new mark and a retired one (${c.masters.find((x) => x.id === both[1].id)?.file || both[1].id}) are on one surface${formerly ? '. A line says what the old name was, so it may be meant' : ', and nothing says why'}.`, formerly ? '' : c.formerly ? `Take the old one off, or write “${c.formerly}”.` : 'Take the old one off.', { box: both[1].box, path: both[1].path });
  for (const { m } of strangers) if ((m.home || m.hint) && m.box && m.kind !== 'background' && m.box[2] > 24 && !m.partner && (m.home || /logo/i.test(`${m.path} ${m.says} ${m.src || ''}`))) add('look', 'mark-unknown', `${m.says ? `“${m.says}”` : m.path} looks like a logo and is none of the marks in the file.`, 'An older version? Add it to "rebrand.from.logos", so that it can be found everywhere.', { box: m.box, path: m.path });
  return { findings, colours, faces, marks, names, left };
}

/* ── Code ── */

const HEXLIKE = /^#(?:[a-f]{3,4}|[a-f]{6}|[a-f]{8})$/i;
/** A file of code, line by line. Colours are taken from values, never from ids, addresses or comments. */
export function judgeCode(source, kind, c, { target = '' } = {}) {
  const { findings, add } = collector(c, target), colours = [], families = new Map(), texts = [], css = /^(css|scss|less|sass|pcss)$/.test(kind), prose = /^(md|mdx|txt|csv|html?|vue|svelte|json|ya?ml)$/.test(kind); let text = source.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' ')); if (/^(html?|vue|svelte|svg|xml|md|mdx)$/.test(kind)) text = text.replace(/<!--[\s\S]*?-->/g, (m) => m.replace(/[^\n]/g, ' '));
  if (/^(jsx?|mjs|cjs|tsx?|vue|svelte|astro|php|swift|kt)$/.test(kind)) text = text.replace(/(^|[\s;{}(),])\/\/[^\n]*/g, (m, a) => a + ' '.repeat(m.length - a.length));
  let block = ''; const STATE = /:(hover|active|focus|visited|disabled|checked|target)|::selection|\[disabled|\.is-|(hover|active|pressed|disabled|selected)\b/i;
  const take = (value, line, use, state = false) => { for (const x of colorsIn(value.replace(/url\([^)]*\)/gi, (m) => ' '.repeat(m.length)).replace(/var\(\s*--[\w-]+/g, (m) => ' '.repeat(m.length)))) if (x.alpha > 0.02 && (x.format !== 'named' || !/^(transparent)$/.test(x.text))) colours.push({ hex: x.hex, use, n: 1, line, made: false, state }); };
  let inStyle = css; text.split('\n').forEach((l, i) => { const line = i + 1;
    if (!css && /<style\b/i.test(l)) inStyle = true; const styled = inStyle; if (!css && /<\/style>/i.test(l)) inStyle = false;
    if (styled) { const open = l.lastIndexOf('{'); if (open >= 0) block = l.slice(0, open); const pressed = STATE.test(block); if (l.includes('}') && open < l.lastIndexOf('}')) block = ''; const flat = l.replace(/\/\/(?![^\s]*\.)[^\n]*$/, (m) => (kind === 'scss' || kind === 'less' ? ' '.repeat(m.length) : m)); for (const m of flat.matchAll(/(?:^|[{;\s])([$@]?-{0,2}[\w-]+)\s*:\s*([^;{}]+)(?=[;}]|$)/g)) { const p = lower(m[1]); if (/^(font-family|--?font[\w-]*|font)$/.test(p)) { const f = m[2].replace(/^.*?(?:px|rem|em|%|pt)(?:\/[\d.]+\w*)?\s+/, '').split(',')[0].trim().replace(/^["']|["']$/g, ''); if (f && !/^(var\(|inherit|initial|unset|\d|\$)/.test(f)) families.set(f, (families.get(f) || 0) + 1); } if (/^(content|grid-area|grid-template-areas|animation(-name)?|transition(-property)?|will-change|font(-family)?|display|position|filter)$/.test(p)) continue; take(m[2], line, /background|fill/.test(p) ? 'ground' : /border|outline|stroke/.test(p) ? 'line' : p === 'color' ? 'words' : 'value', pressed || STATE.test(p)); } }
    else if (/^(svg|xml)$/.test(kind)) for (const m of l.matchAll(/\b(fill|stroke|stop-color|flood-color|color)\s*[:=]\s*["']?\s*([^"';>]+)/g)) take(m[2], line, 'drawing');
    else { for (const m of l.matchAll(/\bstyle\s*=\s*"([^"]*)"/gi)) take(m[1].replace(/[\w-]+\s*:/g, ' '), line, 'value'); for (const m of l.matchAll(/(["'`[\s(=:])(#[0-9a-f]{3,8}|(?:rgba?|hsla?|oklch)\([^()]*\))(?=["'`\]\s),;]|$)/gi)) { const h = m[2], before = l.slice(0, m.index + 1); if (/(href|id|for|to|xlink:href|aria-\w+|querySelector(All)?|getElementById|\$)\s*[=:(]\s*["'`{]*$/i.test(before) || (h[0] === '#' && ![4, 5, 7, 9].includes(h.length))) continue; const meant = /(colou?r|fill|stroke|background|bg|border|theme|accent|primary|shadow|text)[\w"'\]-]*\s*[:=([-]+\s*["'`{[]*$/i.test(before); if (h[0] === '#' && !meant && (HEXLIKE.test(h) || h.length < 7 || !/["'`[]/.test(m[1])) && !/^#[0-9a-f]{6}$/i.test(h)) continue; if (h[0] === '#' && !meant && HEXLIKE.test(h)) continue; if (h[0] === '#' && !meant && (/\s/.test(m[1]) || (/^(md|mdx|txt|csv)$/.test(kind) && m[1] !== '`'))) continue; /* in a sentence it is a commit or a ticket */ const x = readColor(h); if (x && x.alpha > 0.02) colours.push({ hex: x.hex, use: 'value', n: 1, line, made: false }); } }
    if (prose || !css) { const clean = /^(html?|vue|svelte|svg|xml)$/.test(kind) ? l.replace(/<[^>]*>/g, (m) => ' '.repeat(m.length)) : l; if (clean.trim() && clean.length < 4000) texts.push({ text: clean, line, code: false }); } });
  const judged = judgeColours(colours, c, add), faces = [...families].map(([asked, n]) => ({ asked, n, status: listed(c.fonts, asked) ? 'on' : listed(c.oldFonts, asked) ? 'old' : /^(serif|sans-serif|monospace|system-ui|ui-[\w-]+|inherit)$/i.test(asked) ? 'plain' : 'other' })); for (const f of faces.filter((x) => x.status === 'old')) add(c.over ? 'fail' : 'look', 'face-old', `The old brand’s typeface, ${f.asked}, is asked for here ${often(f.n)}.`, `Use ${c.brand.type.roles.text}.`);
  // In code a name is often an address or a key, so only sentences are held against the voice
  const { names } = judgeWords(texts, prose ? c : { ...c, voice: {} }, add); return { findings, colours: judged, faces, marks: [], names, left: {} };
}

/* ── A picture ── */

/** Areas of one flat colour: [{ hex, share }]. Edges, shadows, grain and photographs have none. */
export function flatAreas(image) {
  const { width: w, height: h, data } = image, bins = new Map(); let seen = 0; const step = Math.max(1, Math.floor(Math.sqrt((w * h) / 400_000)));
  for (let y = 2; y < h - 2; y += step) for (let x = 2; x < w - 2; x += step) { const i = (y * w + x) * 4; if (data[i + 3] < 250) continue; seen++; let flat = true; for (const d of [-2, 2, -2 * w, 2 * w, -2 * w - 2, 2 * w + 2]) { const j = i + d * 4; if (Math.abs(data[j] - data[i]) > 3 || Math.abs(data[j + 1] - data[i + 1]) > 3 || Math.abs(data[j + 2] - data[i + 2]) > 3) { flat = false; break; } } if (!flat) continue; const k = `${data[i] >> 2},${data[i + 1] >> 2},${data[i + 2] >> 2}`, b = bins.get(k) || { n: 0, r: 0, g: 0, b: 0 }; b.n++; b.r += data[i]; b.g += data[i + 1]; b.b += data[i + 2]; bins.set(k, b); }
  const out = []; for (const b of [...bins.values()].sort((p, q) => q.n - p.n).slice(0, 400)) { const hex = `#${[b.r, b.g, b.b].map((v) => Math.round(v / b.n).toString(16).padStart(2, '0')).join('')}`, had = out.find((o) => difference(o.hex, hex) < 1.5); if (had) had.n += b.n; else out.push({ hex, n: b.n }); }
  return out.map(({ hex, n }) => ({ hex, share: n / (seen || 1) })).filter((a) => a.share >= LIMITS.area).sort((a, b) => b.share - a.share);
}
export function judgePicture(image, c, { target = '', profile = false } = {}) {
  const { findings, add } = collector(c, target), limit = profile ? LIMITS.picture : LIMITS.loose, whole = image.width * image.height < 6_000_000 ? fromImage(image) : null, marks = [], colours = [];
  if (whole) { const best = identify(whole, c.masters)[0], r = best && { ...best, file: c.masters.find((x) => x.id === best.id).file }; if (r && r.score >= LIMITS.sure) { marks.push({ status: r.old ? 'old' : 'on', id: r.id, score: r.score, how: 'picture', box: null, path: 'the whole picture', height: image.height }); if (r.old) add(c.over ? 'fail' : 'look', 'mark-old', `This is a retired mark, ${r.file}.`, c.over ? `The old brand ended on ${dateSay(c.ends)}.` : c.ends ? `Allowed until ${dateSay(c.ends)}.` : '', { mark: r.id }); else if (Math.abs(r.stretch) > LIMITS.stretch + 1.5 / image.height && !r.note) add('look', 'mark-stretched', `${r.file} is ${Math.round(Math.abs(r.stretch) * 100)}% ${r.stretch > 0 ? 'wider' : 'narrower'} here than in its file.`, 'Export it again from the file.', { mark: r.id }); } }
  const others = []; for (const a of flatAreas(image)) { const o = colourOf(a.hex, c, { mixed: true, limit }); const pct = `${a.share < 0.1 ? r1(a.share * 100) : Math.round(a.share * 100)}%`; colours.push({ hex: a.hex, n: 1, share: Math.round(a.share * 1000) / 1000, uses: ['a flat area'], ...o }); if (o.status === 'old') add(c.over ? 'fail' : 'look', 'colour-old', `${pct} of the picture is the old brand’s ${o.right}.`, c.over ? `The old brand ended on ${dateSay(c.ends)}.` : '', { hex: a.hex, right: null }); else if (o.status === 'near' || o.status === 'other') others.push({ ...a, pct }); }
  if (others.length) add('look', 'colour-other', `${plural(others.length, 'flat colour')} in the picture ${others.length === 1 ? 'is' : 'are'} not the brand’s, nor a mix of its colours: ${list(others.map((o) => `${o.hex} (${o.pct})`))}.`, '', { colours: others.map((o) => o.hex), hex: others[0].hex });
  return { findings, colours, faces: [], marks, names: [], left: {} };
}
