#!/usr/bin/env node
/**
 * second-nature · brand.mjs
 *
 * One brand file in; themes, tokens, a guide, an inventory of the old brand and the plan for replacing it out.
 *
 *   node brand.mjs init --name "…" [--color "ink=#1b1b1f" …] [--font "…"] [--logo logo.svg] [--out brand.json]
 *   node brand.mjs init --from <page.html or address>     reads a page, and marks every guess as a guess
 *   node brand.mjs check brand.json [--profile press.icc] [--today 2027-01-31] [--strict]        no browser
 *   node brand.mjs build brand.json --out <folder> [--prefix x-] [--assets https://…/] [--scan inventory.json]
 *                                   [--kit] [--no-office] [--anyway]
 *   node brand.mjs scan <pages, files, folders or addresses> --brand brand.json [--out <folder>] [--today …] [--no-browser]
 *   node brand.mjs theme "#1a7f5a" [--for "Customer"] [--brand brand.json] [--out preview.html]
 *
 *   --json prints data. --force may overwrite. Nothing is written over without it.
 *
 * Findings are fail (measured and certain), look (a person decides) and not read (it could not be opened). There is no
 * score: one unreadable button among twenty good ones is still an unreadable button.
 * The brand file is not AdCP's /.well-known/brand.json. Keep it in the repository; build writes the AdCP file from it.
 * Exit 0 fine, 1 something fails, 2 usage or a file that cannot be read, 3 no browser.
 *
 * Exports: run(argv), and from brand/: load, complete, pairs, checkFile, outputs, checkOutputs, customerTheme, scan,
 * report, guide. Importing runs nothing. Guide: references/rebrand.md. Example: templates/brand/.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { complete, isDate, load, today } from './brand/file.mjs';
import { checkFile } from './brand/check.mjs';
import { checkOutputs, outputs } from './brand/build.mjs';
import { customerCSS, customerTheme, slug } from './brand/theme.mjs';
import { profile } from './brand/ink.mjs';
import { mastersOf, scan } from './brand/scan.mjs';
import { report, sentence } from './brand/report.mjs';
import { fromFacts, starter } from './brand/init.mjs';
import { preview } from './brand/preview.mjs';

export { complete, load, pairs } from './brand/file.mjs';
export { checkFile, checkOutputs, customerTheme, outputs, report, scan };
export { guide } from './brand/guide.mjs';

const HELP = `sn brand: one brand file in; themes, kit, guide, checks and the plan for moving an organisation out.

  init --name "…" [--color "ink=#1b1b1f"] [--font "…"] [--logo logo.svg] [--out brand.json]
  init --from <page or address>              a first file from a page; every guess is marked
  check brand.json [--profile press.icc] [--today date] [--strict]
  build brand.json --out <folder> [--prefix x-] [--assets https://…/] [--scan inventory.json] [--kit] [--no-office] [--anyway]
  scan <pages, files, folders or addresses> --brand brand.json [--out <folder>] [--today date] [--no-browser]
  theme "#1a7f5a" [--for "Customer"] [--brand brand.json] [--out preview.html]

  --json    data instead of sentences          --force     may overwrite
  --strict  check: exit 1 for a look as well    --today     judge dates as of that day
  --anyway  build although the file has faults  --kit       every logo size and format too

A full example to try: templates/brand/. How to use it for a rebrand: references/rebrand.md.`;
const usage = (m) => Object.assign(new Error(m), { code: 'EUSAGE' }), plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`, short = (f) => { const r = relative(process.cwd(), f); return r && !r.startsWith('..') ? r : f; };
const FLAGS = { init: ['name', 'color', 'font', 'logo', 'from', 'out', 'url'], check: ['file', 'brand', 'profile', 'today'], build: ['file', 'brand', 'out', 'prefix', 'assets', 'scan', 'today', 'profile'], scan: ['file', 'brand', 'out', 'today', 'most', 'width'], theme: ['for', 'brand', 'file', 'out', 'prefix'] }, SWITCH = { init: ['json', 'force'], check: ['json', 'strict'], build: ['json', 'force', 'kit', 'no-office', 'anyway'], scan: ['json', 'force', 'no-browser'], theme: ['json', 'force'] };

function options(command, argv) {
  const o = { _: [] }; for (let i = 0; i < argv.length; i++) { const a = argv[i]; if (!a.startsWith('--')) { o._.push(a); continue; } const [name, inline] = [a.slice(2).split('=')[0], a.includes('=') ? a.slice(a.indexOf('=') + 1) : undefined]; if (SWITCH[command].includes(name)) { o[name] = true; continue; } if (!FLAGS[command].includes(name)) throw usage(`brand ${command} does not know --${name}. It knows ${[...FLAGS[command], ...SWITCH[command]].map((x) => `--${x}`).join(', ')}.`); const v = inline ?? argv[++i]; if (v === undefined || (inline === undefined && v.startsWith('--'))) throw usage(`--${name} needs a value after it.`); if (['color', 'font', 'logo'].includes(name)) (o[name] ||= []).push(v); else o[name] = v; }
  if (o.today && !isDate(o.today)) throw usage(`--today is a day written as 2027-01-31, not "${o.today}".`); return o;
}
const brandOf = (o) => { const f = o.file || o.brand || o._.find((x) => /\.json$/i.test(x)); if (!f) throw usage('Say which brand file: brand.json. To make a first one: brand init --name "…".'); return load(f); };
/** Writes a set of files, all or none: nothing is written if one of them is there and --force is not. */
function write(dir, files, force) { const at = Object.keys(files).map((f) => [f, resolve(dir, f)]), there = at.filter(([, p]) => existsSync(p)); if (there.length && !force) throw usage(`Already there: ${there.slice(0, 3).map(([, p]) => short(p)).join(', ')}${there.length > 3 ? ` and ${there.length - 3} more` : ''}. Add --force to replace, or give another place.`); for (const [f, p] of at) { mkdirSync(dirname(p), { recursive: true }); const v = files[f]; writeFileSync(p, typeof v === 'string' || Buffer.isBuffer(v) || v instanceof Uint8Array ? v : `${JSON.stringify(v, null, 2)}\n`); } return at.map(([, p]) => p); }
const line = (f) => `  ${f.level.padEnd(8)} ${f.say}${f.fix ? ` ${f.fix}` : ''}${f.line ? `  (line ${f.line})` : ''}`;
const inkOf = (o) => { if (!o.profile) return null; if (!existsSync(o.profile)) throw usage(`There is no profile ${o.profile}. Give an .icc or .icm file from your printer, or leave --profile out for an estimate.`); return profile(readFileSync(o.profile), basename(o.profile)); };

const DO = {
  async init(o) {
    const out = resolve(o.out || 'brand.json'), date = today(); let made; if (existsSync(out) && !o.force) throw usage(`Already there: ${short(out)}. Add --force to replace, or give another place with --out.`);
    if (o.from) { const { camera } = await import('./eye/camera.mjs'), { listen, script } = await import('./brand/page.mjs'), cam = await camera(); let ear; try { ear = await listen(); await cam.take(o.from, { width: 1280, full: true, alter: script(ear.url) }); const facts = await ear.facts(); if (!facts || facts.error) throw usage(`${o.from} could not be read from the inside. Give the answers instead: --name, --color, --font, --logo.`); made = fromFacts(facts, { name: o.name, date, url: /^https?:/.test(o.from) ? new URL(o.from).origin : null }); } finally { ear?.close(); await cam.close(); } }
    else { if (!o.name) throw usage('Give a name, or a page to read: brand init --name "…" or brand init --from page.html.'); o.color = (o.color || []).flatMap((c) => c.split(/\s*,\s*/)); for (const c of o.color) if (!/^([^=]+=)?#[0-9a-f]{6}$/i.test(c)) throw usage(`--color is "name=#rrggbb", not "${c}".`); made = starter({ name: o.name, colors: o.color, fonts: o.font, logos: (o.logo || []).map((l) => relative(dirname(out), resolve(l)).replace(/\\/g, '/')), url: o.url, date }); }
    const paths = write(dirname(out), { [basename(out)]: made.file, ...made.save }, o.force), check = checkFile({ raw: made.file, dir: dirname(out) }); return { code: 0, data: { file: out, wrote: paths, guesses: made.file.guesses, missing: check.findings.filter((f) => f.level === 'fail') }, say: [`Wrote ${paths.map(short).join(', ')}.`, ...(made.file.guesses.length ? [`${plural(made.file.guesses.length, 'guess', 'guesses')}, each listed in "guesses" with its reason:`, ...made.file.guesses.map((g) => `  ${g.field}: ${g.why}.`)] : []), ...(check.counts.fail ? ['Still to do before it can be built:', ...check.findings.filter((f) => f.level === 'fail').map(line)] : []), `Next: brand check ${short(out)}`] };
  },
  check(o) {
    const l = brandOf(o), r = checkFile(l, { now: o.today || today(), model: inkOf(o) }), bad = r.pairs.filter((p) => !p.ok).length, code = r.counts.fail || (o.strict && r.counts.look) ? 1 : 0, { brand, marks, ...rest } = r;
    return { code, data: { file: l.file, ...rest, pairs: r.pairs }, say: [`${brand.title}, version ${brand.version}, read as of ${r.now}.`, ...r.findings.map(line), r.findings.length ? '' : 'Nothing to say about it.', `${r.counts.fail} fail, ${r.counts.look} look, ${r.counts['not read']} not read. ${r.pairs.length} colour pairs in ${Object.keys(brand.themes).length} themes: ${bad ? `${plural(bad, 'pair')} cannot be read` : 'all can be read'}.`, o.profile ? `Print was judged with ${r.ink}.` : 'Print was judged with a built-in estimate, because no profile was given (--profile press.icc). It is a warning, not a proof.', ...(r.derived.length ? [`${r.derived.length} values were not in the file and were worked out: ${r.derived.slice(0, 5).join(', ')}${r.derived.length > 5 ? ' and more (--json lists them)' : ''}.`] : [])] };
  },
  async build(o) {
    if (!o.out) throw usage('Say where to: brand build brand.json --out <folder>.'); const l = brandOf(o), now = o.today || today(), r = checkFile(l, { now, model: inkOf(o) }), brand = r.brand, fails = r.findings.filter((f) => f.level === 'fail'); if (o.assets && !/^https?:\/\//.test(o.assets)) throw usage('--assets is the web address of the folder the logos will be served from, as https://…/'); if (o.prefix && !/^[a-z][\w-]*$/i.test(o.prefix)) throw usage('--prefix is letters, digits and hyphens, as "acme-".');
    if (fails.length && !o.anyway) return { code: 1, data: { built: false, findings: r.findings, counts: r.counts }, say: [`Nothing was written: ${plural(fails.length, 'thing')} in the brand file ${fails.length === 1 ? 'fails' : 'fail'}.`, ...fails.map(line), 'Put it right, or add --anyway to build with the fault in every file.'] };
    const all = mastersOf(brand, l.dir), logos = Object.fromEntries(all.filter((m) => !m.old && !m.missing).map((m) => [m.id, m])), retired = all.filter((m) => m.old), inventory = o.scan ? JSON.parse(readFileSync(o.scan, 'utf8')) : null, prefix = o.prefix ? o.prefix.replace(/-?$/, '-') : '', dir = resolve(o.out), notes = [];
    const places = inventory ? { date: inventory.date, places: inventory.places.filter((p) => p.old).map((p) => ({ target: p.target, old: p.old, what: [...new Set(p.findings.filter((f) => /-old$/.test(f.id)).map((f) => ({ 'mark-old': 'old mark', 'colour-old': 'old colour', 'name-old': 'old name', 'face-old': 'old typeface' })[f.id]))].join(', ') })) } : null, made = outputs(brand, { logos, now, prefix, assets: o.assets || null, scan: places, retired }); notes.push(...made.notes);
    if (o.kit) { const { kit } = await import('./logo/kit.mjs'), src = (v) => all.find((m) => !m.old && m.source && m.background !== 'dark-bg' && v(m)), symbol = src((m) => m.variant === 'icon'), name = src((m) => m.variant !== 'icon'); if (!symbol && !name) notes.push('No kit: it needs a logo that is an SVG.'); else for (const [f, v] of Object.entries(kit({ symbol: symbol?.source || null, name: name?.source || null, title: brand.title, back: brand.themes.light.roles.page.hex, dark: brand.themes.dark.roles.page.hex, contact: brand.owner?.contact || '' }))) made.files[`kit/${f}`] = v; }
    const own = checkOutputs(brand, made.files, { prefix, retired }), paths = write(dir, made.files, o.force), wrong = own.filter((c) => !c.ok);
    if (!o['no-office']) { let office = null; try { office = await import('./brand/office.mjs'); } catch (e) { notes.push(e.code === 'ERR_MODULE_NOT_FOUND' ? 'No Office files: brand/office.mjs is not installed here.' : `No Office files: ${e.message.split('\n')[0]}.`); } if (office?.writeOffice) try { const w = await office.writeOffice(l.raw, join(dir, 'office'), { base: l.dir, force: !!o.force }); paths.push(...(w.files || []).map((f) => f.file || f)); if (w.ok === false) wrong.push({ id: 'office', ok: false, say: 'a colour pair in the Office files cannot be read' }); } catch (e) { notes.push(`The Office files were not written: ${e.message.split('\n')[0]}`); } }
    return { code: wrong.length || fails.length ? 1 : 0, data: { built: true, dir, files: paths, checks: own, notes, findings: r.findings }, say: [`Wrote ${plural(paths.length, 'file')} to ${short(dir)}:`, ...group(paths.map((p) => relative(dir, p).replace(/\\/g, '/'))), wrong.length ? `Its own check found ${plural(wrong.length, 'fault')}:` : `Read back and held against the brand file: ${own.length} of ${own.length} checks pass.`, ...wrong.map((c) => `  fail     ${c.say}`), ...notes.map((n) => `  note     ${n}`), ...(r.counts.look ? [`${plural(r.counts.look, 'thing')} in the brand file ${r.counts.look === 1 ? 'needs' : 'need'} a look: brand check ${short(l.file)}`] : [])] };
  },
  async scan(o) {
    const l = load(o.brand || o.file || (existsSync('brand.json') ? 'brand.json' : (() => { throw usage('Say which brand to hold it against: --brand brand.json.'); })())); if (!o._.length) throw usage('Say what to read: brand scan <pages, files, folders or addresses> --brand brand.json.'); const dir = o.out ? resolve(o.out) : null; if (dir && !o.force) for (const f of ['inventory.json', 'inventory.html']) if (existsSync(join(dir, f))) throw usage(`Already there: ${short(join(dir, f))}. Add --force to replace, or give another folder.`);
    const r = await scan(o._, l, { now: o.today || today(), browser: !o['no-browser'], shots: !!dir, most: +o.most || 400, width: +o.width || 1280, tell: o.json ? undefined : (t) => process.stderr.isTTY && process.stderr.write(`  reading ${t}\n`) }), html = dir ? report(r, mastersOf(complete(l.raw), l.dir)) : null; for (const p of r.places) delete p.image; const paths = dir ? write(dir, { 'inventory.json': r, 'inventory.html': html }, o.force) : [];
    const worst = r.places.filter((p) => p.findings.some((f) => f.level !== 'excused')); return { code: r.counts.fail ? 1 : 0, data: r, say: [sentence(r), ...worst.slice(0, 20).flatMap((p) => [`${p.target}`, ...p.findings.filter((f) => f.level !== 'excused').sort((a, b) => (a.level < b.level ? -1 : a.level > b.level ? 1 : 0)).slice(0, 12).map((f) => line({ ...f, line: f.lines?.[0] }))]), ...(worst.length > 20 ? [`And ${worst.length - 20} more places.`] : []), ...r.notRead.map((x) => `  not read ${x.target}: ${x.why}.`), `${r.counts.fail} fail, ${r.counts.look} look, ${r.counts['not read']} not read${r.counts.excused ? `, ${r.counts.excused} allowed by an exception` : ''}, in ${plural(r.places.length, 'place')}.`, ...(paths.length ? [`Wrote ${paths.map(short).join(' and ')}.`] : ['Add --out <folder> for the page with the evidence and the data for the switch list.'])] };
  },
  theme(o) {
    const hex = o._.find((x) => !/\.json$/i.test(x)); if (!hex) throw usage('Give the colour, in quotes: brand theme "#1a7f5a" --for "Customer".'); const l = o.brand || o.file ? load(o.brand || o.file) : null, brand = l ? complete(l.raw) : null, t = customerTheme(hex, { brand, name: o.for || 'customer' }), css = customerCSS(t, { prefix: o.prefix ? o.prefix.replace(/-?$/, '-') : '' }), base = brand || complete({ names: [{ en: 'the product' }], colors: { page: '#ffffff', text: '#1b1b1f' }, type: 'system-ui', shape: { corner: 8 } }), paths = o.out ? write(dirname(resolve(o.out)), { [basename(o.out)]: preview(t, base) }, o.force) : [];
    const side = (m) => { const x = t.themes[m]; return [`${m === 'light' ? 'Light' : 'Dark'}: ${x.exact ? `buttons use ${t.hex} as it is` : `buttons use ${x.roles.action}`}, links ${x.roles.link}, label on the colour ${x.roles.on_brand}.`, ...x.changes.map((c) => `  changed  ${c.why}`)]; }; return { code: 0, data: { ...t, css }, say: [`${t.hex} for ${t.name}. Large areas keep it exactly.`, ...side('light'), ...side('dark'), ...t.notes.map((n) => `  look     ${n.say}`), `Not theirs to change: ${t.kept.join(', ')}, and the size of text.`, '', css.trim(), ...(paths.length ? ['', `Wrote ${paths.map(short).join(', ')}: the two side by side.`] : ['', `Use it with data-customer="${slug(t.name)}". Add --out preview.html to see it.`])] };
  },
};
/** Files by folder, so that sixty names are not sixty lines. */
function group(files) { const by = new Map(); for (const f of files) { const d = f.includes('/') ? `${f.split('/')[0]}/` : ''; if (!by.has(d)) by.set(d, []); by.get(d).push(d ? f.slice(d.length) : f); } return [...by].map(([d, f]) => `  ${d}${d ? ' ' : ''}${f.length > 9 ? `${f.slice(0, 5).join(', ')} and ${f.length - 5} more` : f.join(', ')}`); }

/** { code, text } for an argument list. Throws nothing. */
export async function run(argv) {
  const [command, ...rest] = argv; if (!command || /^(-h|--help|help)$/.test(command)) return { code: command ? 0 : 2, text: HELP };
  try { if (!Object.hasOwn(DO, command)) throw usage(`There is no "brand ${command}". There are init, check, build, scan and theme.`); if (rest.includes('--help')) return { code: 0, text: HELP }; const o = options(command, rest), r = await DO[command](o); return { code: r.code, text: o.json ? JSON.stringify(r.data, null, 2) : r.say.filter((x) => x !== undefined && x !== null).join('\n').replace(/\n{3,}/g, '\n\n') }; } catch (e) { const code = e.code === 'ENOBROWSER' ? 3 : 2; return { code, text: `brand: ${String(e.message).split('\n')[0]}`, error: true }; }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) run(process.argv.slice(2)).then(({ code, text, error }) => (error ? process.stderr : process.stdout).write(`${text}\n`, () => process.exit(code))); // a timer left by the camera would hold the prompt for 15 seconds
