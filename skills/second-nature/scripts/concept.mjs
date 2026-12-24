#!/usr/bin/env node
/**
 * second-nature · concept.mjs
 *
 * The part of a project that decides whether the result is typical: what to ask, what everyone else
 * would make, and concepts far enough apart to choose between. Dealt by script, because a model asked
 * for three ideas in prose gives three versions of the first one.
 *
 *   node concept.mjs questions <medium> [--redesign]      four questions worth asking, with a default for each
 *   node concept.mjs typical <medium>                     the twelve choices nearly everyone makes
 *   node concept.mjs deal <medium> --subject "…"          three concepts that share nothing
 *        [--reach finer|ours|memorable] [--feel calm,night] [--brand "#hex"] [--keep structure,colour]
 *        [--round 2] [--history <file>] [--save]
 *   node concept.mjs recast [<component>]                 other forms a component can take
 *   node concept.mjs board <a.html> <b.html> … [--out f] [--phone] [--png roughs.png]  sketches side by side, to choose from
 *   --json on any command prints data.
 *
 * The same subject, medium and round always deal the same hand. With --save the hand is noted in
 * .second-nature/concepts.json and later deals avoid what was dealt recently.
 *
 * Exports: load, medium, questions, typical, deal, recast, board. Importing runs nothing.
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, resolve, relative } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parse, difference } from '../assets/color.js';

const read = (name) => JSON.parse(readFileSync(new URL(`../assets/${name}`, import.meta.url), 'utf8'));
let cache;
/** The whole concept file. */
export const load = () => (cache ??= read('concepts.json'));

export const HISTORY = '.second-nature/concepts.json';
export const REACH = Object.freeze({
  finer: { change: 3, say: 'Familiar, only finer. Keep the usual order; replace about 3 of the 12 typical choices; one mechanism, once.' },
  ours: { change: 6, say: 'Clearly theirs. Replace about 6 of the 12; the structure is the concept\'s; one or two recasts.' },
  memorable: { change: 9, say: 'Remembered tomorrow. Replace about 9 of the 12; the idea runs every section. The map (navigation, forms, checkout) stays conventional.' },
});

function hash(text) {
  let h = 2166136261;
  for (const ch of text) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function shuffle(list, random) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/** The medium a word means: "website" → page. Throws for a word it does not know. */
export function medium(word = 'page') {
  const { media } = load();
  const w = String(word).toLowerCase().trim();
  if (media[w]) return w;
  for (const [id, m] of Object.entries(media)) if (m.words.split(' ').some((x) => x === w || `${x}s` === w)) return id;
  throw new Error(`No medium "${word}". Media: ${Object.keys(media).join(', ')}.`);
}

/** Up to four questions for the first round, and the one for the second. */
export function questions(kind = 'page', { redesign = false } = {}) {
  const m = medium(kind);
  const fits = load().questions.filter((q) => q.media.includes('*') || q.media.includes(m) || (redesign && q.media.includes('redesign')));
  const first = fits.filter((q) => q.round === 1);
  // A redesign asks what to keep and what hurts; "where are they" can be read off the existing work.
  const order = redesign ? ['hurts', 'keep', 'truth', 'reach'] : null;
  const round1 = (order ? order.map((id) => first.find((q) => q.id === id)) : first.filter((q) => !q.media.includes('redesign'))).filter(Boolean).slice(0, 4);
  return { medium: m, redesign, round1, round2: fits.filter((q) => q.round === 2) };
}

/** The twelve typical choices for a medium. */
export function typical(kind = 'page') {
  const m = medium(kind);
  return { medium: m, choices: load().typical[load().media[m].typical] };
}

const paletteList = () => read('palettes.json').palettes;

// The palettes that suit a colour strategy: its themes, narrowed by the feeling asked for, nearest the brand colour first.
function palettesFor(strategy, { feel, brand, random, used, dark }) {
  const all = paletteList();
  let pool = all.filter((p) => strategy.themes.includes(p.theme));
  const felt = all.filter((p) => feel.includes(p.theme));
  if (felt.length) { const both = pool.filter((p) => feel.includes(p.theme)); pool = both.length ? both : felt; }
  if (strategy.id === 'night-lamp' || dark) { const d = pool.filter((p) => p.mode === 'dark'); if (d.length) pool = d; }
  pool = pool.filter((p) => !used.has(p.id));
  if (brand) {
    const b = parse(brand);
    const near = (p) => Math.min(...['main', 'accent', 'ground'].map((r) => difference(b, parse(p[r]))));
    return [...pool].sort((x, y) => near(x) - near(y)).slice(0, 2);
  }
  return shuffle(pool, random).slice(0, 2);
}

/**
 * Deal `count` concepts that share no value on any axis.
 * `recent` is a list of earlier picks ({ structure, type, colour, image, rhythm, mechanism }) to avoid where possible.
 */
export function deal(kind = 'page', { subject = '', reach = 'ours', feel = [], brand = null, keep = [], round = 1, count = 3, recent = [] } = {}) {
  const data = load();
  const m = medium(kind);
  if (!REACH[reach]) throw new Error(`No reach "${reach}". Use ${Object.keys(REACH).join(', ')}.`);
  if (!(count >= 1 && count <= 4)) throw new Error('--count is 1 to 4.');
  const known = new Set(read('palettes.json').themes.map((t) => t.id));
  for (const f of feel) if (!known.has(f)) throw new Error(`No feeling "${f}". Feelings: ${[...known].join(', ')}.`);
  const AX = { structure: data.axes.structure[data.media[m].structure], type: data.axes.type, colour: data.axes.colour, image: data.axes.image, rhythm: data.axes.rhythm, mechanism: data.mechanisms };
  for (const k of keep) if (!AX[k]) throw new Error(`--keep: no axis "${k}". Axes: ${Object.keys(AX).join(', ')}.`);
  const random = rng(hash(`${m}|${subject.toLowerCase().trim()}|${round}`));

  // Recently used values go to the back of the queue instead of being banned, so a deal never runs dry.
  const queues = Object.fromEntries(Object.entries(AX).map(([axis, values]) => {
    const seen = new Set(recent.map((r) => r[axis]));
    const mixed = shuffle(values, random);
    return [axis, [...mixed.filter((v) => !seen.has(v.id)), ...mixed.filter((v) => seen.has(v.id))]];
  }));
  if (feel.length) {
    // A stated feeling outranks chance: colour strategies that share a theme with it come first.
    const fits = (c) => c.themes.some((t) => feel.includes(t));
    queues.colour = [...queues.colour.filter(fits), ...queues.colour.filter((c) => !fits(c))];
  }
  const clash = (picked, axis, v) => data.conflicts.some((pair) => pair.includes(`${axis}:${v.id}`)
    && pair.some((x) => { const [a, id] = x.split(':'); return a !== axis && picked[a]?.id === id; }));

  const used = new Set();
  const hand = [];
  for (let i = 0; i < count; i++) {
    const picked = {};
    for (const axis of Object.keys(AX)) {
      if (keep.includes(axis)) continue;
      const q = queues[axis];
      let at = q.findIndex((v) => !clash(picked, axis, v));
      if (at < 0) at = 0;
      [picked[axis]] = q.splice(at, 1);
    }
    if (picked.colour) {
      // At least one concept in three leaves the pale ground.
      picked.palettes = palettesFor(picked.colour, { feel, brand, random, used, dark: i === count - 1 && !hand.some((h) => h.palettes?.[0]?.mode === 'dark') })
        .map(({ id, name, mode, subject: s, ground, ink, main, support, accent }) => ({ id, name, mode, subject: s, ground, ink, main, support, accent }));
      picked.palettes.forEach((p) => used.add(p.id));
    }
    hand.push({ letter: 'ABCD'[i], ...picked });
  }
  return { medium: m, subject, reach, round, change: REACH[reach].change, kept: keep, hand };
}

/** The other forms a component can take; without a name, every component. */
export function recast(name) {
  const { recasts } = load();
  if (!name) return recasts.map(({ id, name: n, forms }) => ({ id, name: n, forms: forms.map((f) => f.name) }));
  const w = name.toLowerCase();
  const hit = recasts.find((r) => r.id === w || r.name.toLowerCase() === w) || recasts.find((r) => r.id.startsWith(w) || r.name.toLowerCase().includes(w));
  if (!hit) throw new Error(`No component "${name}". Components: ${recasts.map((r) => r.id).join(', ')}.`);
  return hit;
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/** One page showing sketches side by side at the same size, phone or desk, with a letter to choose by. */
export function board(files, { title = 'Which one is closest?', from = '.', names = [], phone = false } = {}) {
  const href = (f) => (/^https?:/.test(f) ? f : relative(from, f).replace(/\\/g, '/').split('/').map(encodeURIComponent).join('/').replace(/%2E%2E/g, '..'));
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title>
<style>
:root{color-scheme:light dark;--g:light-dark(#e9e9e7,#161616);--i:light-dark(#1b1b1a,#ededea);--q:light-dark(#5e5e5a,#a5a5a0)}
*{box-sizing:border-box}body{margin:0;background:var(--g);color:var(--i);font:16px/1.45 system-ui,sans-serif}
header{display:flex;flex-wrap:wrap;gap:12px 24px;align-items:center;justify-content:space-between;padding:20px clamp(16px,3vw,40px)}
h1{font-size:20px;margin:0;font-weight:600}
fieldset{border:0;margin:0;padding:3px;display:flex;border-radius:12px;background:light-dark(#dcdcd9,#262625)}
label{position:relative;display:grid;place-items:center;min-height:44px;padding:0 18px;border-radius:9px;cursor:pointer}
label:has(:checked){background:light-dark(#fff,#454543)}label:has(:focus-visible){outline:2px solid;outline-offset:2px}
input{position:absolute;opacity:0;inset:0}
main{display:grid;gap:28px;padding:4px clamp(16px,3vw,40px) 48px;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr))}
figure{margin:0;min-width:0}.v{position:relative;overflow:hidden;border-radius:6px;background:#fff;aspect-ratio:1440/900}
body:has(#phone:checked) main{grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));max-width:1200px;margin:auto}
body:has(#phone:checked) .v{aspect-ratio:390/844}
iframe{border:0;position:absolute;left:0;top:0;transform-origin:0 0;background:#fff}
figcaption{display:flex;gap:12px;align-items:baseline;padding-top:12px}figcaption b{font-size:22px}figcaption span{color:var(--q);flex:1}
a{color:inherit;display:inline-block;padding:10px 0}
</style></head><body>
<header><h1>${esc(title)}</h1><fieldset><legend hidden>Size</legend><label><input type="radio" name="s" id="desk"${phone ? '' : ' checked'}>Desk</label><label><input type="radio" name="s" id="phone"${phone ? ' checked' : ''}>Phone</label></fieldset></header>
<main>
${files.map((f, i) => `<figure><div class="v"><iframe src="${esc(href(f))}" title="Concept ${'ABCD'[i] || i + 1}"></iframe></div><figcaption><b>${'ABCD'[i] || i + 1}</b><span>${esc(names[i] || '')}</span><a href="${esc(href(f))}">Open full size</a></figcaption></figure>`).join('\n')}
</main>
<script>
const fit=()=>{const p=document.getElementById('phone').checked,w=p?390:1440,h=p?844:900;for(const v of document.querySelectorAll('.v')){const f=v.firstElementChild;f.style.width=w+'px';f.style.height=h+'px';f.style.transform='scale('+v.clientWidth/w+')'}};
addEventListener('resize',fit);document.querySelectorAll('input').forEach(i=>i.addEventListener('change',fit));fit();
</script></body></html>
`;
}

/* ── command line ───────────────────────────────────────────────────────── */

export function remember(path, result) {
  const file = resolve(path);
  const past = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : { version: 1, deals: [] };
  const slim = (h) => ({ structure: h.structure?.id, type: h.type?.id, colour: h.colour?.id, image: h.image?.id, rhythm: h.rhythm?.id, mechanism: h.mechanism?.id, palette: h.palettes?.[0]?.id });
  past.deals = [...past.deals, { medium: result.medium, subject: result.subject, round: result.round, hand: result.hand.map(slim) }].slice(-20);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `${JSON.stringify(past, null, 1)}\n`);
  return file;
}
/** Earlier picks from a history file, except those of this same subject, medium and round (so a repeat is stable). */
export function recall(path, { subject = '', kind = 'page', round = 1 } = {}) {
  const file = resolve(path);
  if (!existsSync(file)) return [];
  const m = medium(kind);
  return JSON.parse(readFileSync(file, 'utf8')).deals.slice(-4)
    .filter((d) => !(d.subject === subject && d.medium === m && d.round >= round)).flatMap((d) => d.hand);
}

export function describe(r) {
  const out = [`${r.subject || 'Untitled'} · ${r.medium} · round ${r.round}`, REACH[r.reach].say, ''];
  for (const h of r.hand) {
    out.push(`${h.letter}  ${[h.structure?.name, h.type?.name, h.colour?.name].filter(Boolean).join(' · ')}`);
    const row = (k, v) => v && out.push(`   ${k.padEnd(10)} ${v}`);
    row('structure', h.structure && `${h.structure.how}  [suits ${h.structure.suits}]`);
    row('type', h.type?.how);
    row('colour', h.colour?.how);
    for (const p of h.palettes || []) out.push(`   ${''.padEnd(10)} ${p.id} (${p.mode}: ${p.subject})  ground ${p.ground} ink ${p.ink} main ${p.main} support ${p.support} accent ${p.accent}`);
    row('image', h.image && `${h.image.name}. ${h.image.how}`);
    row('rhythm', h.rhythm && `${h.rhythm.name}. ${h.rhythm.how}`);
    row('signature', h.mechanism && `${h.mechanism.how}: ${h.mechanism.carries}. Found in ${h.mechanism.found}`);
    out.push('');
  }
  out.push('For each: name the thing from this subject that fills it (the object, the place, the mark). One sentence each.',
    'If nothing in the subject fits, swap that axis for one that does, or deal again with --round. Never force it.',
    'Then sketch each first view as a small HTML file, run `board`, and let the person choose.');
  return out.join('\n');
}

async function main(argv) {
  const flag = (n) => argv.includes(`--${n}`);
  const valued = new Set(['subject', 'reach', 'feel', 'brand', 'keep', 'round', 'history', 'out', 'title', 'names', 'count', 'png']);
  const option = (n, fallback) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] !== undefined ? argv[i + 1] : fallback; };
  const words = argv.filter((a, i) => !a.startsWith('--') && !valued.has((argv[i - 1] || '').replace(/^--/, '')));
  const [command, ...rest] = words;
  const list = (n) => option(n, '').split(',').map((s) => s.trim()).filter(Boolean);
  const print = (data, text) => console.log(flag('json') ? JSON.stringify(data, null, 2) : text);

  if (command === 'questions') {
    const q = questions(rest[0], { redesign: flag('redesign') });
    const show = (x) => [`${x.header}: ${x.ask}`, ...x.options.map((o) => `   · ${o}`), `   decides ${x.changes}`, `   if nobody can say: ${x.ifUnknown}`, ''];
    print(q, ['Ask once, together. Drop any the brief, the files or the site already answer.', '', ...q.round1.flatMap(show), 'After the sketches:', '', ...q.round2.flatMap(show)].join('\n'));
  } else if (command === 'typical') {
    const t = typical(rest[0]);
    print(t, [`The typical ${t.medium}: what nearly everyone makes`, '', ...t.choices.map((c, i) => `${String(i + 1).padStart(2)}  ${c}`), '', 'How many to replace: three of them for a finer version, six for one clearly theirs, nine for one that is remembered. Write what replaces each, and why this subject wants it.'].join('\n'));
  } else if (command === 'deal') {
    const o = { subject: option('subject', ''), reach: option('reach', 'ours'), feel: list('feel'), brand: option('brand', null), keep: list('keep'), round: Number(option('round', 1)), count: Number(option('count', 3)) };
    const history = option('history', HISTORY);
    const r = deal(rest[0], { ...o, recent: recall(history, { subject: o.subject, kind: rest[0], round: o.round }) });
    if (flag('save')) remember(history, r);
    print(r, describe(r));
  } else if (command === 'recast') {
    const r = recast(rest[0]);
    print(r, Array.isArray(r) ? r.map((x) => `${x.id.padEnd(12)} ${x.name}: ${x.forms.join(' · ')}`).join('\n')
      : [`${r.name}: ${r.job}`, `typical    ${r.typical}`, `keep       ${r.keep}`, '', ...r.forms.flatMap((f) => [`· ${f.name}: ${f.how}`, `    when ${f.when}${f.code ? `   code: ${f.code} in assets/${f.file}` : ''}`])].join('\n'));
  } else if (command === 'board') {
    if (rest.length < 2) throw new Error('board needs two to four HTML files.');
    for (const f of rest) if (!/^https?:/.test(f) && !existsSync(f)) throw new Error(`No such file: ${f}`);
    const out = resolve(option('out', 'concepts.html'));
    const phone = flag('phone'), png = option('png', null); writeFileSync(out, board(rest.slice(0, 4), { from: dirname(out), title: option('title', undefined), names: list('names'), phone }));
    if (png) { const { contact } = await import('./drive.mjs'); await contact(rest.slice(0, 4), { phone, out: resolve(png) }); }
    print({ out, png }, `wrote ${option('out', 'concepts.html')}${png ? ` and ${png}: look at it, small and then full size` : ''}`);
  } else {
    console.log(readFileSync(new URL(import.meta.url), 'utf8').split('\n').slice(8, 21).map((l) => l.replace(/^ \* ?/, '')).join('\n'));
    process.exitCode = command ? 2 : 0;
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  await main(process.argv.slice(2)).catch((error) => { console.error(error.message); process.exitCode = error.code === 'ENOBROWSER' ? 3 : 2; });
}
