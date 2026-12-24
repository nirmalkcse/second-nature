#!/usr/bin/env node
/**
 * second-nature · repair.mjs
 *
 * What to change on a weak design, one move at a time, in the order to try it. The eighteen rungs of the ladder
 * are in assets/repairs.json; references/repair.md is the same ladder for use by eye, without a tool.
 *
 *   node repair.mjs list [--medium poster]                      the ladder, in order
 *   node repair.mjs for "nothing stands out" [--medium poster]  what looks wrong, in your words: up to three rungs, in ladder order
 *   node repair.mjs show <rung> [--medium poster]               one rung in full, by name or number
 *   node eye.mjs poster.html --kind poster --json > look.json
 *   node repair.mjs next look.json [--done cut,group]           one next move, or "rebuild", or "nothing to repair"
 *   --json on any command prints data. "next -" reads the look from standard input.
 *
 * Media: screen, poster, document, deck, logo, pack, game. The kinds of eye.mjs are understood too.
 * After each move, look again and make a new look.json: a move changes what the other checks say.
 *
 * Exit 0 found, or nothing to repair; 1 there is a move to make, or no rung matches the words; 2 usage or a file that cannot be read.
 *
 * Exports: load, medium(name), rung(id), list(options), search(words, options), rebuild(failing, done), next(look, options), looks(data),
 * decode(bytes), run(argv, read).
 * Importing this module runs nothing.
 */
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

let cache;
/** The ladder: { rungs, media, signs, rebuild, also, order }. Rungs are in the order to try them. */
export const load = () => (cache ??= JSON.parse(readFileSync(new URL('../assets/repairs.json', import.meta.url), 'utf8')));

const usage = (message) => Object.assign(new Error(message), { code: 'EUSAGE' });
const plain = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

/** Edit distance, stopping early once it passes `most`. */
function apart(a, b, most = 3) {
  if (Math.abs(a.length - b.length) > most) return most + 1;
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const now = [i];
    for (let j = 1; j <= b.length; j++) now[j] = Math.min(row[j] + 1, now[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (Math.min(...now) > most) return most + 1;
    row = now;
  }
  return row[b.length];
}

/** "banner", "slide" or "HUD" → the medium it is repaired as, or null when it names none. */
export function medium(name) {
  if (!name) return null;
  const key = plain(name), all = Object.entries(load().media);
  return (all.find(([id, m]) => id === key || m.kinds.some((k) => plain(k) === key)) || all.find(([, m]) => m.kinds.some((k) => plain(k) === key.replace(/s$/, ''))))?.[0] ?? null;
}
const mustBeMedium = (name) => {
  const m = medium(name);
  if (name && !m) throw usage(`"${name}" is not a medium. Use one of: ${Object.keys(load().media).join(', ')}.`);
  return m;
};

/** One rung by id, by number or by the start of its name. Throws, naming the closest, when there is none. */
export function rung(id) {
  const { rungs } = load(), key = plain(id);
  const hit = rungs.find((r) => r.id === key || String(r.order) === key || plain(r.name) === key) || (key.length > 2 && rungs.find((r) => r.id.startsWith(key) || plain(r.name).startsWith(key)));
  if (hit) return hit;
  const near = rungs.map((r) => ({ id: r.id, d: apart(key, r.id) })).filter((r) => r.d <= 2).sort((a, b) => a.d - b.d)[0];
  throw usage(`There is no rung "${id}". ${near ? `Did you mean "${near.id}"?` : `The rungs are ${rungs.map((r) => r.id).join(', ')}.`} To search by what you see: node repair.mjs for "${id}".`);
}

const fits = (r, m) => !m || !r.notFor?.includes(m);
/** The rungs that apply to a medium, in order. */
export const list = ({ medium: m } = {}) => { const id = mustBeMedium(m); return load().rungs.filter((r) => fits(r, id)); };

/* ── Search by what people say ─────────────────────────────────────────── */

const STOP = new Set('a an and are as at be been but by do does for from get gets got had has have i im in into is isnt it its just kind like look looks looked looking made me my of on or our really seem seems so some somehow sort that thats the their there theres they this to too up us very was we were what when with you your quite rather bit much lot lots design feel feels'.split(' '));
const stem = (w) => {
  const s = w.replace(/(?<=[a-z]{3})(ing|ed|es|ly|er|s)$/, (end, _, at) => (end === 's' && /[su]$/.test(w.slice(0, at)) ? end : ''));
  return s.length < 3 ? w : s.replace(/(.)\1$/, '$1').replace(/e$/, '');
};
const tokens = (s) => plain(s).split(' ').filter((w) => w && !STOP.has(w)).map(stem);

let index;
/** Every symptom as word stems, how rare each stem is, which words mean the same, and a cure for slips of the finger. */
function indexed() {
  if (index) return index;
  const { rungs, signs, also } = load();
  const docs = rungs.map((r) => ({ r, phrases: [...r.see.map((s) => ({ words: tokens(s), text: s, by: 1 })), { words: tokens(r.name), by: 0.9 }, ...r.signs.map((s) => ({ words: tokens(signs[s]), by: 0.6 }))] }));
  const count = new Map();
  for (const d of docs) for (const w of new Set(d.phrases.flatMap((p) => p.words))) count.set(w, (count.get(w) || 0) + 1);
  const same = new Map();
  for (const group of also) for (const w of group.map(stem)) same.set(w, new Set([...(same.get(w) || []), ...group.map(stem)]));
  const known = [...new Set([...count.keys(), ...same.keys()])];
  const mend = (w) => { // only a word that is not known is taken for a slip: "brand" is not "bland"
    if (w.length < 5 || known.includes(w)) return w;
    const near = known.filter((k) => k.length > 3).map((k) => ({ k, d: apart(w, k, 2) })).sort((a, b) => a.d - b.d)[0];
    return near && near.d <= (w.length > 7 ? 2 : 1) ? near.k : w;
  };
  return (index = { docs, rare: (w) => Math.log(1 + rungs.length / (count.get(w) || 0.7)), same, mend });
}

/** How well two stems agree: the same, the same in meaning, or one the start of the other. */
function agree(a, b, same) {
  if (a === b) return 1;
  if (same.get(a)?.has(b)) return 0.75;
  return a.length > 3 && b.length > 3 && (a.startsWith(b) || b.startsWith(a)) ? 0.8 : 0;
}

/**
 * What looks wrong, in anyone's words → at most `count` rungs, in the order of the ladder. The match decides which rungs
 * come back and never the order they are tried in: the best match may be a symptom of something higher up.
 * Each result: { rung, saw, closest }. `saw` is the symptom that matched, `closest` marks the best match.
 */
export function search(words, { medium: m, count = 3 } = {}) {
  const id = mustBeMedium(m), { docs, rare, same, mend } = indexed(), asked = [...new Set(tokens(words).map(mend))];
  if (!asked.length) return [];
  const spoken = ` ${plain(words)} `;
  const scored = docs.filter(({ r }) => fits(r, id)).map(({ r, phrases }) => {
    let best = 0, saw = null; const heard = new Map();
    for (const p of phrases) {
      if (!p.words.length) continue;
      let got = 0; const used = new Set();
      for (const a of asked) {
        const k = p.words.reduce((top, w, i) => { const v = agree(a, w, same); return v > top.v ? { v, i } : top; }, { v: 0, i: -1 });
        if (!k.v) continue;
        got += k.v * rare(a); used.add(k.i); heard.set(a, Math.max(heard.get(a) || 0, k.v * p.by));
      }
      if (!got) continue;
      const all = asked.reduce((n, a) => n + rare(a), 0), rest = p.words.reduce((n, w, i) => n + (used.has(i) ? 0 : rare(w)), 0);
      const score = p.by * ((got / all) + (got / (got + rest))) / 2 * (p.text && spoken.includes(` ${plain(p.text)} `) ? 1.6 : 1);
      if (score > best) { best = score; saw = p.text ?? saw; }
    }
    // Several words heard in different symptoms of one rung also count, but less than one symptom that says it all.
    const wide = [...heard].reduce((n, [a, v]) => n + v * rare(a), 0) / asked.reduce((n, a) => n + rare(a), 0);
    return { rung: r, saw, score: best + wide * 0.35 };
  }).filter((x) => x.score > 0.34).sort((a, b) => b.score - a.score || a.rung.order - b.rung.order);
  const top = scored[0];
  return scored.filter((x) => x.score >= top.score * 0.45).slice(0, count).sort((a, b) => a.rung.order - b.rung.order).map((x) => ({ rung: x.rung, saw: x.saw, closest: x === top }));
}

/* ── From a look to one move ───────────────────────────────────────────── */

/** The JSON of eye.mjs (one look, a list, or the shell's { data }) → a list of { target, kind, checks, … }. Throws when it is something else. */
export function looks(data) {
  const from = Array.isArray(data) ? data : Array.isArray(data?.checks) ? [data] : data?.data ? looks(data.data) : null;
  if (!from?.length || from.some((l) => !Array.isArray(l?.checks) || l.checks.some((c) => typeof c?.id !== 'string' || typeof c.ok !== 'boolean'))) throw usage('This is not a look. Make one with: node eye.mjs <file> --kind poster --json > look.json');
  return from;
}

/**
 * Whether to stop repairing. `failing` is a list of check ids, `done` the rungs already tried.
 * → { rebuild, first, structure, because }. The rule is in repairs.json, in words and as numbers.
 */
export function rebuild(failing, done = []) {
  const { rebuild: rule, rungs } = load(), bad = new Set(failing);
  const first = rule.first.some((id) => bad.has(id)), structure = rule.structure.filter((id) => rungs.find((r) => r.id === id).signs.some((s) => bad.has(s) && !rule.first.includes(s)));
  const tried = done.filter((id) => id !== 'stops' && id !== 'rebuild').length, names = structure.map((id) => rung(id).name.toLowerCase()).join('; ');
  const because = first && structure.length >= rule.withFirst ? `The wrong thing is seen first, and ${structure.length} of the ${rule.structure.length} rungs of structure fail as well (${names}).`
    : structure.length >= rule.withoutFirst ? `All ${rule.structure.length} rungs of structure fail (${names}).`
      : first && tried >= rule.tries ? `${tried} moves have been made and the first thing seen is still wrong.` : null;
  return { rebuild: !!because, first, structure, because };
}

/**
 * One look → one next move. { target, medium, verdict, … } where verdict is:
 *   'nothing'  no check fails. `byEye` names the rungs that the look says nothing about, for a person to ask.
 *   'move'     { rung, because: [what the checks said], again }
 *   'rebuild'  { rung, because: [why], keep }
 * and always `rest` (rungs that also have failing signs), `stops` (failing checks that must pass before it ships),
 * `unknown` (failing checks that the ladder has no rung for) and `unseen`: rungs above this one that no check in the
 * look says anything about. Silence is not a pass, so those are for a person to ask first.
 */
export function next(look, { medium: m, done = [] } = {}) {
  const { rungs, signs, rebuild: rule } = load(), id = mustBeMedium(m) ?? medium(look.kind), tried = new Set(done.map((d) => rung(d).id));
  const failed = look.checks.filter((c) => !c.ok), known = failed.filter((c) => signs[c.id]), ids = new Set(known.map((c) => c.id));
  const base = { target: look.target ?? null, medium: id, unknown: failed.filter((c) => !signs[c.id]).map(({ id: check, said }) => ({ id: check, said })) };
  const open = rungs.filter((r) => fits(r, id) && r.signs.some((s) => ids.has(s)));
  const said = (r) => known.filter((c) => r.signs.includes(c.id)).map((c) => c.said || signs[c.id]);
  const looked = new Set(look.checks.map((c) => c.id)), unseen = (r) => rungs.filter((o) => o.order < r.order && o.order > 2 && fits(o, id) && !tried.has(o.id) && !o.signs.some((s) => looked.has(s))).map((o) => o.id);
  const move = (r, because, more = {}) => ({ ...base, verdict: 'move', rung: r, because, again: false, rest: rest(r), stops: stops(r), unseen: r.id === 'stops' || r.id === 'idea' ? [] : unseen(r), ...more });
  const startAgain = (because) => ({ ...base, verdict: 'rebuild', rung: rung('rebuild'), because, keep: rule.keep, rest: [], stops: stops(null), unseen: [] });
  const stops = (r) => failed.filter((c) => c.stop && !r?.signs.includes(c.id)).map(({ id: check, said: words }) => ({ id: check, said: words }));
  const rest = (r) => open.filter((o) => o !== r && !tried.has(o.id) && o.id !== 'stops').map((o) => o.id);
  if (!known.length) return { ...base, verdict: 'nothing', rest: [], stops: stops(null), unseen: [], byEye: rungs.filter((r) => fits(r, id) && r.order > 2 && !r.signs.some((s) => looked.has(s))).map((r) => r.id) };

  const call = rebuild([...ids], [...tried]);
  if (call.rebuild && !tried.has('rebuild')) return startAgain([call.because]);
  if (call.rebuild && tried.size > rule.tries) return move(rung('idea'), [`It has been rebuilt. ${call.because}`, rule.again]);

  // The order can only be repaired against an order: ask for it when none was declared. eye.mjs compares only when there is one.
  const declared = tried.has('stops') || !!look.facts?.stops?.length || !!look.stops || look.checks.some((c) => c.id === 'stop-order');
  if (!declared && call.first) return move(rung('stops'), known.filter((c) => rule.first.includes(c.id)).map((c) => c.said || signs[c.id]));
  const could = open.filter((r) => r.id !== 'stops'), free = could.filter((o) => !tried.has(o.id));
  const r = (call.first && free.find((o) => !o.waits && (o.order < 8 || o.signs.some((s) => rule.first.includes(s) && ids.has(s))))) || free[0]; // edges move when sizes do: lining up waits for the first read
  if (r) return move(r, said(r));
  // Everything the signs point to has been tried once. A wrong first read is then a matter of structure; anything else was not done far enough.
  if (call.first && !tried.has('rebuild')) return startAgain(['Every rung that answers these checks has been tried, and the first thing seen is still wrong.']);
  if (call.first || !could.length) return move(rung('idea'), [rule.again]);
  return move(could[0], said(could[0]), { again: true });
}

/* ── Words for the terminal ────────────────────────────────────────────── */

const wrap = (text, indent, width = 100) => {
  const lines = ['']; for (const w of String(text).split(' ')) { if (lines.at(-1).length + w.length + 1 > width - indent && lines.at(-1)) lines.push(''); lines[lines.length - 1] += `${lines.at(-1) ? ' ' : ''}${w}`; }
  return lines.join(`\n${' '.repeat(indent)}`);
};
const row = (label, text) => `  ${label.padEnd(15)}${wrap(text, 17)}`;
const total = () => load().rungs.length;
const moveRows = (r, m) => [row('Move', r.move.all), ...(m && r.move[m] ? [row(load().media[m].on, '').trimEnd(), `${' '.repeat(17)}${wrap(r.move[m], 17)}`] : [])];

const tellList = (rows) => ['Try them in this order. One move, then look again.', '', ...rows.map((r) => `  ${String(r.order).padStart(2)}  ${r.id.padEnd(9)}${r.name}`), '', row('Rebuild', load().rebuild.say), row('', load().rebuild.never), '', 'One in full: node repair.mjs show rank --medium poster'].join('\n');
const tellRung = (r, m) => [`${r.order} of ${total()}   ${r.name}   (${r.id})`, '', row('You see', r.see.join('; ')), row('Because', r.why), ...moveRows(r, m), ...(m ? [] : Object.entries(load().media).filter(([k]) => r.move[k]).map(([k]) => row(`  ${k}`, r.move[k]))), row('It worked', r.test), row('Too far', r.overdone), row('Skip it', r.skip), ...(r.waits ? [row('It waits', r.waits)] : []), ...(r.signs.length ? [row('Checks', r.signs.join(', '))] : [row('Checks', 'none: a person has to look')]), ...(r.id === 'rebuild' ? [row('The rule', load().rebuild.say), row('', load().rebuild.never)] : []), row('Source', `${r.source}. Grade ${r.grade}`)].join('\n');
const tellFound = (found, m) => [`${found.length === 1 ? 'One rung answers this' : `${found.length} rungs answer this. Try them from the top, not from the closest`}. Look again after each.`, ...found.map(({ rung: r, saw, closest }) => ['', `${r.order} of ${total()}   ${r.name}   (${r.id})${closest && found.length > 1 ? '   closest to your words' : ''}`, ...(saw ? [row('You see', saw)] : []), ...moveRows(r, m), row('It worked', r.test)].join('\n'))].join('\n');
function tellNext(n, then) {
  const m = n.medium && load().media[n.medium], out = [...(n.target ? [`${n.target}${m ? `   as ${m.name}` : ''}`] : [])];
  if (n.verdict === 'nothing') out.push('Nothing to repair in what was measured. That is not the same as good.', row('By eye', `This look says nothing about ${n.byEye.length} of the ${total()} rungs. Ask them yourself, in this order: ${n.byEye.map((id) => `${rung(id).order} ${id}`).join(', ')}.`));
  else if (n.verdict === 'rebuild') out.push('Rebuild. Do not repair this layout.', row('Because', n.because.join(' ')), row('Keep', `${n.keep.join('; ')}.`), ...moveRows(n.rung, n.medium), row('It worked', n.rung.test));
  else out.push(`Next: ${n.rung.order} of ${total()}, ${n.rung.name.toLowerCase()}   (${n.rung.id})${n.again ? '   again: it was tried, and the check still fails' : ''}`, row('Because', n.because.join(' ')), row('Why', n.rung.why), ...moveRows(n.rung, n.medium), row('It worked', n.rung.test), row('Too far', n.rung.overdone));
  if (n.unseen.length) out.push(row('First, by eye', `This look says nothing about ${n.unseen.map((id) => `${rung(id).order} ${id}`).join(', ')}. If one of them is plainly wrong, do that instead: it comes sooner.`));
  if (n.rest.length) out.push(row('Later', `${n.rest.join(', ')}. Do not do them now: this move may settle them.`));
  if (n.stops.length) out.push(row('Must pass', `${n.stops.map((c) => `${c.id}${c.said ? ` (${c.said.replace(/\.$/, '')})` : ''}`).join('; ')}. Nothing ships while this fails.`));
  if (n.unknown.length) out.push(row('No rung for', n.unknown.map((c) => c.id).join(', ')));
  if (n.verdict !== 'nothing' && then) out.push('', `Make this one move and look again. Then: node repair.mjs next ${then.file} --done ${n.verdict === 'rebuild' ? 'rebuild' : [...new Set([...then.done, n.rung.id])].join(',')}`);
  return out.join('\n');
}

const HELP = () => readFileSync(new URL(import.meta.url), 'utf8').split('\n').slice(4, 19).map((l) => l.replace(/^ \* ?/, '')).join('\n').trim();

/** Older PowerShell writes "> look.json" as UTF-16, and some editors add a mark at the start. */
export const decode = (bytes) => (bytes[0] === 0xff && bytes[1] === 0xfe ? bytes.toString('utf16le') : bytes.toString('utf8')).replace(/^\uFEFF/, '');

/** The command line, without the process: → { code, text } or { code, data }. */
export function run(argv, read = (file) => decode(readFileSync(file === '-' ? 0 : file))) {
  const args = [...argv], flag = (n) => { const i = args.indexOf(`--${n}`); return i >= 0 && !!args.splice(i, 1); };
  const take = (n) => { const i = args.findIndex((a) => a === `--${n}` || a.startsWith(`--${n}=`)); if (i < 0) return undefined; const [a] = args.splice(i, 1); if (a.includes('=')) return a.slice(n.length + 3); const [v] = args.splice(i, 1); if (v === undefined || v.startsWith('--')) throw usage(`--${n} needs a value.`); return v; };
  const json = flag('json'), help = flag('help'), m = take('medium'), done = (take('done') || '').split(',').map((s) => s.trim()).filter(Boolean), odd = args.find((a) => a.startsWith('--'));
  if (odd) throw usage(`There is no option ${odd}. Options: --medium, --done, --json.`);
  const [command, ...rest] = args, id = mustBeMedium(m), data = (d, code = 0) => ({ code, data: d });
  if (!command || help) return { code: help ? 0 : 2, text: HELP() };
  if (command === 'list') { const rows = list({ medium: m }); return json ? data({ order: load().order, rungs: rows, rebuild: load().rebuild }) : { code: 0, text: tellList(rows) }; }
  if (command === 'show') { if (!rest.length) throw usage('Name a rung: node repair.mjs show rank. All of them: node repair.mjs list.'); const r = rung(rest.join(' ')); return json ? data(r) : { code: 0, text: tellRung(r, id) }; }
  if (command === 'for') {
    if (!rest.length) throw usage('Say what looks wrong: node repair.mjs for "nothing stands out".');
    const found = search(rest.join(' '), { medium: m });
    if (json) return data({ asked: rest.join(' '), medium: id, rungs: found.map(({ rung: r, ...x }) => ({ ...x, ...r })) }, found.length ? 0 : 1);
    return found.length ? { code: 0, text: tellFound(found, id) } : { code: 1, text: `No rung answers "${rest.join(' ')}". Say what a stranger would see, such as "too busy" or "I cannot find the date", or read them all: node repair.mjs list.` };
  }
  if (command === 'next') {
    if (rest.length !== 1) throw usage('Give one look: node eye.mjs poster.html --kind poster --json > look.json, then node repair.mjs next look.json.');
    let text; try { text = read(rest[0]); } catch { throw usage(`Cannot read ${rest[0]}. Make it with: node eye.mjs <file> --json > look.json`); }
    let parsed; try { parsed = JSON.parse(text); } catch { throw usage(`${rest[0] === '-' ? 'That' : rest[0]} is not JSON. Make it with: node eye.mjs <file> --json > look.json`); }
    const all = looks(parsed).map((l) => next(l, { medium: m, done })), code = all.some((n) => n.verdict !== 'nothing') ? 1 : 0;
    return json ? data(all.length === 1 ? all[0] : all, code) : { code, text: all.map((n) => tellNext(n, all.length === 1 && { file: rest[0], done: done.map((d) => rung(d).id) })).join('\n\n') };
  }
  throw usage(`There is no command "${command}". Commands: list, for, show, next.`);
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try {
    const r = run(process.argv.slice(2));
    console.log(r.data === undefined ? r.text : JSON.stringify(r.data, null, 2)); process.exitCode = r.code;
  } catch (e) { console.error(e.message); process.exitCode = e.code === 'EUSAGE' ? 2 : 3; }
}
