/**
 * second-nature · brand/scan.mjs
 *
 * The inventory a rebrand starts from: which colours, typefaces, marks and names are in use where, how often, and which
 * are the old brand's, nearly the brand's, or the brand's.
 *
 *   gather(targets, { most })            files and addresses to read, and what was passed over
 *   scan(targets, loaded, options)       everything found, as data (report.mjs makes a page of it)
 *       options: now, browser (false reads files as text only), shots, width, office, tell(line)
 *
 * Pages are opened in a browser and read as they are drawn. Style sheets and code are read line by line. PNG and other
 * pictures are read for a known mark and for flat colour. PDF files give their typefaces; Office files go to office.mjs
 * when it is there. What cannot be opened is listed as not read, never as passed.
 */
import { createServer } from 'node:http';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { basename, dirname, extname, join, relative, resolve, sep } from 'node:path';
import { camera } from '../eye/camera.mjs';
import { decodePNG } from '../eye/raster.mjs';
import { readPDF } from '../eye/pdf-read.mjs';
import { complete, today } from './file.mjs';
import { readMark, fromSVG, identify } from './marks.mjs';
import { colourOf, court, judgeCode, judgePage, judgePicture, judgeWords } from './judge.mjs';
import { dateSay } from './guide.mjs';
import { listen, script } from './page.mjs';

const PAGE = new Set(['.html', '.htm', '.xhtml']), CODE = new Set(['.css', '.scss', '.less', '.sass', '.pcss', '.js', '.mjs', '.cjs', '.jsx', '.ts', '.tsx', '.vue', '.svelte', '.astro', '.json', '.yml', '.yaml', '.md', '.mdx', '.txt', '.csv', '.xml', '.php', '.twig', '.hbs', '.liquid', '.swift', '.kt']), PICTURE = new Set(['.png', '.jpg', '.jpeg', '.webp', '.avif', '.gif']), OFFICE = new Set(['.pptx', '.potx', '.docx', '.dotx', '.xlsx']);
const PASS = new Set(['node_modules', '.git', '.svn', '.next', '.nuxt', '.cache', '.turbo', 'vendor', 'bower_components', 'coverage', '__pycache__']), LOCK = /^(package-lock\.json|yarn\.lock|pnpm-lock\.yaml|composer\.lock)$|\.min\.(js|css)$|\.map$/i, BIG = 3_000_000;
const isURL = (t) => /^https?:\/\//i.test(t), fail = (m, code) => Object.assign(new Error(m), { code });
export const kindOf = (t) => { if (isURL(t)) return 'page'; const e = extname(t).toLowerCase(); return PAGE.has(e) ? 'page' : e === '.svg' ? 'drawing' : CODE.has(e) ? 'code' : PICTURE.has(e) ? 'picture' : e === '.pdf' ? 'pdf' : OFFICE.has(e) ? 'office' : null; };

export function gather(targets, { most = 400, skip = [] } = {}) {
  const files = [], passed = new Map(), never = new Set(skip.map((f) => resolve(f))), pass = (why) => passed.set(why, (passed.get(why) || 0) + 1);
  const walk = (dir, root) => { for (const e of readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) { const f = join(dir, e.name); if (e.isDirectory()) { if (PASS.has(e.name) || e.name.startsWith('.')) pass('folders of other people’s code'); else walk(f, root); continue; } if (!e.isFile()) continue; if (never.has(f)) { pass('of the brand’s own files'); continue; } if (LOCK.test(e.name)) { pass('lock files and minified code'); continue; } const kind = kindOf(f); if (!kind) { pass(`${extname(e.name).toLowerCase() || 'nameless'} files`); continue; } if (statSync(f).size > BIG && kind === 'code') { pass('very large text files'); continue; } files.push({ target: f, name: relative(root, f).split(sep).join('/'), root, kind }); } };
  for (const t of targets) { if (isURL(t)) { files.push({ target: t, name: t, kind: 'page', root: null }); continue; } const f = resolve(t); if (!existsSync(f)) throw fail(`There is no file or folder ${t}. Give a page, a file, a folder or an http address.`, 'ENOTARGET'); if (statSync(f).isDirectory()) walk(f, f); else { const kind = kindOf(f); if (!kind) { files.push({ target: f, name: basename(f), root: dirname(f), kind: 'other' }); continue; } files.push({ target: f, name: basename(f), root: dirname(f), kind }); } }
  const over = files.length - most; if (over > 0) { passed.set(`files after the first ${most}`, over); files.length = most; } return { files, passed: Object.fromEntries(passed) };
}

const TYPES = { '.html': 'text/html', '.htm': 'text/html', '.xhtml': 'application/xhtml+xml', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.otf': 'font/otf', '.ico': 'image/x-icon' };
/** A folder served as a site, so that a page in one folder finds its styles in another. Never outside that folder. */
async function site(root) {
  const base = resolve(root), server = createServer((req, res) => { try { const file = resolve(base, `.${decodeURIComponent(new URL(req.url, 'http://x').pathname)}`); if (!(file === base || file.startsWith(base + sep)) || !existsSync(file) || !statSync(file).isFile()) return res.writeHead(404).end(); res.writeHead(200, { 'content-type': TYPES[extname(file).toLowerCase()] || 'application/octet-stream' }).end(readFileSync(file)); } catch { res.writeHead(400).end(); } });
  await new Promise((r) => server.listen(0, '127.0.0.1', r)); return { at: (f) => `http://127.0.0.1:${server.address().port}/${relative(base, f).split(sep).map(encodeURIComponent).join('/')}`, close: () => { server.closeAllConnections?.(); server.close(); } };
}

/** The masters of a brand, present and retired, ready to be compared with. */
export function mastersOf(brand, dir) {
  const read = (file, more) => ({ ...readMark(resolve(dir, file)), file, path: resolve(dir, file), ...more }), now = brand.logos.filter((l) => l.file).map((l) => ({ ...l, ...read(l.file, { id: l.id, old: false }) })), old = (brand.rebrand?.from?.logos || []).map((f) => read(f, { id: basename(f).replace(/\.\w+$/, ''), old: true }));
  return [...now, ...old];
}

const merge = (into, item, key, add) => { const k = key(item), o = into.get(k); if (o) add(o, item); else into.set(k, { ...item }); };
/** Reads everything and holds it against the brand. */
export async function scan(targets, { raw, dir, file }, { now = today(), browser = true, shots = true, width = 1280, most = 400, tell = () => {}, office = undefined } = {}) {
  const brand = complete(raw), all = mastersOf(brand, dir), masters = all.filter((m) => m.layers), blind = all.filter((m) => !m.layers), c = court(brand, { masters, now }), { files, passed } = gather(targets, { most, skip: [file, ...all.map((m) => m.path)].filter(Boolean) }), places = [], notRead = [], hashes = new Map(all.filter((m) => m.hash).map((m) => [m.hash, m])); if (!files.length) throw fail(`There is nothing to read there${Object.keys(passed).length ? ` (passed over: ${Object.entries(passed).map(([k, n]) => `${n} ${k}`).join(', ')})` : ''}.`, 'ENOTARGET');
  for (const m of blind) notRead.push({ target: m.file, why: m.missing ? 'the file is not there, so this mark cannot be looked for' : m.bitmap ? 'it is not an SVG, so only exact copies of the file are found' : m.unread });
  const put = (f, r, more = {}) => places.push({ target: f.name, kind: f.kind, ...r, ...more }), miss = (f, why) => notRead.push({ target: f.name, why });
  const same = (f) => { try { const m = hashes.get(readMark(f.target).hash); return m || null; } catch { return null; } };
  // Files that need no browser
  const waiting = []; for (const f of files) {
    if (f.kind === 'page' && browser) { waiting.push(f); continue; } if (f.kind === 'picture' && extname(f.target).toLowerCase() !== '.png' && browser) { waiting.push(f); continue; }
    try {
      if (f.kind === 'page' && isURL(f.target)) { miss(f, 'an address needs a browser'); continue; }
      if (f.kind === 'code' || f.kind === 'page') { const r = judgeCode(readFileSync(f.target, 'utf8'), f.kind === 'page' ? 'html' : extname(f.target).slice(1).toLowerCase(), c, { target: f.name }); put(f, r, f.kind === 'page' ? { note: 'Read as text: no typefaces, sizes or marks.' } : {}); }
      else if (f.kind === 'drawing') put(f, drawing(f, c, same(f)));
      else if (f.kind === 'picture') { if (extname(f.target).toLowerCase() !== '.png') { miss(f, 'only PNG pictures can be read without a browser'); continue; } const bytes = readFileSync(f.target); put(f, judgePicture(decodePNG(bytes), c, { target: f.name, profile: /iCCP|sRGB/.test(bytes.toString('latin1', 0, 4096)) })); }
      else if (f.kind === 'pdf') put(f, pdf(readPDF(readFileSync(f.target)), c, f.name), { note: 'A PDF gives its typefaces. Its colours and marks were not read.' });
      else if (f.kind === 'office') { office ??= await import('./office.mjs').then((m) => m.readOffice || null, () => null); if (!office) { miss(f, 'the reader for Office files is not installed here'); continue; } put(f, officeFile(await office(f.target), c, f.name), { note: 'Names inside Office files were not read.' }); }
      else miss(f, 'this kind of file is not known here');
    } catch (e) { miss(f, String(e.message).split('\n')[0]); }
  }
  // Pages and pictures, three at a time in one browser
  if (waiting.length) {
    let cam = null; const sites = new Map(), siteFor = async (root) => { if (!sites.has(root)) sites.set(root, site(root)); return sites.get(root); }; const roots = waiting.filter((f) => f.root).map((f) => resolve(f.root)), home = (f) => (roots.length && f.root && resolve(f.target).startsWith(resolve(dir) + sep) ? resolve(dir) : resolve(f.target).startsWith(process.cwd() + sep) && !files.some((x) => x.name.includes('/')) ? process.cwd() : f.root);
    try {
      cam = await camera(); const next = async () => { for (let f; (f = waiting.shift());) { tell(f.name); let ear = null; try {
        if (f.kind === 'picture') { const shot = await cam.take(f.target); put(f, judgePicture(shot.image, c, { target: f.name })); continue; }
        ear = await listen(); const target = f.root ? (await siteFor(home(f))).at(f.target) : f.target, shot = await cam.take(target, { width, height: 900, full: true, alter: script(ear.url), phone: false }), facts = await ear.facts(); if (!facts || facts.error) { miss(f, facts?.error ? `the page stopped the reader: ${facts.error.split('\n')[0]}` : 'the page does not let anything be read from it'); continue; }
        const r = judgePage(facts, c, { target: f.name, image: shot.image }); put(f, r, { title: facts.title, size: facts.size, words: facts.said.reduce((a, t) => a + t.text.split(' ').length, 0), ...(shots ? { image: shot.image } : {}) });
      } catch (e) { if (e.code === 'ENOBROWSER') throw e; miss(f, String(e.message).split('\n')[0]); } finally { ear?.close(); } } }; await Promise.all([next(), next(), next()]);
    } finally { await cam?.close(); for (const s of sites.values()) (await s).close(); }
  }
  places.sort((a, b) => files.findIndex((f) => f.name === a.target) - files.findIndex((f) => f.name === b.target));
  const colours = new Map(), faces = new Map(), marks = new Map(), names = new Map(), left = new Map(), findings = [];
  for (const p of places) {
    p.old = p.findings.filter((x) => /-old$|^mark-both$/.test(x.id) && x.level !== 'excused').length; findings.push(...p.findings);
    for (const x of p.colours) merge(colours, { ...x, places: [p.target] }, (o) => o.hex, (o, i) => { o.n += i.n; o.uses = [...new Set([...o.uses, ...i.uses])]; o.places.push(p.target); });
    for (const x of p.faces) merge(faces, { ...x, chars: x.chars || 0, n: x.n || 0, places: [p.target] }, (o) => `${o.asked}|${o.drawn || o.asked}`, (o, i) => { o.chars += i.chars; o.n += i.n; o.drawn ||= i.drawn; o.places.push(p.target); });
    for (const x of p.marks) if (x.id) merge(marks, { id: x.id, status: x.status, n: 1, places: [p.target] }, (o) => o.id, (o) => { o.n++; if (!o.places.includes(p.target)) o.places.push(p.target); });
    for (const x of p.names) merge(names, { ...x, places: [p.target] }, (o) => `${o.kind}|${o.term}`, (o, i) => { o.n += i.n; o.places.push(p.target); }); for (const [k, n] of Object.entries(p.left || {})) left.set(k, (left.get(k) || 0) + n);
  }
  const by = (m, k) => [...m.values()].sort((a, b) => b[k] - a[k]), counts = Object.fromEntries(['fail', 'look', 'excused'].map((l) => [l, findings.filter((f) => f.level === l).length]));
  return { brand: { id: brand.id, title: brand.title, version: brand.version, ends: c.ends, over: c.over }, date: now, places, colours: by(colours, 'n'), faces: by(faces, 'chars'), marks: by(marks, 'n'), names: by(names, 'n'), findings, counts: { ...counts, 'not read': notRead.length + findings.filter((f) => f.level === 'not read').length }, notRead, left: Object.fromEntries(left), passed };
}

function drawing(f, c, exact) {
  const source = readFileSync(f.target, 'utf8'), r = judgeCode(source, 'svg', c, { target: f.name }); let shape = null; try { shape = fromSVG(source); } catch { return r; }
  const best = exact ? { id: exact.id, old: exact.old, score: 1 } : identify(shape, c.masters)[0]; if (!best || best.score < 0.8) return r; r.marks.push({ status: best.old ? 'old' : 'on', id: best.id, score: best.score, how: 'file', path: 'the whole file', box: null });
  // Its colours are the mark's own: one finding, not three
  r.findings = r.findings.filter((x) => !/^colour/.test(x.id)); r.colours = best.old ? r.colours : r.colours.filter((x) => x.status !== 'other');
  if (best.old) r.findings.push({ level: c.over ? 'fail' : 'look', id: 'mark-old', target: f.name, say: `${exact ? 'This file is' : 'This is a drawing of'} a retired mark, ${c.masters.find((x) => x.id === best.id)?.file || best.id}.`, fix: c.over ? `The old brand ended on ${dateSay(c.ends)}.` : c.ends ? `Allowed until ${dateSay(c.ends)}.` : '', mark: best.id }); else if (!exact && best.score < 0.985) r.findings.push({ level: 'look', id: 'mark-altered', target: f.name, say: `This is like ${c.masters.find((x) => x.id === best.id).file} and is not the same drawing (${Math.round(best.score * 100)}% alike).`, fix: '', mark: best.id }); return r;
}
/** Names in a PDF carry a subset prefix and the weight: ABCDEF+BarlowCondensed-SemiBold is Barlow Condensed. */
export const plainFace = (name) => String(name).replace(/^[A-Z]{6}\+/, '').replace(/(PSMT|PS|MT)(?=-|$)/g, '').replace(/[-,]?(Thin|ExtraLight|UltraLight|Light|Regular|Roman|Book|Medium|Semi-?Bold|Demi-?Bold|Bold|Extra-?Bold|Heavy|Black|Italic|Oblique|It|Bd)+$/i, '').replace(/([a-z])([A-Z])/g, '$1 $2').trim();
function pdf(facts, c, target) {
  const findings = [], faces = [], squash = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, ''), known = (all, n) => all.find((x) => squash(x) === squash(n)); for (const f of facts.fonts || []) { const name = plainFace(f.name || f.base || ''); if (!name) continue; const on = known(c.fonts, name), old = known(c.oldFonts, name), stand = c.stand.find((s) => squash(s.family) === squash(name)), status = on ? 'on' : old ? 'old' : stand ? 'stand-in' : 'other', had = faces.find((x) => x.drawn === (on || name)); if (had) { had.chars += f.chars || 0; continue; } faces.push({ asked: on || name, drawn: on || name, chars: f.chars || 0, status }); if (status === 'old') findings.push({ level: c.over ? 'fail' : 'look', id: 'face-old', target, say: `The old brand’s typeface, ${name}, is in this PDF.`, fix: '' }); else if (status === 'other') findings.push({ level: 'look', id: 'face-other', target, say: `${name} is in this PDF and not in the brand file.`, fix: '' }); if (f.embedded === false) findings.push({ level: 'look', id: 'face-loose', target, say: `${name} is not inside the PDF, so another typeface may be shown in its place.`, fix: 'Export it again with its fonts.' }); }
  return { findings, colours: [], faces, marks: [], names: [], left: {} };
}
/** What office.mjs found: which colours and typefaces come from the theme, which were typed in, and the logos inside. */
export function officeFile(o, c, target) {
  const findings = [], add = (level, id, say, fix = '', seen = {}) => findings.push({ level, id, target, say, fix, ...seen }), times = (n) => (n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`), by = new Map(), slots = Object.entries(o.theme?.colours || {}).filter(([, h]) => h), spots = (w) => { const u = [...new Set(w)]; return u.length > 3 ? `${u.slice(0, 3).join(', ')} and ${u.length - 3} more places` : u.join(', '); };
  // A theme colour that is a tint or a mix of the brand's own is how a theme is made. The same colour typed in is a guess by eye
  const held = (x) => { const r = colourOf(x.hex, c), m = !x.loose && ['near', 'other'].includes(r.status) && r.distance > 2 ? colourOf(x.hex, c, { mixed: true }) : r; return m.status === 'mix' ? m : r; }, faceOf = (n) => (c.fonts.includes(n) ? 'on' : c.oldFonts.includes(n) ? 'old' : c.stand.some((s) => s.family === n) ? 'stand-in' : null);
  for (const [slot, h] of slots) { const k = h.toLowerCase(), had = by.get(k) || { hex: k, n: 0, loose: 0, where: [], slots: [] }; had.slots.push(slot); by.set(k, had); } for (const x of o.colours || []) { const h = String(x.hex).toLowerCase(), had = by.get(h) || { hex: h, n: 0, loose: 0, where: [], slots: [] }, n = x.count || 1; had.n += n; if (!x.themed) { had.loose += n; had.where.push(x.where); } by.set(h, had); }
  const colours = [...by.values()].map((x) => ({ ...x, n: x.n || 1, uses: ['an Office file'], ...held(x) })), how = (x) => (x.loose ? `Typed in ${times(x.loose)}: ${spots(x.where)}. The theme cannot reach ${x.loose === 1 ? 'it' : 'those'}.` : `It is in the theme (${x.slots.join(', ')}): change it once.`);
  for (const x of colours) { if (x.status === 'old') add(c.over ? 'fail' : 'look', 'colour-old', `${x.hex} is the old brand’s colour.`, how(x), { hex: x.hex }); else if (x.status === 'near') add(['#000000', '#ffffff'].includes(x.hex) || !x.loose ? 'look' : 'fail', 'colour-near', `${x.hex} is nearly ${String(x.name).replace(/_/g, ' ')}, and is not it (${x.distance} away).`, `Use ${x.right}. ${how(x)}`, { hex: x.hex, right: x.right }); }
  const share = o.onTheme?.colours; if (share !== null && share !== undefined && share < 0.9) add('look', 'off-theme', `${Math.floor(share * 100)}% of the colours set in the content come from the file’s theme. The rest were typed in, and have to be changed one by one.`, 'Put them on the theme first.');
  const faces = [], put = (name, n, themed, where) => { if (!name) return; const had = faces.find((x) => x.drawn === name); if (had) { had.chars += n; if (!themed) had.loose.push(where); return; } faces.push({ asked: name, drawn: name, chars: n, status: faceOf(name) || faceOf(plainFace(name)) || 'other', loose: themed ? [] : [where] }); };
  for (const k of ['headings', 'text']) put(o.theme?.fonts?.[k], 0, true); for (const f of o.fonts || []) put(f.name, f.count || 1, f.themed, f.where); for (const f of faces) if (f.status === 'old') add(c.over ? 'fail' : 'look', 'face-old', `The old brand’s typeface, ${f.drawn}, is in this file.`, f.loose.length ? `Named by hand: ${spots(f.loose)}.` : 'It is in the theme: change it once.');
  const marks = []; for (const p of o.pictures || []) { let r = null; const kind = extname(p.name).toLowerCase(), at = spots(p.where || []); try { r = kind === '.png' ? judgePicture(decodePNG(p.bytes), c, { target }) : kind === '.svg' ? { marks: identify(fromSVG(p.bytes.toString('utf8')), c.masters).filter((m) => m.score >= 0.8).slice(0, 1).map((m) => ({ status: m.old ? 'old' : 'on', id: m.id, score: m.score, how: 'drawing', box: null })) } : null; } catch { r = null; } for (const m of r?.marks || []) { const file = c.masters.find((x) => x.id === m.id)?.file || m.id; if (marks.some((x) => x.id === m.id && x.path === at)) continue; marks.push({ ...m, path: at }); if (m.status === 'old') add(c.over ? 'fail' : 'look', 'mark-old', `Here is a retired mark, ${file}: ${at}.`, c.ends ? (c.over ? `The old brand ended on ${dateSay(c.ends)}.` : `Allowed until ${dateSay(c.ends)}.`) : '', { mark: m.id }); } }
  return { findings, colours, faces: faces.map(({ loose, ...f }) => f), marks, names: [], left: {} };
}
