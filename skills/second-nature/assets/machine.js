/**
 * second-nature · machine.js
 *
 * One flow, written once as data: the same file is checked before a screen is drawn (scripts/states.mjs) and then runs the screen.
 * Both use the step function below, so what was checked is what runs. No dependencies, no build step.
 *
 *   import { flow, bind } from './machine.js';
 *   const save = flow(definition, { calls: { save: ({ context, signal }) => fetch('/note', { method: 'PUT', body: context.text, signal }) } });
 *   save.listen((now) => console.log(now.states, now.sees));
 *   save.send('SAVE');                       true when the event meant something here; null when sent from inside an action, to be done next
 *   bind(document.querySelector('#note'), save);
 *
 * The definition is JSON in the shape XState 5 reads (a part of it), so a project that has XState can use the file as it is:
 *   { id, initial, context, states: { name: {
 *       on: { EVENT: 'target' | { target, guard, actions, reenter } | [ … ] },
 *       invoke: { src, id, onDone, onError },  after: { 8000: 'slow' } (or a name from `delays`),  always: [ … ],  onDone: …,
 *       type: 'parallel' | 'final' | 'history', initial, states, entry, exit, tags,
 *       meta: { sees, says, focus } } } }
 *   target: a neighbour ('saved'), a child ('.editing'), a path ('form.editing') or an id ('#note.saved').
 *   meta.sees   what the person sees, in words        meta.says   what a screen reader is told on arrival
 *   meta.focus  a selector that gets the focus on arrival
 *
 * Not read: guards written as functions inside the file, wildcards inside names ('mouse.*'), actors that are not calls.
 *
 * bind(root, flow): data-send="EVENT" on a control sends it; data-when="saving failed" on any element shows it only then;
 * root gets data-state and, while a call runs, aria-busy. An element with role="status" inside root is given meta.says.
 * When the control in use is hidden, the focus goes to root and is not lost.
 *
 * Exports: read, first, react, events, flow, bind, LOOP.
 */

const list = (v) => (v === undefined || v === null ? [] : Array.isArray(v) ? v : [v]);
const KEYS = new Set(['id', 'type', 'initial', 'states', 'on', 'always', 'after', 'invoke', 'onDone', 'entry', 'exit', 'tags', 'meta', 'history', 'target', 'context', 'description', 'output', 'version', '$schema']);
const nameOf = (v) => (typeof v === 'string' ? v : v && typeof v === 'object' && typeof v.type === 'string' ? v.type : null);
export const LOOP = 'ELOOP';

/* ── Reading ───────────────────────────────────────────────────────────── */

/** A definition → { id, root, nodes (by path, in the order written), edges, faults }. Never throws for a wrong definition: it says what is wrong. */
export function read(definition) {
  const faults = [], nodes = new Map(), edges = [], ids = new Map(), wrong = (at, say) => faults.push({ at: at || '(top)', say });
  if (!definition || typeof definition !== 'object' || Array.isArray(definition)) return { id: '', root: null, nodes, edges, faults: [{ at: '(top)', say: 'A flow is an object with "initial" and "states".' }] };

  const grow = (def, key, parent) => {
    const path = parent ? (parent.path ? `${parent.path}.${key}` : key) : '';
    const node = { path, key, parent, def: def && typeof def === 'object' ? def : {}, order: nodes.size, depth: parent ? parent.depth + 1 : 0, children: [], on: new Map(), always: [], after: [], calls: [], done: [] };
    if (!def || typeof def !== 'object' || Array.isArray(def)) wrong(path, 'A state is an object, even an empty one: {}.');
    for (const k of Object.keys(node.def)) if (!KEYS.has(k)) wrong(path, `"${k}" is not a word a state knows.`);
    nodes.set(path, node); if (node.def.id) { if (ids.has(node.def.id)) wrong(path, `The id "${node.def.id}" is used twice.`); ids.set(node.def.id, node); }
    if (/[.#\s]/.test(key || '')) wrong(path, `The name "${key}" may not hold a dot, a # or a space.`);
    const inner = node.def.states && typeof node.def.states === 'object' ? Object.entries(node.def.states) : [];
    node.kind = ['parallel', 'final', 'history'].includes(node.def.type) ? node.def.type : inner.length ? 'compound' : 'atomic';
    for (const [k, d] of inner) node.children.push(grow(d, k, node));
    return node;
  };
  const root = grow(definition, definition.id || 'flow', null);
  if (!root.children.length) { wrong('', 'There are no states.'); return { id: root.key, root, nodes, edges, faults }; }

  const down = (from, names) => names.reduce((n, k) => n && n.children.find((c) => c.key === k), from);
  const find = (node, target) => {
    if (typeof target !== 'string' || !target) return null;
    if (target[0] === '#') { const [id, ...rest] = target.slice(1).split('.'); return down(ids.get(id) || (id === root.key ? root : null), rest); }
    if (target[0] === '.') return down(node, target.slice(1).split('.'));
    return down(node.parent || node, target.split('.'));
  };
  const link = (node, raw, event) => list(raw).map((r, index) => {
    const e = typeof r === 'string' ? { target: r } : r && typeof r === 'object' ? r : {};
    if (r === null || !['string', 'object'].includes(typeof r)) wrong(node.path, `What follows ${event} cannot be read.`);
    const to = list(e.target).map((t) => { const n = find(node, t); if (!n) wrong(node.path, `${event} leads to "${t}", which is not there.`); return n; }).filter(Boolean);
    const guard = e.guard ?? e.cond ?? null, name = guard === null ? null : nameOf(guard); if (guard !== null && !name) wrong(node.path, `The guard on ${event} needs a name.`);
    const edge = { id: `${node.path || root.key} | ${event} | ${index}`, from: node, event, index, to, stays: !list(e.target).length, guard: guard === null ? null : guard === name ? name : JSON.stringify(guard), guardIs: guard, actions: list(e.actions), reenter: !!e.reenter, meta: e.meta || {} };
    edges.push(edge); return edge;
  });
  for (const node of nodes.values()) {
    const d = node.def;
    if (node.kind === 'compound') { node.initial = down(node, String(typeof d.initial === 'object' && d.initial ? d.initial.target : d.initial ?? '').replace(/^\./, '').split('.')); if (node.initial?.kind === 'history') { wrong(node.path, `It starts at "${d.initial}", which only remembers. Name a real state.`); node.initial = node.children.find((c) => c.kind !== 'history') || null; } if (!node.initial) { wrong(node.path, d.initial ? `It starts at "${d.initial}", which is not in it.` : 'It has states inside and no "initial".'); node.initial = node.children[0]; } }
    if (node.kind === 'atomic' && d.initial) wrong(node.path, `It starts at "${d.initial}" and has no states inside.`);
    if (node.kind === 'parallel' && !node.children.some((c) => c.kind !== 'history')) wrong(node.path, 'It is parallel and has no regions inside.');
    if (node.kind === 'final' && (d.on || d.after || d.always || d.invoke)) wrong(node.path, 'A final state is the end: nothing can follow from it.');
    if (node.kind === 'history') { node.deep = d.history === 'deep'; node.fallback = d.target ? find(node, d.target) : null; if (d.target && !node.fallback) wrong(node.path, `It falls back to "${d.target}", which is not there.`); if (node.fallback?.kind === 'history') wrong(node.path, 'It falls back to a state that only remembers. Name a real one.'); if (!d.target && node.parent?.kind === 'parallel') wrong(node.path, 'A history state beside parallel regions needs a "target" for the first visit.'); continue; }
    if (node.kind === 'final') continue;
    for (const [event, raw] of Object.entries(d.on || {})) node.on.set(event, link(node, raw, event));
    node.always = link(node, d.always, 'always');
    for (const [ms, raw] of Object.entries(d.after || {})) { if (!/^(\d+|[A-Za-z_]\w*)$/.test(ms)) { wrong(node.path, `"after" needs a number of milliseconds or the name of a delay, not "${ms}".`); continue; } const named = !/^\d/.test(ms), event = `after:${named ? ms : Number(ms)}@${node.path}`; node.after.push({ ms: named ? null : Number(ms), name: named ? ms : null, event }); node.on.set(event, link(node, raw, event)); }
    list(d.invoke).forEach((c, i) => {
      const src = c && nameOf(c.src); if (!src) { wrong(node.path, 'A call needs "src", its name.'); return; }
      const id = c.id || `${node.path || root.key}:${src}${i ? `:${i}` : ''}`, call = { id, src, node, done: `done:${id}`, fail: `fail:${id}`, answers: c.onDone !== undefined, fails: c.onError !== undefined };
      node.calls.push(call); node.on.set(call.done, link(node, c.onDone, call.done)); node.on.set(call.fail, link(node, c.onError, call.fail));
    });
    if (d.onDone !== undefined) node.on.set(`end@${node.path}`, link(node, d.onDone, `end@${node.path}`));
  }
  return { id: root.key, root, nodes, edges, faults };
}

/* ── One step ──────────────────────────────────────────────────────────── */

const under = (n, top) => { for (let p = n.parent; p; p = p.parent) if (p === top) return true; return false; };
const byOrder = (a, b) => a.order - b.order;
const rootOf = (n) => { while (n.parent) n = n.parent; return n; };
/** The innermost active states, in the order written. */
const leaves = (active) => [...active].filter((n) => n.kind !== 'compound' && n.kind !== 'parallel').sort(byOrder);

/** Where an edge lands. A history state stands for what was remembered, or for where it falls back to. */
const fallback = (h) => (h.fallback ? [h.fallback] : h.parent.kind === 'compound' ? [h.parent.initial] : h.parent.children.filter((c) => c.kind !== 'history'));
const landing = (edge, memory) => edge.to.flatMap((t) => (t.kind !== 'history' ? [t] : memory.get(t.path) || fallback(t)));
/** The state inside which an edge leaves and enters; null when it takes the whole flow with it. */
function scope(edge, memory) {
  const targets = landing(edge, memory); if (!edge.reenter && targets.every((t) => t === edge.from || under(t, edge.from))) return edge.from;
  const [head, ...others] = [...targets, edge.from]; for (let p = head.parent; p; p = p.parent) if (others.every((t) => under(t, p))) return p;
  return edge.reenter ? null : rootOf(edge.from);
}
function leaving(edge, active, memory) {
  if (edge.stays) return new Set();
  const top = scope(edge, memory), out = new Set([...active].filter((n) => !top || under(n, top))); if (edge.reenter && top === edge.from) out.add(top); return out;
}
/**
 * The edges that fire for an event. The innermost state answers first; where regions run side by side each may answer, and what
 * holds them answers only when none did (as XState 5; SCXML would ask it for each region). One edge never undoes another.
 */
function choose(active, event, holds, memory, eventless = false) {
  const found = [], own = (n) => (eventless ? n.always : [...(n.on.get(event) || []), ...(n.on.get('*') || [])]).find((e) => !e.guard || holds(e));
  if (eventless) { for (const leaf of leaves(active)) for (let n = leaf; n; n = n.parent) { const hit = own(n); if (hit) { if (!found.includes(hit)) found.push(hit); break; } } } else {
    const ask = (n) => { let some = false; for (const c of n.children) if (active.has(c) && ask(c)) some = true; if (some) return true; const hit = own(n); if (hit) found.push(hit); return !!hit; };
    ask(rootOf([...active][0]));
  }
  const kept = [];
  for (const e of found) {
    const mine = leaving(e, active, memory); let lost = false; const drop = [];
    for (const k of kept) if ([...leaving(k, active, memory)].some((n) => mine.has(n))) { if (under(e.from, k.from)) drop.push(k); else { lost = true; break; } }
    if (!lost) { for (const k of drop) kept.splice(kept.indexOf(k), 1); kept.push(e); }
  }
  return kept;
}
/** Every state an edge brings to life: the target, what it starts with, what holds it, and the regions beside it. */
function entering(edges, memory) {
  const enter = new Set(), regions = (n) => { for (const c of n.children) if (c.kind !== 'history' && ![...enter].some((x) => under(x, c))) { enter.add(c); down(c); } };
  const up = (n, top, whole = false) => { if (n === top) return; for (let p = n.parent; p && p !== top; p = p.parent) { enter.add(p); if (p.kind === 'parallel') regions(p); } if (whole && top?.kind === 'parallel') regions(top); };
  const down = (n) => {
    if (n.kind === 'history') { const to = memory.get(n.path) || fallback(n); for (const t of to) { enter.add(t); down(t); } for (const t of to) up(t, n.parent); } else if (n.kind === 'compound') { if (n.initial.kind !== 'history') enter.add(n.initial); down(n.initial); up(n.initial, n); } else if (n.kind === 'parallel') regions(n);
  };
  for (const e of edges) if (!e.stays) { const top = scope(e, memory); for (const t of e.to) { if (t.kind !== 'history' && (t !== e.from || t !== top || e.reenter)) enter.add(t); down(t); } for (const t of landing(e, memory)) up(t, top, true); }
  return [...enter].sort(byOrder);
}
const finished = (n, active) => (n.kind === 'final' ? active.has(n) : n.kind === 'compound' ? n.children.some((c) => c.kind === 'final' && active.has(c)) : n.kind === 'parallel' && n.children.every((c) => c.kind === 'history' || finished(c, active)));

/** Leaves, then enters. Pushes what must happen onto `log` and the ends reached onto `queue`. */
function move(edges, active, memory, log, queue) {
  const out = new Set(); for (const e of edges) for (const n of leaving(e, active, memory)) out.add(n);
  const kept = []; for (const n of out) for (const h of n.children) if (h.kind === 'history') kept.push([h.path, h.deep ? leaves(active).filter((x) => under(x, n)) : n.children.filter((c) => active.has(c))]);
  for (const [path, nodes] of kept) memory.set(path, nodes);
  for (const n of [...out].sort((a, b) => b.order - a.order)) { active.delete(n); log.push({ exit: n }); }
  for (const e of edges) log.push({ edge: e });
  enterAll(entering(edges, memory), active, log, queue);
}
function enterAll(nodes, active, log, queue) {
  const told = new Set();
  for (const n of nodes) {
    active.add(n); log.push({ enter: n }); if (n.kind !== 'final') continue;
    if (n.parent.kind === 'compound') queue.push(`end@${n.parent.path}`);
    for (let p = n.parent.kind === 'parallel' ? n.parent : n.parent.parent; p && p.kind === 'parallel' && !told.has(p) && finished(p, active); p = p.parent) { told.add(p); queue.push(`end@${p.path}`); }
  }
}
/**
 * Follows what needs no event (always, and the end of an inner flow) until it rests. `did` hears what happened after each small step,
 * so that actions have run before the next condition is asked, and answers whether they changed anything: an `always` without a target
 * that changed nothing is done. `most` is how many small steps are allowed; 0 means that no place may be passed twice.
 */
function rest(active, memory, log, queue, holds, { did = () => false, most = 0 } = {}) {
  const seen = new Set(), here = () => leaves(active).map((n) => n.path).join(' + '); let again = true;
  const age = () => log.filter((l) => (l.edge ? l.edge.actions.length : (l.enter || l.exit).def[l.enter ? 'entry' : 'exit'] !== undefined)).length;
  const round = (guarded) => { const last = log.filter((l) => l.edge).map((l) => l.edge), turn = last.slice(last.lastIndexOf(last.at(-1), -2) + 1); throw Object.assign(new Error(`It goes round and round without anybody doing anything: ${[...new Set(turn.map((e) => e.from.path || '(top)'))].join(', ')}.`), { code: LOOP, guarded, at: turn[0]?.from.path || '', conditions: [...new Set(turn.map((e) => e.guard).filter(Boolean))], log }); };
  for (let turn = 0; !finished(rootOf([...active][0]), active); turn++) {
    const now = age(); let asked = false, edges = again ? choose(active, '', (e) => { asked = true; return holds(e, now); }, memory, true) : []; if (turn > (most || 100)) round(asked);
    const free = edges.length > 0, moves = edges.some((e) => !e.stays); if (free && moves && !most) { if (seen.has(here())) round(asked); seen.add(here()); }
    while (!edges.length && queue.length) edges = choose(active, queue.shift(), (e) => holds(e, now), memory);
    if (!edges.length) return; const from = log.length; move(edges, active, memory, log, queue); const changed = did(log.slice(from)); again = !free || moves || !!changed;
  }
}
const pack = (active, memory, log) => ({ active, memory, log, key: leaves(active).map((n) => n.path).join(' + '), edges: log.filter((l) => l.edge).map((l) => l.edge), ended: finished(rootOf([...active][0]), active) });

/** Where a flow starts. holds(edge, age) answers a guard; `by` is { did, most }, see rest(). */
export function first(model, holds = () => true, by = {}) {
  const active = new Set(), memory = new Map(), log = [], queue = [];
  enterAll(entering([{ from: model.root, to: [model.root], reenter: true }], memory), active, log, queue); by.did?.(log.slice()); rest(active, memory, log, queue, holds, by); return pack(active, memory, log);
}
/** One event → the place after it, with everything that happened on the way; null when the event means nothing here. */
export function react(at, event, holds = () => true, by = {}) {
  const active = new Set(at.active), memory = new Map(at.memory), log = [], queue = [], edges = choose(active, event, (e) => holds(e, 0), memory);
  if (!edges.length) return null; move(edges, active, memory, log, queue); by.did?.(log.slice()); rest(active, memory, log, queue, holds, by); return pack(active, memory, log);
}
/** Every event that has an answer at this place, inner states first. */
export function events(at) {
  const out = new Set(); for (const leaf of leaves(at.active)) for (let n = leaf; n; n = n.parent) for (const [event, edges] of n.on) if (edges.length) out.add(event); return [...out];
}

/* ── Running ───────────────────────────────────────────────────────────── */

/**
 * A flow that runs. guards: { name: (context, event) => boolean }, actions: { name: (context, event) => changes or nothing },
 * calls: { name: ({ context, event, signal, send }) => promise }. One without "onDone" keeps watching: it calls send('EVENT') when something happens,
 * delays: { name: milliseconds, or (context, event) => milliseconds }. An action that throws undoes its step: the flow stays where it was.
 * An answer that comes after its state was left is ignored, and its signal aborted.
 */
export function flow(definition, { guards = {}, actions = {}, calls = {}, delays = {}, context = {}, clock = globalThis } = {}) {
  const model = read(definition); if (model.faults.length) throw new Error(`${model.id || 'This flow'} cannot run. ${model.faults.map((f) => `${f.at}: ${f.say}`).join(' ')}`);
  const missing = [...new Set(model.edges.filter((e) => e.guard && !guards[nameOf(e.guardIs)]).map((e) => nameOf(e.guardIs)))], silent = [...new Set([...model.nodes.values()].flatMap((n) => n.calls.map((c) => c.src)).filter((s) => !calls[s]))], late = [...new Set([...model.nodes.values()].flatMap((n) => n.after.map((t) => t.name)).filter((t) => t && delays[t] === undefined))];
  if (missing.length || silent.length || late.length) throw new Error(`${model.id} needs ${[missing.length && `guards: ${missing.join(', ')}`, silent.length && `calls: ${silent.join(', ')}`, late.length && `delays: ${late.join(', ')}`].filter(Boolean).join('; ')}.`);
  const hears = new Set(), live = new Map(), open = new Set(), queue = [], MOST = 1000; let data = { ...(definition.context || {}), ...context }, place, busy = true, stopped = false, now;
  const complain = (e) => (globalThis.reportError ? globalThis.reportError(e) : console.error(e));
  const act = (names, event) => { let changed = false; for (const a of names) { const f = actions[nameOf(a)], change = f && f(data, event, a); if (change && typeof change === 'object' && typeof change.then !== 'function') { data = { ...data, ...change }; changed = true; } } return changed; };
  /** Runs the actions of one small step, before the next condition is asked. */
  const did = (event) => (log) => { let changed = false; for (const l of log) if (act(l.edge ? l.edge.actions : list(l.exit ? l.exit.def.exit : l.enter.def.entry), event)) changed = true; return changed; };
  const seen = (came) => {
    const deep = (l) => [...l].sort((a, b) => b.depth - a.depth || a.order - b.order), own = (l, k) => deep(l).map((n) => n.def.meta?.[k]).find((v) => v !== undefined), all = place.active;
    return { states: leaves(all).map((n) => n.path), context: data, sees: own(all, 'sees'), says: own(came, 'says') ?? own(all, 'says'), focus: own(came, 'focus'), tags: [...new Set([...all].flatMap((n) => list(n.def.tags)))], waiting: open.size > 0, ended: place.ended };
  };
  const quiet = (n) => { for (const off of live.get(n) || []) off(); live.delete(n); };
  const later = (event) => { try { put(event); } catch (e) { complain(e); } };
  const wake = (n, event) => {
    const off = []; live.set(n, off); const current = () => !stopped && live.get(n) === off;
    for (const t of n.after) { const id = clock.setTimeout(() => current() && later({ type: t.event }), t.name ? (typeof delays[t.name] === 'function' ? delays[t.name](data, event) : delays[t.name]) : t.ms); off.push(() => clock.clearTimeout(id)); }
    for (const c of n.calls) {
      const stop = new AbortController(), mark = {}, end = () => open.delete(mark); if (c.answers) open.add(mark); off.push(() => { end(); stop.abort(); });
      new Promise((yes) => { yes(calls[c.src]({ context: data, event, signal: stop.signal, send: (type, more = {}) => (current() ? put({ ...more, type }) : false) })); }).then((output) => { if (current()) { end(); later({ type: c.done, output }); } }, (error) => { if (current()) { end(); later({ type: c.fail, error }); } });
    }
  };
  /** Nothing is kept of a step whose actions throw: the flow stays where it was, and the error goes to whoever sent the event. */
  const step = (event) => {
    const before = data, by = { did: did(event), most: MOST }, holds = (e) => !!guards[nameOf(e.guardIs)](data, event, e.guardIs); let next;
    try { next = place ? react(place, event.type, holds, by) : first(model, holds, by); if (next?.ended) for (const n of [...next.active].sort((a, b) => b.order - a.order)) act(list(n.def.exit), event); } catch (e) { data = before; throw e; }
    if (!next) return false; const was = place; place = next; const left = new Set(next.log.filter((l) => l.exit).map((l) => l.exit)), came = new Set(next.log.filter((l) => l.enter && next.active.has(l.enter)).map((l) => l.enter));
    for (const n of new Set([...left, ...came])) quiet(n); if (stopped) { place = was || next; return true; } if (next.ended) { stopped = true; for (const n of [...live.keys()]) quiet(n); } else for (const n of came) wake(n, event);
    now = seen(came); for (const f of [...hears]) try { f(now, event); } catch (e) { complain(e); } return true;
  };
  const drain = () => { let trouble = null; while (queue.length && !stopped) try { step(queue.shift()); } catch (e) { trouble ||= { e }; } queue.length = 0; busy = false; if (trouble) throw trouble.e; };
  /** true: it meant something. false: it did not. null: it came from inside another step and waits for its turn. */
  const put = (event) => { if (stopped) return false; if (busy) { queue.push(event); return null; } busy = true; let meant = false, trouble = null; try { meant = step(event); } catch (e) { trouble = { e }; } try { drain(); } catch (e) { trouble ||= { e }; } if (trouble) throw trouble.e; return meant; };
  const start = { type: 'start' }; try { step(start); } catch (e) { stopped = true; for (const n of [...live.keys()]) quiet(n); throw e; } drain();
  return {
    get now() { return now; },
    send: (event, more = {}) => put(typeof event === 'string' ? { ...more, type: event } : event),
    can: (type) => !stopped && choose(place.active, type, (e) => !!guards[nameOf(e.guardIs)](data, { type }, e.guardIs), place.memory).length > 0,
    is: (path) => [...place.active].some((n) => n.path === path),
    listen: (f) => { hears.add(f); return () => hears.delete(f); },
    stop: () => { stopped = true; for (const n of [...live.keys()]) quiet(n); hears.clear(); },
  };
}

/** Joins a running flow to a piece of a page. Returns a function that lets go. */
export function bind(root, f) {
  const paint = (now, event) => {
    const held = root.contains(document.activeElement) ? document.activeElement : null; root.dataset.state = now.states.join(' '); if (now.waiting) root.setAttribute('aria-busy', 'true'); else root.removeAttribute('aria-busy');
    for (const el of root.querySelectorAll('[data-when]')) el.hidden = !el.dataset.when.split(/\s+/).some((p) => f.is(p));
    const status = root.querySelector('[role="status"]'); if (status && event && status.textContent !== (now.says ?? '')) status.textContent = now.says ?? '';
    const go = (el, how) => { el.focus(how); if (document.activeElement !== el) { el.tabIndex = -1; el.focus(how); } return document.activeElement === el; }, goal = event && now.focus && root.querySelector(now.focus);
    if (goal && !goal.closest('[hidden]') && go(goal)) return; if (held && held !== root && held.closest('[hidden]')) go(root, { preventScroll: true });
  };
  const press = (e) => { const el = e.target.closest?.('[data-send]'); if (!el || !root.contains(el) || el.matches('form')) return; f.send(el.dataset.send, { from: el }); };
  const submit = (e) => { const form = e.target.closest?.('form[data-send]'); if (!form || !root.contains(form)) return; e.preventDefault(); f.send(form.dataset.send, { from: form, values: Object.fromEntries(new FormData(form)) }); };
  root.addEventListener('click', press); root.addEventListener('submit', submit); const off = f.listen(paint); paint(f.now, null);
  return () => { off(); root.removeEventListener('click', press); root.removeEventListener('submit', submit); };
}
