#!/usr/bin/env node
/**
 * second-nature · states.mjs
 *
 * Proves a flow before a screen is drawn: every place it can be in, the ways it can go wrong, and the walks that test it.
 * The flow is one JSON file (assets/machine.js says how it is written). The same file then runs the screen, there or in XState.
 *
 *   node states.mjs list                            flows to start from: load, save, pay, edit, remove, upload, signin, sync
 *   node states.mjs new save [--out save.json]      one of them, to change
 *   node states.mjs check save.json […]             what is wrong: stuck, unreachable, no answer to a failure, waits without end
 *   node states.mjs paths save.json [--sneak]       the shortest walks that use every arrow, each step with what must be seen
 *                                                   --sneak adds every event sent where it means nothing: nothing may change
 *   node states.mjs gaps save.json                  a table of states and events, with the holes
 *   node states.mjs draw save.json                  a diagram as Mermaid text, which GitHub draws
 *   node states.mjs sheet save.json --out s.html    one card for each state: what is seen, said, focused, and the ways out
 *   --json   data        --force   write over a file
 *
 * What the check reads beside the arrows, all of it in "meta" of a state:
 *   sees     what the person sees, in words            says    what a screen reader is told        focus   where the focus goes
 *   writes   this call changes something: say why repeating it is safe ("one key for each order"), or false
 *   allow    { "no-cancel": "the bank gives no way to stop it" }   a finding you accept, with the reason
 * In "meta" of the flow itself:  never: ["saving", "editing"], or several such lists: states that may not be active together.  A tag "home" marks a place to return to.
 *
 * A guard is a name the check cannot see into, so it tries both answers. "Cannot be reached" is therefore certain; "can be" means it may be.
 * No finding means the file holds together. It does not mean that the flow is the right one, or that the screen does what the file says.
 *
 * Exits: 0 nothing that must be fixed, 1 something must, 2 usage. Exports: RULES, explore, check, paths, gaps, draw, sheet, kinds, kind.
 * Importing runs nothing.
 */
import { existsSync, readFileSync, readdirSync, realpathSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { LOOP, events, first, react, read } from '../assets/machine.js';

const FLOWS = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'flows');
const usage = (message) => Object.assign(new Error(message), { code: 'EUSAGE' });
const list = (v) => (v === undefined || v === null ? [] : Array.isArray(v) ? v : [v]);
const and = (l) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l.at(-1)}`);
const some = (l, n = 6) => (l.length > n ? `${l.slice(0, n).join(', ')} and ${l.length - n} more` : and(l));

/** The rules, with the reason for each. level: must stops the work, should needs a reason to stay. */
export const RULES = {
  broken: { level: 'must', why: 'The file does not say what it means.' },
  loop: { level: 'must', why: 'It would hang (SCXML allows it, and nothing stops it).' },
  unreachable: { level: 'must', why: 'A screen nobody can get to is drawn and paid for, or an arrow is missing.' },
  shadowed: { level: 'must', why: 'An earlier arrow without a condition always wins.' },
  stuck: { level: 'must', why: 'Nothing the person or the machine does leads on.' },
  'no-failure': { level: 'must', why: 'Every call fails for somebody. Messages missing after a failed connection were common in 50 Android apps (Escobar-Velásquez et al. 2021).' },
  never: { level: 'must', why: 'You said these may not be true together.' },
  clash: { level: 'must', why: 'Two arrows fire at once and pull to different places.' },
  watch: { level: 'should', why: 'A connection breaks off without a word, and the screen goes on looking live.' },
  trap: { level: 'should', why: 'It goes on, but never back to the start or to an end (Thimbleby: look for the parts you cannot leave).' },
  'may-loop': { level: 'should', why: 'It hangs if the condition stays true.' },
  'no-limit': { level: 'should', why: 'A progress sign that never ends is among the faults found in real apps (same study).' },
  'no-cancel': { level: 'should', why: 'After about ten seconds people want a way to interrupt (Nielsen).' },
  'no-retry': { level: 'should', why: 'It failed, and the only way on is to start again.' },
  'no-fallback': { level: 'should', why: 'When no condition holds, the person acts and nothing happens.' },
  'not-again': { level: 'should', why: 'An arrow from a state to itself does not make its call again unless it says "reenter".' },
  unknown: { level: 'should', why: 'After a wait nobody knows whether a write went through. Calling it a failure invites a second one (RFC 9110, 9.2.2).' },
  dropped: { level: 'should', why: 'The answer is thrown away, but the server may have done it.' },
  repeat: { level: 'should', why: 'It may be sent twice. Whether that is safe decides what the screen may say after a wait.' },
  unseen: { level: 'should', why: 'Nobody has said what the person sees here, so nobody will draw it.' },
  silent: { level: 'should', why: 'Whoever does not see the screen is not told (WCAG 2.2, 4.1.3).' },
  'same-face': { level: 'should', why: 'Two states look alike and answer the same action differently, which is how people lose track of a machine (Degani and Heymann).' },
};

/** What an event is called when a person reads it. */
export function say(event) {
  let m; if ((m = /^done:(.*)$/.exec(event))) return `${m[1].split(':').pop()} succeeds`; if ((m = /^fail:(.*)$/.exec(event))) return `${m[1].split(':').pop()} fails`;
  if ((m = /^after:([A-Za-z_]\w*)@/.exec(event))) return `${m[1]} is over`; if ((m = /^after:(\d+)@/.exec(event))) return Number(m[1]) >= 120000 ? `${Math.round(Number(m[1]) / 6000) / 10} min pass` : Number(m[1]) >= 1000 ? `${Number(m[1]) / 1000} s pass` : `${m[1]} ms pass`; if ((m = /^end@(.*)$/.exec(event))) return `${m[1] || 'the flow'} is finished`;
  return event === 'always' ? 'at once' : event === '*' ? 'anything else' : event;
}
const own = (event) => /^(done|fail|after|end)[:@]/.test(event) || event === 'always', name = (n) => n.path || n.parent?.path || '(top)';
/** Names of calls that change something on the server, as far as a name can tell. */
const WRITE = /^(save|send|submit|pay|charge|book|confirm|reserve|create|add|update|edit|change|delete|remove|cancel|withdraw|resend|invite|transfer|publish|post|put|upload|push|sync|order|sign(?!in|out)|approve|reject)/i;

/** Runs f once for every way its conditions can turn out. */
function outcomes(f, most = 512) {
  const all = []; const plan = [];
  for (;;) {
    let i = 0; const memo = new Map(), taken = [], fired = new Set(), ask = (key) => { if (memo.has(key)) return memo.get(key); if (i === plan.length) plan.push(true); const v = plan[i++]; memo.set(key, v); return v; };
    const holds = (edge, age) => { if (fired.has(edge)) return false; const key = `${edge.guard}@${age}`, known = memo.has(key), v = ask(key); if (!known) taken.push([edge.guard, v]); return v; };
    // An "always" without a target runs its actions; whether they changed anything is one more thing that cannot be seen from here.
    const did = (log) => { const own = log.filter((l) => l.edge?.stays && l.edge.event === 'always').map((l) => l.edge); if (!own.length || own.some((e) => fired.has(e) || !e.actions.length)) return false; for (const e of own) fired.add(e); return ask(`changed ${fired.size}`); };
    let got; try { got = { at: f(holds, { did }) }; } catch (e) { if (e.code !== LOOP) throw e; got = { loop: e }; } all.push({ ...got, given: taken });
    plan.length = i; while (plan.length && !plan.at(-1)) plan.pop(); if (!plan.length) return all; if (all.length >= most) return Object.assign(all, { cut: true }); plan[plan.length - 1] = false;
  }
}

/** Every place a flow can be in, and the steps between them. Stops at `limit` places or `work` tries, and says so (`cut`). */
export function explore(model, { limit = 3000, work = 40_000 } = {}) {
  const tried = new Set(), passed = new Set(), pass = (log) => { for (const l of log) if (l.enter) passed.add(l.enter); }, places = new Map(), steps = [], loops = [], used = new Set(); let cut = false; const queue = [];
  const mark = (at) => `${at.key}${[...at.memory].map(([k, v]) => ` ~${k}=${v.map((n) => n.path).join(',')}`).join('')}`;
  const meet = (at) => { const id = mark(at); if (!places.has(id)) { if (places.size >= limit) { cut = true; return null; } const p = { id, at, key: at.key, ended: at.ended, out: [], from: null }; places.set(id, p); queue.push(p); } return places.get(id); };
  const starts = [], ways = (f) => { const all = outcomes(f); work -= all.length; if (all.cut) cut = true; return all; }; for (const o of ways((h, by) => first(model, h, by))) { if (o.loop) { loops.push(o.loop); pass(o.loop.log); } else { pass(o.at.log); const p = meet(o.at); if (p && !starts.includes(p)) starts.push(p); } }
  for (let p; (p = queue.shift());) {
    if (work < 0) { cut = true; break; } if (p.ended) continue; const calls = [...p.at.active].flatMap((n) => n.calls.flatMap((c) => [c.done, c.fail]));
    for (const event of new Set([...events(p.at), ...calls])) {
      if (event.startsWith('end@')) continue;
      const near = new Set(); for (const o of ways((h, by) => react(p.at, event, h, by))) { if (o.loop) { loops.push(o.loop); pass(o.loop.log); for (const l of o.loop.log) if (l.edge) used.add(l.edge); continue; } if (!o.at) continue; pass(o.at.log); for (const e of o.at.edges) used.add(e); const to = meet(o.at); if (!to) continue; const step = { from: p, to, event, edges: o.at.edges, given: o.given }; if (!near.has(to) || step.edges.some((e) => !tried.has(e))) { near.add(to); for (const e of step.edges) tried.add(e); p.out.push(step); steps.push(step); if (!starts.includes(to)) to.from ??= step; } }
    }
  }
  return { model, places: [...places.values()], starts, steps, loops, passed, used, cut };
}
const up = (n, f) => { for (let p = n; p; p = p.parent) { const v = f(p); if (v !== undefined && v !== false && v !== null) return v; } return undefined; };
const meta = (n, key) => up(n, (p) => p.def.meta?.[key]);
const seenAt = (place) => place.key.split(' + ').map((k) => meta(place.byPath.get(k), 'sees')).filter(Boolean);

/** A definition → { id, states, places, steps, findings: [{ rule, level, at, say, why }], allowed, cut }. */
export function check(definition, options = {}) {
  const model = read(definition), found = [], allowed = [];
  const add = (rule, node, text) => { const at = typeof node === 'string' ? node : name(node), reason = typeof node === 'string' ? definition?.meta?.allow?.[rule] : up(node, (p) => p.def.meta?.allow?.[rule]); const f = { rule, level: RULES[rule].level, at, say: text, why: RULES[rule].why }; if (typeof reason === 'string' && reason.trim() && rule !== 'broken') { if (!allowed.some((x) => x.rule === rule && x.at === at)) allowed.push({ ...f, reason }); } else if (!found.some((x) => x.rule === rule && x.at === at && x.say === text)) found.push(f); };
  for (const f of model.faults) add('broken', f.at, f.say); if (model.faults.length) return { id: model.id, states: model.nodes.size, places: 0, steps: 0, findings: found, allowed, cut: false };
  const map = explore(model, options), byPath = model.nodes, active = new Set(map.places.flatMap((p) => [...p.at.active])); for (const p of map.places) p.byPath = byPath;
  const nodes = [...model.nodes.values()].filter((n) => n.parent && n.kind !== 'history');

  // Two different conditions in one round are taken to exclude each other, as "has some" and "has none" do.
  for (const l of map.loops) if (l.conditions.length < 2) add(l.conditions.length ? 'may-loop' : 'loop', byPath.get(l.at) || l.at, l.conditions.length ? `${l.message} It does while ${l.conditions[0]} holds.` : l.message);
  if (!map.cut) for (const n of nodes) if (!map.passed.has(n) && (map.passed.has(n.parent) || !n.parent.parent)) add('unreachable', n, 'No arrow leads here from the start.');
  for (const n of [model.root, ...nodes]) for (const edges of [...n.on.values(), n.always]) { const wall = edges.findIndex((e) => !e.guard); edges.forEach((e, i) => { if (wall >= 0 && i > wall) add('shadowed', n, `${say(e.event)} has an arrow${e.to[0] ? ` to ${e.to[0].path}` : ''} that is never used: the one before it has no condition.`); }); }

  // Places nothing leads out of, and parts of the flow that never lead home
  const back = new Map(map.places.map((p) => [p, []])); for (const s of map.steps) back.get(s.to).push(s.from);
  const home = new Set(map.places.filter((p) => p.ended || map.starts.includes(p) || [...p.at.active].some((n) => list(n.def.tags).includes('home')))); const walk = [...home]; for (let p; (p = walk.pop());) for (const q of back.get(p)) if (!home.has(q)) { home.add(q); walk.push(q); }
  const lost = map.places.filter((p) => !home.has(p)), leads = (p) => p.out.some((s) => s.to !== p);
  for (const p of map.places) if (!map.cut && !p.ended && !leads(p) && map.places.length > 1) add('stuck', byPath.get(p.key) || p.key, 'Nothing leads out of here, and it is not marked as an end ("type": "final").');
  const caught = map.cut ? [] : lost.filter(leads); if (caught.length) add('trap', byPath.get(caught[0].key) || caught[0].key, `Once here, there is no way back to the start or to an end: ${some([...new Set(caught.map((p) => p.key))])}. Mark a place to return to with the tag "home", or add the way back.`);

  // Calls: what comes back, when it does not, and who may stop it
  const person = (n) => { const out = []; for (let p = n; p; p = p.parent) for (const [event, edges] of p.on) if (!own(event)) for (const e of edges) if (e.to.some((t) => t !== n && !(function inside(x) { for (; x; x = x.parent) if (x === n) return true; return false; })(t))) out.push(e); return out; };
  const failing = new Set();
  for (const n of [model.root, ...nodes]) for (const c of n.calls) if (!c.answers && !c.fails) add('watch', n, `${c.src} has neither "onDone" nor "onError". If it answers once, say what follows. If it keeps watching, say what is shown when it breaks off.`);
  for (const n of [model.root, ...nodes]) if (n.calls.some((c) => c.answers) && (active.has(n) || map.cut)) {
    const asks = n.calls.filter((c) => c.answers), called = and(asks.map((c) => c.src)), writes = n.def.meta?.writes ?? (asks.some((c) => WRITE.test(c.src)) ? null : false);
    const limit = up(n, (p) => p.after.length > 0), timeouts = []; for (let p = n; p; p = p.parent) for (const t of p.after) timeouts.push(...p.on.get(t.event).flatMap((e) => e.to));
    for (const c of asks) {
      if (!c.fails) add('no-failure', n, `${c.src} can fail, and nothing says what happens then ("onError").`);
      const fails = n.on.get(c.fail).flatMap((e) => e.to); for (const t of fails) failing.add(t); for (const t of timeouts) failing.add(t);
      if (writes !== false) for (const t of timeouts) if (fails.includes(t) && !t.calls.length) add('unknown', n, `A failure of ${c.src} and a wait that is too long both lead to ${t.path}. After the wait the truth is not known: look it up, or say so.`); else for (const q of t.calls) { const blind = [...t.on.get(q.fail), ...t.after.flatMap((a) => t.on.get(a.event))].flatMap((e) => e.to).find((x) => fails.includes(x)); if (blind) add('unknown', t, `${q.src} looks up what became of ${c.src}. When that fails too, it leads to ${blind.path}, as if the answer had been no.`); }
      for (const t of new Set(n.on.get(c.fail).filter((e) => !e.guard).flatMap((e) => e.to))) if (!map.cut && active.has(t) && !nodes.some((m) => m.calls.some((k) => k.src === c.src) && goes(map, t, m))) add('no-retry', t, `${c.src} failed, and no step from here leads to trying it again.`);
    }
    if (!limit) add('no-limit', n, `It waits for ${called} as long as it takes. Say what happens after a while ("after").`);
    if (!person(n).length) add('no-cancel', n, `Nobody can leave while ${called} runs.`);
    if (writes) for (const e of person(n)) if (!e.to.some((t) => t.calls.length)) add('dropped', n, `${say(e.event)} leaves while ${called} is on its way. Stay until it answers, look it up afterwards, or say why it does not matter.`);
    if (writes === true || writes === null) add('repeat', n, `${called} ${writes ? 'writes' : 'sounds as if it changes something'}. Say in "writes" why sending it twice is safe${writes ? '' : ', or put false there'}.`);
    for (const [event, edges] of n.on) if (!own(event)) for (const e of edges) if (e.to.includes(n) && !e.reenter) add('not-again', n, `${event} leads back here without "reenter": the call is not made again.`);
  }
  for (const n of failing) if (active.has(n) && n.kind !== 'final' && !meta(n, 'says') && !meta(n, 'focus')) add('silent', n, 'Reached after a failure or a long wait, and nothing is said or focused ("says", "focus").');

  // Conditions with no way out, and answers that depend on where nobody can see they are
  for (const n of [model.root, ...nodes]) for (const [event, edges] of n.on) if (edges.length && edges.every((e) => e.guard) && !own(event) && !up(n.parent, (p) => p.on.get(event)?.some((e) => !e.guard)) && active.has(n)) add('no-fallback', n, `${event} counts only if ${and([...new Set(edges.map((e) => e.guard))])}. Say what happens otherwise.`);
  for (const n of nodes) if (['compound', 'parallel'].includes(n.kind) ? false : active.has(n) && !meta(n, 'sees')) add('unseen', n, 'Say what the person sees ("meta": { "sees": "…" }).');
  const faces = new Map(); for (const p of map.places) { const face = seenAt(p).join(' / '); if (face) faces.set(face, [...(faces.get(face) || []), p]); }
  for (const [face, group] of faces) {
    const answers = new Map(); let told = false;
    for (const p of group) { const mine = new Map(); for (const step of p.out) if (!own(step.event)) mine.set(step.event, (mine.get(step.event) || new Set()).add(seenAt(step.to).join(' / '))); for (const [event, set] of mine) { const all = [...set].sort().join('|'), was = answers.get(event); if (!was) answers.set(event, { all, p }); else if (was.all !== all && was.p.key !== p.key && !told) { told = true; add('same-face', byPath.get(was.p.key) || was.p.key, `It looks the same as ${p.key} ("${face}"), and ${event} does something else there.`); } } }
  }

  const never = list(definition.meta?.never); for (const set of never.length && never.every((x) => typeof x === 'string') ? [never] : never) { for (const s of list(set)) if (!byPath.has(s)) add('broken', '(top)', `"never" names ${s}, which is not there.`); const p = map.places.find((q) => list(set).every((s) => [...q.at.active].some((n) => n.path === s))); if (p && list(set).length > 1) add('never', p.key, `${and(list(set))} are true together. The way there: ${way(p).map((s) => say(s.event)).join(', ') || 'from the start'}.`); }
  for (const p of map.places) if ([...p.at.active].some((n) => (n.parent && !p.at.active.has(n.parent)) || (n.kind === 'compound' && n.children.filter((c) => p.at.active.has(c)).length > 1))) add('clash', p.key, `These cannot be true together, and ${p.from ? say(p.from.event) : 'the start'} makes them so: two arrows answer it and pull to different places.`);

  const order = Object.keys(RULES); found.sort((a, b) => (a.level === b.level ? order.indexOf(a.rule) - order.indexOf(b.rule) : a.level === 'must' ? -1 : 1));
  return { id: model.id, states: nodes.length, places: map.places.length, steps: map.steps.length, findings: found, allowed, cut: map.cut };
}
/** Is there a way from one state to another that does not pass the start? A person's steps, or what follows by itself. */
function goes(map, from, to) { const seen = new Set(map.places.filter((p) => p.at.active.has(from))), walk = [...seen]; for (let p; (p = walk.shift());) { if (p.at.active.has(to)) return true; if (map.starts.includes(p) && !p.at.active.has(from)) continue; for (const s of p.out) if (!seen.has(s.to)) { seen.add(s.to); walk.push(s.to); } } return false; }
const way = (place) => { const out = []; const seen = new Set(); for (let s = place.from; s && !seen.has(s.from); s = s.from.from) { seen.add(s.to); out.unshift(s); } return out; };

/** The walks that use every arrow that can be used: always to the nearest one not used yet, and from the start again after about twelve steps, so that one failure does not hide the rest. */
export function paths(definition, { sneak = false, longest = 12, ...options } = {}) {
  const model = read(definition); if (model.faults.length) throw usage(`${model.id || 'The flow'} cannot be read: ${model.faults[0].at}: ${model.faults[0].say}`);
  const map = explore(model, options); for (const p of map.places) p.byPath = model.nodes;
  const left = new Set(map.steps.flatMap((s) => s.edges)), all = left.size, walks = [], shown = (p) => ({ states: p.key.split(' + '), sees: seenAt(p) });
  const nearest = (from) => { const seen = new Map([[from, null]]), q = [from]; for (let p; (p = q.shift());) for (const s of p.out) { if (s.edges.some((e) => left.has(e))) { const out = [s]; for (let k = seen.get(p); k; k = seen.get(k.from)) out.unshift(k); return out; } if (!seen.has(s.to)) { seen.set(s.to, s); q.push(s.to); } } return null; };
  const line = (s) => ({ event: s.event, do: say(s.event), given: s.given.map(([g, v]) => (v ? g : `not ${g}`)), then: shown(s.to) });
  while (left.size) { let begun = false; for (const start of map.starts) { let at = start; const steps = []; for (let more; steps.length < longest && (more = nearest(at)); at = more.at(-1).to) for (const s of more) { for (const e of s.edges) left.delete(e); steps.push(s); } if (steps.length) { walks.push({ start: shown(start), steps: steps.map(line) }); begun = true; } } if (!begun) break; }
  const spare = model.edges.filter((e) => !map.used.has(e)), out = { id: model.id, arrows: all, of: model.edges.length, cut: map.cut, unused: map.cut ? [] : spare.map((e) => `${e.from.path || '(top)'}: ${say(e.event)}`), walks, steps: walks.reduce((n, w) => n + w.steps.length, 0) };
  if (sneak) { const hears = [...new Set(model.edges.map((e) => e.event).filter((e) => !own(e) && e !== '*'))], told = new Set(); out.sneak = []; for (const p of map.places) if (!p.ended && !told.has(p.key)) { told.add(p.key); const deaf = p.out.some((s) => s.event === '*') ? [] : hears.filter((e) => !p.out.some((s) => s.event === e)); if (deaf.length) out.sneak.push({ at: shown(p), by: way(p).map(line).map((s) => s.do), send: deaf }); } }
  return out;
}

/** States down, events across. '' is a hole: the event means nothing there, and nobody has said so. An event with an empty arrow ({}) counts as said. */
export function gaps(definition) {
  const model = read(definition); if (model.faults.length) throw usage(`${model.id || 'The flow'} cannot be read: ${model.faults[0].at}: ${model.faults[0].say}`);
  const across = [...new Set(model.edges.map((e) => e.event).filter((e) => !own(e) && e !== '*'))], rows = [...model.nodes.values()].filter((n) => n.kind === 'atomic').map((n) => ({ state: n.path, cells: across.map((event) => up(n, (p) => { const e = p.on.get(event) || p.on.get('*'); return e?.length ? (e.every((x) => x.stays && !x.actions.length) ? 'ignored' : some([...new Set(e.map((x) => (x.stays ? 'stays' : x.to.map((t) => t.path).join('+'))))], 2)) : undefined; }) || '') }));
  return { id: model.id, events: across, rows, holes: rows.reduce((n, r) => n + r.cells.filter((c) => !c).length, 0) };
}

/** Mermaid text. */
export function draw(definition) {
  const model = read(definition); if (model.faults.length) throw usage(`${model.id || 'The flow'} cannot be read: ${model.faults[0].at}: ${model.faults[0].say}`);
  const id = (n) => `s${n.order}`, out = ['stateDiagram-v2'], clean = (t) => t.replace(/[:;#"\n]/g, ' ').replace(/\s+/g, ' ').trim();
  const tell = (n, pad) => { for (const c of n.children) { out.push(`${pad}state "${clean(c.kind === 'history' ? 'as it was' : c.key)}" as ${id(c)}`); if (c.children.length) { out.push(`${pad}state ${id(c)} {`); if (c.kind === 'parallel') c.children.forEach((r, i) => { if (i) out.push(`${pad}  --`); tell({ children: [r] }, `${pad}  `); }); else { out.push(`${pad}  [*] --> ${id(c.initial)}`); tell(c, `${pad}  `); } out.push(`${pad}}`); } if (c.kind === 'final') out.push(`${pad}${id(c)} --> [*]`); } };
  if (model.root.kind === 'compound') out.push(`  [*] --> ${id(model.root.initial)}`); tell(model.root, '  ');
  for (const e of model.edges) for (const t of e.to) { const label = `${clean(say(e.event))}${e.guard ? ` [${clean(e.guard)}]` : ''}`; for (const from of e.from.parent ? [e.from] : e.from.children.filter((c) => c !== t && !['final', 'history'].includes(c.kind))) if (t.parent) out.push(`  ${id(from)} --> ${id(t)} : ${label}`); }
  return `${out.join('\n')}\n`;
}

const esc = (t) => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** A page with one card for each state: the list of pictures to draw, before any is drawn. */
export function sheet(definition) {
  const report = check(definition), model = read(definition); if (model.faults.length) throw usage(`${model.id || 'The flow'} cannot be read: ${model.faults[0].at}: ${model.faults[0].say}`);
  const map = explore(model), order = new Map(); for (const p of map.places) for (const k of p.key.split(' + ')) if (!order.has(k)) order.set(k, order.size);
  const cards = [...order.keys()].map((k) => model.nodes.get(k)), bad = (n) => report.findings.filter((f) => f.at === n.path);
  const kindOf = (n) => (n.kind === 'final' ? 'The end' : n === cards[0] ? 'The start' : up(n, (p) => p.calls.length > 0) ? 'Waiting' : [...model.edges].some((e) => e.to.includes(n) && /^(fail|after)/.test(e.event)) ? 'Trouble' : '');
  const ways = (n) => { const out = []; for (let p = n; p; p = p.parent) for (const edges of p.on.values()) for (const e of edges) if (e.to.length) out.push(e); return out; }, no = (n) => String(order.get(n.path) + 1);
  const card = (n) => `<article id="s${no(n)}"${kindOf(n) === 'Trouble' ? ' class="trouble"' : ''}><header><b>${no(n)}</b><h2>${esc(n.path)}</h2><small>${esc(kindOf(n))}</small></header>
<p class="sees">${meta(n, 'sees') ? esc(meta(n, 'sees')) : '<em>Nobody has said what is seen here.</em>'}</p>
<dl>${meta(n, 'says') ? `<dt>Said aloud</dt><dd>${esc(meta(n, 'says'))}</dd>` : ''}${meta(n, 'focus') ? `<dt>Focus goes to</dt><dd><code>${esc(meta(n, 'focus'))}</code></dd>` : ''}${meta(n, 'writes') ? `<dt>Safe to repeat</dt><dd>${esc(meta(n, 'writes') === true ? 'not said' : meta(n, 'writes'))}</dd>` : ''}</dl>
${ways(n).length ? `<ul>${ways(n).map((e) => `<li><span>${esc(say(e.event))}${e.guard ? ` <i>if ${esc(e.guard)}</i>` : ''}</span> ${e.to.map((t) => (order.has(t.path) ? `<a href="#s${no(t)}">${no(t)} ${esc(t.path)}</a>` : esc(t.path))).join(', ')}</li>`).join('')}</ul>` : ''}${bad(n).map((f) => `<p class="fault"><strong>${f.level === 'must' ? 'Must be fixed.' : 'Look at this.'}</strong> ${esc(f.say)}</p>`).join('')}</article>`;
  const must = report.findings.filter((f) => f.level === 'must').length, above = report.findings.filter((f) => !order.has(f.at)), title = definition.description || model.id;
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(model.id)}: every state</title>
<style>:root{color-scheme:light dark;--g:light-dark(#f3f1ea,#171a18);--p:light-dark(#fffefa,#202522);--i:light-dark(#1c211d,#ecefe9);--q:light-dark(#59625b,#a5b0a8);--l:light-dark(#d5d3c8,#3a423d);--t:light-dark(#a4320f,#ffab8a);--a:light-dark(#0c5a4a,#86d8c2)}
*{box-sizing:border-box}body{margin:0;background:var(--g);color:var(--i);font:1rem/1.5 system-ui,sans-serif;padding:clamp(1.25rem,4vw,3.5rem)}h1{font-size:clamp(2rem,6vw,3.75rem);line-height:1.05;letter-spacing:-.02em;margin:0 0 .75rem;max-width:18ch;text-wrap:balance}body>p{max-width:60ch;color:var(--q);margin:0 0 2.5rem}
section{max-width:70ch;margin:0 0 2rem}main{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,19rem),1fr));gap:1rem;align-items:start}article{background:var(--p);border:1px solid var(--l);border-radius:.375rem;padding:1.125rem 1.25rem 1.25rem;scroll-margin:1rem}article:target{outline:3px solid var(--a);outline-offset:2px}.trouble{border-top:4px solid var(--t)}
header{display:flex;gap:.625rem;align-items:baseline}header b{color:var(--q);font-variant-numeric:tabular-nums}h2{font-size:1.0625rem;margin:0;flex:1;overflow-wrap:anywhere}small{color:var(--q);font-size:.875rem}.trouble small{color:var(--t)}.sees{font-size:1.1875rem;line-height:1.35;margin:.75rem 0;text-wrap:pretty}dl{margin:0;font-size:.9375rem}dt{color:var(--q)}dd{margin:0 0 .5rem}
ul{list-style:none;margin:.75rem 0 0;padding:.5rem 0 0;border-top:1px solid var(--l);font-size:.9375rem}li{display:flex;justify-content:space-between;gap:1rem;padding:.1875rem 0}li i{color:var(--q)}a{color:var(--a);text-align:right;min-height:1.5rem}.fault{margin:.75rem 0 0;font-size:.9375rem;color:var(--t)}@media print{body{padding:0}article{break-inside:avoid}}</style>
<h1>${esc(title)}</h1><p>${cards.length} states, each a picture somebody has to draw. ${must ? `${must} thing${must === 1 ? '' : 's'} must be fixed first.` : report.findings.length ? `Nothing stops the work; ${report.findings.length} to look at.` : 'The flow holds together.'}</p>${above.length ? `<section>${above.map((f) => `<p class="fault"><strong>${esc(f.at)}: ${f.level === 'must' ? 'must be fixed.' : 'look at this.'}</strong> ${esc(f.say)}</p>`).join('')}</section>` : ''}<main>${cards.map(card).join('\n')}</main></html>\n`;
}

/** The flows to start from. */
export const kinds = () => readdirSync(FLOWS).filter((f) => f.endsWith('.json')).sort().map((f) => { const d = JSON.parse(readFileSync(join(FLOWS, f), 'utf8')); return { id: basename(f, '.json'), for: d.description }; });
export function kind(id) { const f = join(FLOWS, `${id}.json`); if (!/^[a-z-]+$/.test(id || '') || !existsSync(f)) throw usage(`There is no flow called "${id ?? ''}". There are: ${kinds().map((k) => k.id).join(', ')}.`); return readFileSync(f, 'utf8'); }

/** "flows/*.json" where the shell did not open it, as on Windows. */
const spread = (file) => { const name = basename(file), at = dirname(file); if (!name.includes('*') || existsSync(file)) return [file]; const is = new RegExp(`^${name.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')}$`), found = existsSync(at) ? readdirSync(at).filter((f) => is.test(f)).sort().map((f) => join(at, f)) : []; if (!found.length) throw usage(`Nothing is called ${file}.`); return found; };
const open = (file) => { if (!existsSync(file)) throw usage(`No such file: ${file}`); try { return JSON.parse(readFileSync(file, 'utf8')); } catch (e) { throw usage(`${file} is not valid JSON: ${e.message}`); } };
const isMain = () => { try { return import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href; } catch { return false; } };
if (isMain()) {
  const argv = process.argv.slice(2), flag = (n) => { const i = argv.indexOf(`--${n}`); return i >= 0 && !!argv.splice(i, 1); }, take = (n) => { const i = argv.indexOf(`--${n}`); return i >= 0 ? argv.splice(i, 2)[1] : undefined; };
  try {
    const json = flag('json'), help = flag('help'), force = flag('force'), sneak = flag('sneak'), out = take('out'), odd = argv.find((a) => a.startsWith('--')); if (odd) throw usage(`${odd} is not an option of this command.`);
    const [verb, ...rest] = argv; let data, text, bad = false;
    if (!verb || help) { text = readFileSync(fileURLToPath(import.meta.url), 'utf8').match(/\/\*\*([\s\S]*?)\*\//)[1].replace(/^ \* ?/gm, '').trim(); if (!help) process.exitCode = 2; } else if (verb === 'list') { data = kinds(); text = data.map((k) => `  ${k.id.padEnd(9)} ${k.for}`).join('\n'); } else if (verb === 'new') { text = kind(rest[0]).trimEnd(); data = JSON.parse(text); } else {
      if (!['check', 'paths', 'gaps', 'draw', 'sheet'].includes(verb)) throw usage(`"${verb}" is not one of: list, new, check, paths, gaps, draw, sheet.`);
      if (!rest.length) throw usage(`Name the file: sn states ${verb} save.json`); if (verb !== 'check' && rest.length > 1) throw usage(`${verb} takes one file.`);
      if (verb === 'check') {
        const all = rest.flatMap(spread).map((file) => ({ file, ...check(open(file)) })); data = all.length === 1 ? all[0] : all; bad = all.some((r) => r.findings.some((f) => f.level === 'must'));
        text = all.map((r) => { const must = r.findings.filter((f) => f.level === 'must'), should = r.findings.filter((f) => f.level !== 'must'), show = (l) => { const by = new Map(); for (const f of l) { const said = by.get(f.rule) || by.set(f.rule, new Map()).get(f.rule); said.set(f.say, [...(said.get(f.say) || []), f.at]); } return [...by].map(([rule, said]) => `  ${rule}: ${RULES[rule].why}\n${[...said].map(([what, at]) => `    ${some(at, 8)}: ${what}`).join('\n')}`).join('\n'); }; return `${r.file}: ${r.states} states, ${r.places} places it can be in, ${r.steps} steps between them.${r.cut ? '\nThat is not all of it: it is too large to walk through completely, so what cannot be reached or left is not judged. Check its parallel parts as files of their own.' : ''}\n${must.length ? `\nMust be fixed\n${show(must)}\n` : ''}${should.length ? `\nShould be, or say why not ("allow")\n${show(should)}\n` : ''}${r.allowed.length ? `\nAccepted\n${r.allowed.map((f) => `  ${f.at}: ${f.rule}, because ${f.reason}`).join('\n')}\n` : ''}${r.findings.length ? '' : '\nIt holds together. Now walk it: sn states paths, and draw every state: sn states sheet.\n'}`; }).join('\n').trimEnd();
      } else if (verb === 'paths') { const r = data = paths(open(rest[0]), { sneak }); text = `${r.walks.length} walk${r.walks.length === 1 ? '' : 's'}, ${r.steps} steps, ${r.arrows === r.of ? `all ${r.of}` : `${r.arrows} of ${r.of}`} arrows.${r.cut ? ' The flow is too large to walk completely, so the rest was not looked at: make files of its parallel parts.' : r.unused.length ? ` Never used: ${some(r.unused)}.` : ''}\n\n${r.walks.map((w, i) => `Walk ${i + 1}, from ${w.start.states.join(' + ')}\n${w.steps.map((s, k) => `  ${k + 1}. ${s.do}${s.given.length ? ` (${s.given.join(', ')})` : ''} → ${s.then.states.join(' + ')}${s.then.sees.length ? `: ${s.then.sees.join(' / ')}` : ''}`).join('\n')}`).join('\n\n')}${r.sneak ? `\n\nWhere nothing may change\n${r.sneak.map((s) => `  ${s.at.states.join(' + ')}: ${s.send.join(', ')}`).join('\n')}` : ''}`; } else if (verb === 'gaps') {
        const r = data = gaps(open(rest[0])), w = r.events.map((e, i) => Math.max(e.length, ...r.rows.map((x) => (x.cells[i] || '·').length))), first = Math.max(5, ...r.rows.map((x) => x.state.length)); text = `${'state'.padEnd(first)}  ${r.events.map((e, i) => e.padEnd(w[i])).join('  ')}\n${r.rows.map((x) => `${x.state.padEnd(first)}  ${x.cells.map((c, i) => (c || '·').padEnd(w[i])).join('  ')}`.trimEnd()).join('\n')}\n\n${r.holes} holes (·). An event that means nothing should be out of reach there: hide its control, or say why it is off.`;
      } else if (verb === 'draw') { text = draw(open(rest[0])).trimEnd(); data = { mermaid: text }; } else { text = sheet(open(rest[0])).trimEnd(); data = { html: text }; if (!out && !json) throw usage('Say where to write the page: --out states.html'); }
    }
    if (out) { if (existsSync(out) && !force) throw usage(`${out} is already there. Add --force to write over it.`); if (!existsSync(dirname(out))) throw usage(`There is no folder ${dirname(out)}.`); writeFileSync(out, `${json && data && !data.html && !data.mermaid && verb !== 'new' ? JSON.stringify(data, null, 2) : text}\n`); console.log(json ? JSON.stringify({ wrote: out }) : `Wrote ${out}`); } else console.log(json && data ? JSON.stringify(data, null, 2) : text); if (bad) process.exitCode = 1;
  } catch (e) { if (e.code !== 'EUSAGE') throw e; console.error(e.message); process.exitCode = 2; }
}
