#!/usr/bin/env node
/**
 * tools/build-map.mjs: writes skills/second-nature/assets/map.json and docs/MAP.md: everything this library holds, under the need it serves.
 *
 * The library has more than any one card can name: 190 references, 568 principles, commands, code to copy, templates, worked-out parts, reviewers.
 * A card names five of them. This builds the layer over the cards: for every kind of work and every part of design, what to run, what to read
 * (the card's own files first, then what those link to, then what is about the same thing), which laws apply and how solid each is, what to take,
 * whom to ask. And it proves that nothing is left over: every file has at least one need it is found under, or the build fails.
 *
 *   node tools/build-map.mjs            write both files
 *   node tools/build-map.mjs --check    exit 1 if either is stale, or if something has no place
 *
 * What it reads: the cards (assets/packs), references/INDEX.md (the sections and the one line for each file), the links inside the references,
 * the principles (their volume, their grade, what each points to), the command registry, the inventory's one-line descriptions, the snippets,
 * the reviewers and the commands for agents. The few things that cannot be read from the files are the tables at the top of this file.
 * tools/map-review.json: places and laws that a reviewer read and judged wrong for a card. They are left out.
 * tools/map-used.json: in how many recorded builds each thing was run or opened. Shown, so that what is never reached for can be seen.
 * Beyond the skill: the trials, the documents and the packages for other hosts are listed from their folders.
 * Exports: build, render. Importing runs nothing.
 */
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { principles } from '../src/library.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url)), SK = join(ROOT, 'skills', 'second-nature'), OUT = join(SK, 'assets', 'map.json'), DOC = join(ROOT, 'docs', 'MAP.md'), REVIEW = join(ROOT, 'tools', 'map-review.json'), USED = join(ROOT, 'tools', 'map-used.json');
const read = (f) => readFileSync(f, 'utf8').replace(/\r\n/g, '\n'), rel = (p) => relative(SK, p).split(sep).join('/'), walk = (d) => readdirSync(d).sort().flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), plain = (s) => ` ${String(s).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()} `;

/** Which cards a section of the index serves, when nothing more exact is known. A section with no cards is a theme of its own only. */
const SECTION = {
  'Foundations: mindset, form and meaning for any medium': ['composition', 'layout', 'colour', 'type', 'spacing', 'surface'],
  'The method: from the first question to the last check': [], 'The eight pillars': [],
  'People: how they see, think, decide and feel': ['components', 'app', 'website', 'saas', 'shop', 'writing', 'access'],
  'Principles: an encyclopedia': [],
  'Visual craft': ['composition', 'layout', 'spacing', 'surface', 'colour', 'type', 'photography', '2d'],
  Logos: ['logo', 'favicon', 'rebrand', 'icons'], 'Colour in use': ['colour', 'charts'], 'Type in use': ['type', 'writing'],
  'Interaction craft': ['micro', 'transitions', 'components', 'app'], 'Structure: flows, navigation and words': ['website', 'app', 'saas', 'shop', 'writing'],
  Components: ['components', 'snippets', 'saas', 'app', 'website'], 'Motion and 3D': ['animation', 'transitions', 'micro', 'motion-graphics', 'film', '3d'],
  'Media: designing anything': [], Screens: ['app', 'saas', 'website', 'desktop', 'shop', 'assistant'], Platforms: ['app', 'desktop', 'plugin'],
  Practice: [], Disciplines: [], Responsibility: ['access'], 'Research canon: the papers': [], 'Where it comes from': [],
};
/** Which cards each volume of principles speaks to first. A principle also goes wherever its own "See" line points. */
const VOLUME = {
  seeing: ['composition', 'layout', 'colour', 'spacing', 'charts'], 'attending-remembering': ['components', 'app', 'website', 'saas', 'writing'], perceiving: ['composition', 'icons', 'logo', 'animation', '3d'],
  'colour-light': ['colour', 'surface', '3d', 'photography'], composing: ['composition', 'layout', 'poster', 'photography', 'banner'], creating: ['logo', 'poster', 'ads', 'rebrand'],
  deciding: ['shop', 'saas', 'website', 'writing', 'ads'], designing: ['components', 'system', 'snippets'], informing: ['charts', 'writing', 'saas', 'pdf', 'deck'], interacting: ['components', 'micro', 'app', 'desktop', 'transitions'],
  judging: ['shop', 'website', 'packaging', 'logo'], learning: ['app', 'saas', 'assistant', 'deck'], meaning: ['logo', 'icons', 'writing', 'rebrand', 'sign'], operating: ['saas', 'desktop', 'app', 'plugin'],
  'persuading-images': ['ads', 'poster', 'social', 'photography', 'packaging', 'film'], relating: ['social', 'assistant', 'app', 'email'], sustaining: ['system', 'saas', 'rebrand'], wanting: ['shop', 'ads', 'game', 'app', 'email'],
  acting: ['components', 'micro', 'app', 'game', 'access'], building: ['system', 'components', 'snippets'],
};
/** Which cards a folder of templates is for. */
// one file whose folder has no card of its own: the review (tools/map-review.json) found it filed under the wrong ones
const FILE = { 'templates/docs/handoff-checklist.md': ['rebrand', 'logo', 'print'] };
const FOLDER = { brand: ['rebrand', 'logo', 'system'], color: ['colour'], docs: [], email: ['email'], game: ['game'], host: ['plugin', 'desktop'], icons: ['icons', 'favicon'], logo: ['logo', 'rebrand'], motion: ['animation', 'transitions', '3d', 'motion-graphics'], pattern: ['patterns'], pdf: ['pdf'], print: ['print', 'poster'], repair: [], sign: ['sign', 'banner'], slides: ['deck'], social: ['social', 'ads'], type: ['type'] };
/** Which cards each reviewer and each command for agents is called for. */
const ASK = {
  'accessibility-auditor': ['access', 'components', 'app', 'website', 'saas'], 'design-judge': [], 'disclosure-architect': ['saas', 'components', 'app', 'desktop'], 'evidence-checker': ['charts', 'writing', 'pdf'], 'feedback-tuner': ['micro', 'components', 'transitions'],
  'flow-guide': ['app', 'website', 'shop', 'saas'], 'model-mapper': ['saas', 'app', 'desktop', 'assistant'], 'originality-critic': ['logo', 'poster', 'website', 'rebrand', 'ads'], 'performance-profiler': ['animation', 'website', '3d', 'film'], 'simplicity-editor': ['saas', 'components', 'website', 'app'], 'visual-critic': ['composition', 'layout', 'colour', 'type', 'spacing', 'surface'],
  audit: ['access', 'components', 'website', 'app', 'saas'], critique: [], direction: ['website', 'rebrand', 'logo', 'poster'], effort: ['saas', 'app', 'shop', 'components'], flow: ['app', 'shop', 'saas', 'website'], improve: ['website', 'app', 'saas', 'components'], palette: ['colour'],
};
/** Where a group of commands belongs when no card runs one of them. */
const GROUP = { colour: ['colour'], type: ['type'], motion: ['animation', 'transitions', 'micro', '3d'], review: [], loop: [], make: [], studio: [], library: [], health: [], agents: [], direction: ['website', 'rebrand'], use: [] };
/** Places that neither a card, a link nor the words of a file give: said here by hand. Add a line when the build reports something under no card that belongs under one. */
const ALSO = {
  'assets/scroll.css': ['transitions', 'animation', 'website'], 'assets/calendar.css': ['components', 'snippets', 'app'], 'assets/calendar.js': ['components', 'snippets', 'app'], 'assets/craft.css': ['micro', 'surface', 'components'], 'assets/craft.js': ['micro', 'surface', 'components'], 'assets/fill.js': ['website', 'poster', 'print'], 'assets/keywords.css': ['components', 'system'],
  'references/interface.md': ['app', 'website', 'saas', 'shop', 'desktop', 'components'], 'references/contrasts.md': ['website', 'app', 'saas', 'components'], 'references/recasts.md': ['components', 'snippets', 'website', 'saas'], 'references/signature.md': ['website', 'logo', 'poster', 'rebrand', 'packaging'], 'references/stacks.md': ['system', 'components', 'plugin'],
  'references/disciplines/content-strategy.md': ['writing', 'website'], 'references/disciplines/ergonomics.md': ['app', 'desktop', 'sign', 'access'], 'references/disciplines/service.md': ['shop', 'saas', 'sign'], 'references/disciplines/systems-thinking.md': ['system', 'saas'], 'references/disciplines/vehicles-wearables.md': ['app', 'desktop'],
  'references/apple-lineage.md': ['app', 'desktop'], 'templates/docs/brief-brand.md': ['rebrand', 'logo'], 'templates/docs/brief-design.md': ['website', 'app', 'saas'], 'templates/docs/handoff-checklist.md': ['system', 'components'], 'templates/docs/case-study.md': ['pdf', 'website'], 'templates/docs/proposal.md': ['pdf'], 'templates/docs/report-outline.md': ['pdf'], 'templates/docs/design-statement.md': ['rebrand', 'logo'],
};
/** What a snippet is for, by the places its own header names. */
const PLACE = { web: ['website'], app: ['app', 'saas'], mail: ['email'], print: ['print', 'pdf'] };

/** Everything, mapped. Returns { needs, items, laws, counts, lost }: `lost` are things with no place at all, and should be empty. */
export function build() {
  const cards = readdirSync(join(SK, 'assets', 'packs')).sort().map((f) => JSON.parse(read(join(SK, 'assets', 'packs', f)))), ids = new Set(cards.map((c) => c.id)), items = new Map(), needs = new Map();
  const item = (id, kind, what, extra = {}) => { if (!items.has(id)) items.set(id, { kind, what: String(what || '').replace(/\s+/g, ' ').trim(), needs: new Map(), ...extra }); return items.get(id); };
  // how sure a place is: 4 the card names it · 3 a file the card names links to it · 2 it is about the same thing, by its own words · 1 it stands in a part of the library that serves this card
  const put = (id, need, how) => { const it = items.get(id); if (!it || !needs.has(need)) return; if ((it.needs.get(need) || 0) < how) it.needs.set(need, how); };
  for (const c of cards) needs.set(c.id, { id: c.id, name: c.name, kind: 'card', group: c.group, for: c.for, with: c.with || [] });

  // the commands, and the script each runs
  const registry = read(join(ROOT, 'src', 'cli', 'registry.mjs')), cmd = new Map();
  for (const block of registry.split(/\n {2}\{\n/).slice(1)) { const n = /name: '([a-z-]+)'/.exec(block), s = /summary: '((?:[^'\\]|\\.)*)'/.exec(block), g = /group: '([a-z ]+)'/.exec(block), r = /requires: '(scripts\/[\w-]+\.mjs)'/.exec(block); if (n && s) { cmd.set(n[1], { script: r?.[1] || null, group: g?.[1] || '' }); item(`sn ${n[1]}`, 'command', s[1].replace(/\\'/g, "'"), { group: g?.[1] || '', script: r?.[1] || null }); } }

  // the references: one line each and a section, from the index; then their links
  // a part of the library is called by the first words of its heading; where a card has that name already, it is "all-<name>"
  const part = (heading) => { const s = slug(heading.split(':')[0]); return ids.has(s) ? `all-${s}` : s; };
  const index = read(join(SK, 'references', 'INDEX.md')); let section = '';
  for (const line of index.split('\n')) { const h = /^## (.+)$/.exec(line), r = /^\| \[([^\]]+)\]\(([^)]+)\) \| (.*) \|$/.exec(line); if (h) { section = h[1]; needs.set(part(section), { id: part(section), name: section, kind: 'theme', group: 'library', for: '', with: [] }); } else if (r) item(`references/${r[2]}`, 'reference', r[3], { theme: part(section), section }); }
  for (const f of walk(join(SK, 'references')).filter((p) => p.endsWith('.md')).map(rel)) if (!items.has(f)) item(f, 'reference', /^\*(.+)\*$/m.exec(read(join(SK, f)))?.[1] || '', { theme: null, section: '' });
  const links = new Map(); for (const [id, it] of items) if (it.kind === 'reference') { const t = read(join(SK, id)), to = new Set(); for (const m of t.matchAll(/\]\(([^)#\s]+\.md)(?:#[^)]*)?\)/g)) { const x = rel(resolve(dirname(join(SK, id)), m[1])); if (items.has(x) && x !== id) to.add(x); } links.set(id, to); }

  // inventory lines for scripts, browser modules, stylesheets and templates
  const told = new Map(); for (const m of read(join(ROOT, 'INVENTORY.md')).matchAll(/^\| `skills\/second-nature\/([^`]+)` \| ([^|]*)\|/gm)) told.set(m[1], m[2].trim());
  for (const f of readdirSync(join(SK, 'assets')).sort()) { const p = join(SK, 'assets', f); if (!statSync(p).isFile() || f === 'map.json') continue; let what = told.get(`assets/${f}`) || ''; if (!what && f.endsWith('.json')) { try { what = String(JSON.parse(read(p)).about || '').split(/(?<=\.)\s/)[0]; } catch { /* no line of its own */ } } item(`assets/${f}`, 'asset', what || f); }
  for (const f of walk(join(SK, 'templates')).map(rel)) item(f, 'template', told.get(f) || '');
  for (const f of readdirSync(join(SK, 'assets', 'snippets')).sort()) { const t = read(join(SK, 'assets', 'snippets', f)).slice(0, 4000), id = f.replace(/\.html$/, ''); item(`sn snippet ${id}`, 'snippet', /^\s*name:\s*(.+)$/m.exec(t)?.[1] || id, { places: (/^\s*group:\s*(.+)$/m.exec(t)?.[1] || '').split(',').map((x) => x.trim()).filter(Boolean) }); }
  for (const f of readdirSync(join(ROOT, 'agents')).sort()) item(`agent ${f.replace(/\.md$/, '')}`, 'agent', /^description: "?(.+?)"?$/m.exec(read(join(ROOT, 'agents', f)))?.[1] || '');
  for (const d of readdirSync(join(ROOT, 'skills')).sort()) if (d !== 'second-nature' && existsSync(join(ROOT, 'skills', d, 'SKILL.md'))) item(`/${d}`, 'skill', /^description: "?(.+?)"?$/m.exec(read(join(ROOT, 'skills', d, 'SKILL.md')))?.[1] || '');

  // 4: what a card names itself
  const runs = (c) => (c.do || []).map((d) => /^sn ([a-z-]+)/.exec(d.run || '')?.[1]).filter(Boolean);
  for (const c of cards) { for (const r of c.read || []) put(r.file, c.id, 4); for (const t of c.take || []) put(t, c.id, 4); for (const n of runs(c)) put(`sn ${n}`, c.id, 4); }
  // 3: one link further
  for (const c of cards) for (const r of c.read || []) for (const to of links.get(r.file) || []) if (!/INDEX\.md$|tools\.md$|toolkit\.md$|sources\.md$/.test(r.file)) put(to, c.id, 3);
  // 2: about the same thing, by the card's own name and the words people call it by
  const words = (c) => [...new Set([c.id, c.name, ...c.words].map((w) => plain(w).trim()).filter((w) => w.length > 3 || w === c.id))];
  for (const c of cards) { const ws = words(c); for (const [id, it] of items) { if (it.needs.has(c.id)) continue; const text = plain(`${id.replace(/\.[a-z]+$/, '')} ${it.what}`); const n = ws.filter((w) => text.includes(` ${w} `)).length; if (n >= 2 || (n === 1 && plain(id).includes(` ${plain(c.id).trim()} `))) put(id, c.id, 2); } }
  // 1: by the part of the library it stands in
  for (const [id, it] of items) {
    if (it.kind === 'reference') { if (it.theme) it.needs.set(it.theme, 4); for (const c of SECTION[it.section] || []) put(id, c, 1); const media = /^references\/media\/([\w-]+)\.md$/.exec(id)?.[1]; if (media) for (const c of cards) if (plain(media).includes(` ${c.id} `) || words(c).some((w) => plain(media).trim() === w)) put(id, c.id, 2); }
    if (it.kind === 'template') { for (const c of [...(FOLDER[id.split('/')[1]] || []), ...(FILE[id] || [])]) put(id, c, 2); if (!(FOLDER[id.split('/')[1]] || []).length) it.needs.set('practice', Math.max(it.needs.get('practice') || 0, 1)); }
    if (it.kind === 'snippet') { for (const c of ['snippets', 'components']) put(id, c, 2); for (const p of it.places) for (const c of PLACE[p] || []) put(id, c, 1); }
    if (it.kind === 'agent' || it.kind === 'skill') { const who = id.replace(/^agent |^\//, ''); for (const c of ASK[who] || []) put(id, c, 2); if (!(ASK[who] || []).length) it.needs.set('the-method', 1); }
    if (it.kind === 'command') { for (const c of GROUP[it.group] || []) put(id, c, 2); }
    const volume = /^references\/principles\/([\w-]+)\.md$/.exec(id)?.[1]; for (const c of VOLUME[volume] || []) put(id, c, 2);
    for (const c of ALSO[id] || []) put(id, c, 2);
  }
  // a script, a stylesheet or a table belongs where the commands and files that use it belong
  const uses = new Map(); for (const f of walk(join(SK, 'scripts')).filter((p) => p.endsWith('.mjs'))) { const t = read(f), top = `scripts/${rel(f).split('/')[1]}`.replace(/\/$/, ''); for (const [id, it] of items) if (it.kind === 'asset' && t.includes(id.replace('assets/', ''))) { if (!uses.has(id)) uses.set(id, new Set()); uses.get(id).add(top.endsWith('.mjs') ? top : `${top}.mjs`); } }
  for (const [id, it] of items) if (it.kind === 'asset') {
    for (const s of uses.get(id) || []) for (const [cid, c] of items) if (c.kind === 'command' && c.script === s) for (const [n, how] of c.needs) put(id, n, Math.min(how, 3));
    for (const [rid, r] of items) if (r.kind === 'reference' && !/INDEX\.md$|tools\.md$|toolkit\.md$/.test(rid) && read(join(SK, rid)).includes(id)) for (const [n, how] of r.needs) if (needs.get(n).kind === 'card') put(id, n, Math.min(how, 2));
  }
  // what a reviewer read and found to be in the wrong place is taken out again: tools/map-review.json keeps each judgement, so that it can be undone
  const review = existsSync(REVIEW) ? JSON.parse(read(REVIEW)) : { places: {}, laws: {} };
  for (const [card, list] of Object.entries(review.places || {})) for (const entry of list) for (const [id, it] of items) if ((id === entry || (entry.endsWith('/*') && id.startsWith(entry.slice(0, -1)))) && (it.needs.get(card) || 0) < 4) it.needs.delete(card);
  // what is still nowhere goes under the tools of the library, if anything at all names it; else it is lost
  needs.set('tools', { id: 'tools', name: 'Tools that serve every job', kind: 'theme', group: 'library', for: '', with: [] });
  const everything = [...walk(join(SK, 'scripts')), ...walk(join(SK, 'references')), ...walk(join(SK, 'assets', 'packs')), ...walk(join(SK, 'assets', 'snippets')), join(SK, 'SKILL.md'), ...walk(join(ROOT, 'src', 'cli'))].filter((p) => /\.(mjs|md|json|html)$/.test(p)).map((p) => [p, read(p)]);
  const lost = []; for (const [id, it] of items) if (!it.needs.size) { const name = id.replace(/^assets\/|^templates\//, ''), named = it.kind === 'command' || it.kind === 'agent' || everything.some(([p, t]) => !p.endsWith(join('assets', 'map.json')) && rel(p) !== id && t.includes(name)); if (named) it.needs.set('tools', 1); else lost.push(id); }

  // the laws: each principle under the cards its volume speaks to and the cards whose files its "See" line points at
  const laws = principles().map((e) => { const volume = e.file.replace(/^.*\/|\.md$/g, ''), see = [...String(e.fields.see || '').matchAll(/\]\(([^)#\s]+\.md)/g)].map((m) => rel(resolve(dirname(join(SK, e.file)), m[1]))), text = plain(`${e.name} ${e.fields.inOneLine || ''} ${e.fields.useItTo || ''}`); return { name: e.name, grade: e.grade || '', line: String(e.fields.inOneLine || '').trim(), at: `${e.file}#${e.anchor}`, volume, see, text }; });
  const out = [...needs.values()].map((n) => {
    const mine = [...items].filter(([, it]) => it.needs.has(n.id)).map(([id, it]) => ({ id, kind: it.kind, how: it.needs.get(n.id) })).sort((a, b) => b.how - a.how || a.id.localeCompare(b.id)), of = (...kinds) => mine.filter((x) => kinds.includes(x.kind)).map((x) => [x.id, x.how]);
    let apply = [];
    if (n.kind === 'card') { const card = cards.find((c) => c.id === n.id), files = new Set((card.read || []).map((r) => r.file)), next = new Set(mine.filter((x) => x.kind === 'reference' && x.how === 3).map((x) => x.id)), ws = words(card);
      // a law applies when it points at one of the card's own files, or speaks of the thing in two of its words, or in one and stands in a volume that is about it. Its volume and its grade only put the solid ones first
      apply = laws.map((l) => { const said = ws.filter((w) => l.text.includes(` ${w} `)).length, home = (VOLUME[l.volume] || []).includes(n.id), points = l.see.some((f) => files.has(f)), beside = !points && l.see.some((f) => next.has(f)); return { l, ok: points || said >= 2 || ((said >= 1 || beside) && home), score: (points ? 3 : beside ? 1.5 : 0) + Math.min(4, 2 * said) + (home ? 1 : 0) + ({ A: 1.5, B: 0.5, C: 0, D: -5 }[l.grade] ?? 0) }; }).filter((x) => x.ok && x.score >= 2.5).sort((a, b) => b.score - a.score || a.l.name.localeCompare(b.l.name)).slice(0, 8).filter((x) => !(review.laws?.[n.id] || []).includes(x.l.name)).map(({ l }) => ({ name: l.name, grade: l.grade, line: l.line, at: l.at })); }
    return { ...n, run: of('command'), read: of('reference'), take: of('asset', 'template', 'snippet'), ask: of('agent', 'skill'), laws: apply };
  });
  const seen = existsSync(USED) ? JSON.parse(read(USED)) : { builds: 0, work: {}, used: {} };
  const flat = Object.fromEntries([...items].map(([id, it]) => [id, { kind: it.kind, what: it.what, needs: Object.fromEntries([...it.needs].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))), ...(seen.used[id] ? { used: seen.used[id] } : {}) }]));
  // beyond the skill: what else the repository holds, read from its folders so that it cannot go stale
  const head = (f) => (/^# (.+)$/m.exec(read(f)) || [])[1] || '', dirs = (d) => (existsSync(d) ? readdirSync(d, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort() : []);
  const beyond = { trials: dirs(join(ROOT, 'benchmark', 'trial')).filter((d) => existsSync(join(ROOT, 'benchmark', 'trial', d, 'PLAN.md'))).map((d) => [d, head(join(ROOT, 'benchmark', 'trial', d, 'PLAN.md'))]), docs: (existsSync(join(ROOT, 'docs')) ? readdirSync(join(ROOT, 'docs')).filter((f) => f.endsWith('.md') && f !== 'MAP.md').sort() : []).map((f) => [f, head(join(ROOT, 'docs', f))]), hosts: dirs(join(ROOT, 'dist')) };
  const byCard = (id) => [...items.get(id).needs].some(([n, how]) => needs.get(n).kind === 'card' && how >= 2), count = (kind) => { const all = [...items].filter(([, it]) => it.kind === kind); return { all: all.length, named: all.filter(([, it]) => [...it.needs.values()].some((h) => h === 4 && true) && [...it.needs].some(([n, h]) => h === 4 && needs.get(n).kind === 'card')).length, card: all.filter(([id]) => byCard(id)).length }; };
  return { needs: out, items: flat, laws: laws.length, used: { builds: seen.builds, work: seen.work, things: Object.keys(flat).filter((id) => flat[id].used).length }, beyond, counts: Object.fromEntries(['reference', 'command', 'asset', 'template', 'snippet', 'agent', 'skill'].map((k) => [k, count(k)])), lost };
}

/** The two files as text: { json, doc }. */
export function render(m = build()) {
  const about = 'Everything this library holds, under the need it serves. needs: every kind of work and part of design (kind "card") and every part of the library (kind "theme"), each with what to run, read, take and whom to ask, as [id, how sure]: 4 the card names it, 3 a file the card names links to it, 2 it is about the same thing by its own words, 1 it stands in a part of the library that serves this need. laws: the principles that apply, the most solid first (grade A measured and replicated, B measured but narrow, C a maxim of practice). items: the same from the other side. Built by tools/build-map.mjs from the cards, the index and the files themselves: do not edit.';
  const json = `${JSON.stringify({ about, counts: m.counts, laws: m.laws, used: m.used, beyond: m.beyond, needs: m.needs, items: m.items })}\n`;
  const kinds = { reference: 'references', command: 'commands', asset: 'code and tables to take', template: 'templates', snippet: 'worked-out parts', agent: 'reviewers', skill: 'commands for agents' }, cards = m.needs.filter((n) => n.kind === 'card'), themes = m.needs.filter((n) => n.kind === 'theme'), groups = [...new Set(cards.map((c) => c.group))];
  const top = (list, n) => list.filter(([, how]) => how >= 2).slice(0, n).map(([id]) => `\`${id.replace(/^references\//, '')}\``).join(' · '), more = (list, n) => { const k = list.filter(([, how]) => how >= 2).length - n, low = list.filter(([, how]) => how < 2).length; return [k > 0 ? `${k} more` : '', low ? `${low} near it` : ''].filter(Boolean).join(', '); };
  const doc = ['<!-- Generated by tools/build-map.mjs. Do not edit: change a card, the index or the tables in that file, then run it. -->', '# The map', '',
    '*Everything this library holds, under the need it serves. For a person who wants to see what is there. An agent asks `sn map <need>` and gets the same, best first.*', '',
    `| What | How many | Named by a card | Found under a card | Under a part of the library only |`, '| --- | --- | --- | --- | --- |', ...Object.entries(m.counts).map(([k, c]) => `| ${kinds[k]} | ${c.all} | ${c.named} | ${c.card} | ${c.all - c.card} |`), `| principles, laws and effects | ${m.laws} | | ${new Set(m.needs.flatMap((n) => n.laws.map((l) => l.at))).size} are among the eight shown with a card | the rest by \`sn principle\` |`, '',
    'A card names about five things. "Found under a card" adds what those files link to and what is about the same thing by its own words. What stands under a part of the library only is reached by asking for that part: `sn map people`, `sn map practice`.', '',
    ...groups.flatMap((g) => [`## ${g[0].toUpperCase()}${g.slice(1)}`, '', ...cards.filter((c) => c.group === g).flatMap((c) => [`### ${c.name} · \`sn map ${c.id}\``, '', c.for, '',
      `- **Run** ${top(c.run, 6)}${more(c.run, 6) ? ` (${more(c.run, 6)})` : ''}`, `- **Read** ${top(c.read, 6)}${more(c.read, 6) ? ` (${more(c.read, 6)})` : ''}`, ...(c.take.length ? [`- **Take** ${top(c.take, 6)}${more(c.take, 6) ? ` (${more(c.take, 6)})` : ''}`] : []), ...(c.ask.length ? [`- **Ask** ${c.ask.map(([id]) => `\`${id}\``).join(' · ')}`] : []), ...(c.laws.length ? [`- **Laws** ${c.laws.map((l) => `${l.name} (${l.grade})`).join(' · ')}`] : []), ''])]),
    '## The parts of the library', '', ...themes.flatMap((t) => [`### ${t.name} · \`sn map ${t.id}\``, '', `${t.read.length ? `${t.read.length} references. ` : ''}${t.run.length ? `${t.run.length} commands. ` : ''}${t.take.length ? `${t.take.length} things to take. ` : ''}${t.ask.length ? `${t.ask.length} to ask. ` : ''}`.trim(), '', ...(t.read.length ? [t.read.slice(0, 40).map(([id]) => `\`${id.replace(/^references\//, '')}\``).join(' · '), ''] : []), ...(!t.read.length && (t.run.length || t.take.length || t.ask.length) ? [[...t.run, ...t.ask, ...t.take].slice(0, 40).map(([id]) => `\`${id}\``).join(' · '), ''] : [])]),
    '## What agents reached for', '', `In ${m.used.builds} recorded builds with the skill (${Object.entries(m.used.work).map(([k, n]) => `${n} ${k}`).join(', ')}), ${m.used.things} of ${Object.keys(m.items).length} things were run or opened at least once. The cards are read through \`sn start\` in every build and are not counted here. What nobody reached for is not thereby useless: these were one-line jobs of four kinds. It is where to look before adding more. \`sn map --used\` gives the same.`, '',
    '| Thing | Builds |', '| --- | --- |', ...Object.entries(m.items).filter(([, it]) => it.used).sort((a, b) => b[1].used - a[1].used || a[0].localeCompare(b[0])).map(([id, it]) => `| \`${id.replace(/^references\//, '')}\` | ${it.used} of ${m.used.builds} |`), '',
    '## Beyond the skill', '', 'What else this repository holds, read from its folders.', '', '### Trials, each with its plan, its rule and how it came out (`benchmark/trial`)', '', ...m.beyond.trials.map(([d, t]) => `- \`${d}\`: ${t}`), '', '### Documents (`docs`)', '', ...m.beyond.docs.map(([f, t]) => `- \`${f}\`: ${t}`), '', `### Packages for other hosts (\`dist\`)`, '', m.beyond.hosts.map((h) => `\`${h}\``).join(' · '), '', 'Every file of the repository by its part: [INVENTORY.md](../INVENTORY.md).',
  ].join('\n').replace(/\n{3,}/g, '\n\n');
  return { json, doc: `${doc.trimEnd()}\n` };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const m = build(), { json, doc } = render(m);
  if (m.lost.length) { console.error(`${m.lost.length} things have no place in the map. Name each in a card, link it from a reference, or give its folder a place in tools/build-map.mjs:\n  ${m.lost.join('\n  ')}`); process.exit(1); }
  if (process.argv.includes('--check')) { const stale = [[OUT, json], [DOC, doc]].filter(([f, t]) => !existsSync(f) || read(f) !== t).map(([f]) => relative(ROOT, f)); if (stale.length) { console.error(`${stale.join(' and ')} ${stale.length > 1 ? 'are' : 'is'} stale: node tools/build-map.mjs`); process.exitCode = 1; } else console.log('The map is up to date, and nothing is without a place.'); } else { writeFileSync(OUT, json); writeFileSync(DOC, doc); console.log(`map.json: ${m.needs.length} needs, ${Object.keys(m.items).length} things, ${m.laws} laws, ${json.length} bytes. docs/MAP.md: ${doc.split('\n').length} lines.`); console.log(Object.entries(m.counts).map(([k, c]) => `  ${k.padEnd(10)} ${String(c.all).padStart(4)}   named by a card ${String(c.named).padStart(3)}   found under a card ${String(c.card).padStart(3)}   under a part of the library only ${String(c.all - c.card).padStart(3)}`).join('\n')); }
}
