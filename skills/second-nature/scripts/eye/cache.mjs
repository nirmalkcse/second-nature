/**
 * second-nature · eye/cache.mjs
 *
 * Keeps results by content, so that nothing is measured twice. The key is made from the design, every
 * local file it loads, the source of the tool that measured it, and the options. Change any of them and
 * the key changes; copy the design to another folder and it does not. run.mjs works through this.
 *
 *   keyFor(target, { tool, options })   → a key, or null for an http(s) address: what it serves can change unseen
 *   await remember(key, make)           → the kept value, or the value of make(), which is then kept
 *   recall(key)                         → { value } or null. Never makes anything
 *   filesOf(target)                     → { list: [{ path, name, hash }], above: [names], network }
 *   stats()                             → { folder, entries, bytes, hits, misses, damaged, unkept, note }
 *   clear()                             → how many results were removed
 *
 * Kept in the project, in .second-nature/cache/, one small JSON file for each result. The folder is made with
 * its own .gitignore, unless a .gitignore of yours takes .second-nature back in with a "!" line. At most
 * 32 MB is kept: past that, whatever was used longest ago goes first.
 *
 * What a key cannot see: a file whose name a script puts together, unless the script names its folder ('img/'
 * is enough, and then every file in that folder counts); and a page that draws the time of day. A page that
 * loads something from the network gets a key that lasts for one day.
 *
 * Every call takes { dir } for a project other than the current folder. Importing runs nothing.
 */
import { createHash, randomBytes } from 'node:crypto';
import { closeSync, existsSync, mkdirSync, openSync, readFileSync, readSync, readdirSync, renameSync, rmSync, statSync, utimesSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const isAddress = (t) => /^https?:\/\//i.test(t);
export const FOLDER = '.second-nature/cache';
/** Bytes: one result, all of them together, and what is left after clearing. */
export const LIMIT = Object.freeze({ entry: 2 << 20, total: 32 << 20, after: 24 << 20 });
const FORMAT = 1, ENTRY = /^[0-9a-f]{40}\.json$/;

const fail = (message, code) => Object.assign(new Error(message), { code });
const stat = (path) => { try { return statSync(path); } catch { return null; } };

/* ── What a design is made of ───────────────────────────────────────────── */

const MARKUP = new Set(['.html', '.htm', '.xhtml', '.svg']), SCRIPT = new Set(['.js', '.mjs', '.cjs']);
const READ = new Set([...MARKUP, ...SCRIPT, '.css', '.json', '.webmanifest', '.gltf']); // these can name other files
const NETWORK = /(?:\b(?:src|srcset|poster)\s*=\s*["']?|url\(\s*["']?|@import\s+["']|\bfrom\s*["']|\bimport\s*\(?\s*["']|\bfetch\(\s*["'`])\s*(?:https?:)?\/\/|<link\b(?=[^>]*\brel\s*=\s*["']?[^"'>]*(?:stylesheet|preload|icon))[^>]*\bhref\s*=\s*["']?\s*(?:https?:)?\/\//i;

/** Every name in a text that could be a local file. Too many is safe: a name that is no file is dropped later. */
function names(text, ext) {
  const out = new Set();
  // A link is followed by a person, not loaded by the page.
  if (MARKUP.has(ext)) text = text.replace(/<(?:a|area)\b[^>]*>/gi, (tag) => tag.replace(/\bhref\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, ''));
  const add = (raw) => {
    let name = raw.trim().replace(/&amp;/g, '&').replace(/\\\//g, '/');
    if (!name || /^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(name)) return;
    const made = name.indexOf('${'); if (made >= 0) name = name.slice(0, name.lastIndexOf('/', made) + 1);
    name = name.replace(/[?#].*$/s, '');
    if (/\.[a-z0-9]{1,11}$/i.test(name) || /[^./]\/$/.test(name)) out.add(name);
  };
  // Each quote is tried as an opening one, so an apostrophe in the prose cannot hide the name after it.
  for (const m of text.matchAll(/["'`](?=([^"'`\n\r<>]{1,400})["'`])/g)) add(m[1]);
  for (const m of text.matchAll(/\b(?:src|href|poster|data)\s*=\s*([^\s"'`>]+)/gi)) add(m[1]);
  for (const m of text.matchAll(/url\(\s*([^"'\s)][^)]*)\)/gi)) add(m[1]);
  for (const m of text.matchAll(/\b(?:image)?srcset\s*=\s*(?:"([^"]+)"|'([^']+)')/gi)) for (const part of (m[1] || m[2]).split(/,\s+|\s+/)) add(part);
  return out;
}

const plain = (name) => { try { return decodeURIComponent(name); } catch { return name; } };
const seen = new Map(); // path → { size, time, hash, names, base, network }: a font shared by forty designs is read once

function look(path, s) {
  const known = seen.get(path); if (known && known.size === s.size && known.time === s.mtimeMs) return known;
  const ext = extname(path).toLowerCase(), hash = createHash('sha256'), row = { size: s.size, time: s.mtimeMs, names: [], base: null, network: false };
  if (READ.has(ext)) {
    const body = readFileSync(path), text = body.toString('utf8'); hash.update(body);
    row.names = [...names(text, ext)]; row.network = NETWORK.test(text);
    row.base = MARKUP.has(ext) ? text.match(/<base\b[^>]*\bhref\s*=\s*["']?([^"'\s>]+)/i)?.[1] ?? null : null;
  } else { // a film can be larger than memory: read it in pieces
    const fd = openSync(path, 'r'), piece = Buffer.allocUnsafe(1 << 20);
    try { for (let n; (n = readSync(fd, piece, 0, piece.length, null)) > 0;) hash.update(piece.subarray(0, n)); } finally { closeSync(fd); }
  }
  row.hash = hash.digest('hex');
  if (Date.now() - s.mtimeMs > 2000) seen.set(path, row); // saved a moment ago: a second save could carry the same time
  return row;
}

/**
 * The design and every local file it loads, each once, however deep they are nested.
 * `above` names files outside the design's own folder; `network` is true when anything comes from elsewhere.
 */
export function filesOf(target) {
  const start = resolve(target), home = dirname(start), first = stat(start);
  if (!first?.isFile()) throw fail(`No such file: ${target}`, 'ENOTARGET');
  const found = new Map(), queue = [start]; let network = false;
  const name = (path) => (path === start ? '' : relative(home, path).split(sep).join('/'));
  while (queue.length) {
    const path = queue.pop(); if (found.has(path)) continue;
    const s = stat(path); if (!s) continue;
    if (s.isDirectory()) { // named by a script that adds the rest: names, sizes and times of what is in it
      const list = readdirSync(path).sort().map((n) => [n, stat(join(path, n))]).filter(([, x]) => x?.isFile()).map(([n, x]) => [n, x.size, x.mtimeMs]);
      found.set(path, { path, name: `${name(path)}/`, folder: true, hash: createHash('sha256').update(JSON.stringify(list)).digest('hex') }); continue;
    }
    if (!s.isFile()) continue;
    const row = look(path, s), here = dirname(path); found.set(path, { path, name: name(path), hash: row.hash }); network ||= row.network;
    // A stylesheet names files from where it is; a script from where it is (import) or from the page (fetch, new Image).
    const from = [...new Set([here, ...(SCRIPT.has(extname(path).toLowerCase()) || extname(path) === '.json' ? [home] : []), ...(row.base && !isAddress(row.base) ? [resolve(here, `./${plain(row.base).replace(/^\/+/, '')}`)] : [])])];
    for (const raw of row.names) for (const at of raw.startsWith('/') ? [home] : from) {
      for (const n of new Set([raw, plain(raw)])) {
        const next = resolve(at, `./${n.replace(/^\/+/, '')}`); if (found.has(next)) continue;
        const kind = stat(next); if (!kind) continue;
        if (kind.isDirectory() ? n.endsWith('/') && next !== home && next.startsWith(home + sep) : true) queue.push(next);
      }
    }
  }
  const list = [...found.values()].sort((a, b) => (a.name < b.name ? -1 : 1));
  return { list, above: list.filter((f) => f.name.startsWith('../') || /^[a-z]:/i.test(f.name)).map((f) => f.name), network };
}

/* ── Keys ───────────────────────────────────────────────────────────────── */

const steady = (v) => (Array.isArray(v) ? v.map((x) => steady(x) ?? null) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().filter((k) => v[k] !== undefined).map((k) => [k, steady(v[k])])) : v);
const isScript = (t) => t instanceof URL || /^file:/i.test(t) || /^[^\n]*\.[cm]?js$/i.test(t);

/** A tool as text for the key: a script (path or file: URL) counts with everything it imports; anything else counts as written. */
function source(tool) {
  return [tool].flat().filter((t) => t !== undefined && t !== null).map((t) => {
    if (!isScript(t)) return String(t);
    const path = t instanceof URL || /^file:/i.test(t) ? fileURLToPath(t) : t;
    if (!stat(path)?.isFile()) throw fail(`No such tool: ${path}`, 'ENOTOOL');
    return filesOf(path).list.map((f) => [f.name, f.hash]);
  });
}

/**
 * The key for one design, one tool and one set of options. Null for an http(s) address, which is therefore
 * never kept. With `remote: true` an address does get a key, made from the address alone.
 */
export function keyFor(target, { tool, options = {}, remote = false } = {}) {
  if (isAddress(target) && !remote) return null;
  const parts = { format: FORMAT, tool: source(tool), options: steady(options) };
  if (isAddress(target)) parts.address = String(target); else {
    const { list, network } = filesOf(target);
    parts.kind = extname(target).toLowerCase(); parts.files = list.map((f) => [f.name, f.hash]);
    if (network) parts.day = new Date().toISOString().slice(0, 10);
  }
  return createHash('sha256').update(JSON.stringify(parts)).digest('hex').slice(0, 40);
}

/* ── The folder ─────────────────────────────────────────────────────────── */

const count = { hits: 0, misses: 0, damaged: 0, writes: 0, unkept: null, note: null };
const at = (dir, ...rest) => join(resolve(dir), FOLDER, ...rest);

/** The .gitignore, from here up to the top of the repository, that asks for this folder to be kept in git; or null. */
function takenBack(dir) {
  const asks = (f, line) => { try { return line.test(readFileSync(f, 'utf8')); } catch { return false; } };
  const own = join(resolve(dir), '.second-nature', '.gitignore'); if (asks(own, /^\s*!.*\bcache\b/m)) return own;
  for (let d = resolve(dir); ; d = dirname(d)) {
    if (asks(join(d, '.gitignore'), /^\s*!.*\.second-nature/m)) return join(d, '.gitignore');
    if (existsSync(join(d, '.git')) || dirname(d) === d) return null;
  }
}

/** Make the folder if it is not there. Returns a line to tell the person the first time, otherwise null. */
export function prepare({ dir = '.' } = {}) {
  if (!mkdirSync(at(dir), { recursive: true })) return null; // there already: whatever was decided about git stands
  const owner = takenBack(dir);
  if (owner) return (count.note = `Results are kept in ${FOLDER}/. ${relative(resolve(dir), owner).split(sep).join('/')} asks git to keep that folder, so it is not ignored.`);
  try { writeFileSync(at(dir, '.gitignore'), '*\n', { flag: 'wx' }); } catch (e) { if (e.code !== 'EEXIST') throw e; }
  return (count.note = `Results are kept in ${FOLDER}/, which git ignores: it has a .gitignore of its own, and no other file was changed.`);
}

const entries = (dir) => { try { return readdirSync(at(dir)).filter((f) => ENTRY.test(f)).map((f) => ({ path: at(dir, f), s: stat(at(dir, f)) })).filter((e) => e.s); } catch { return []; } };
const remove = (path) => { try { rmSync(path, { force: true }); return true; } catch { return false; } };

/** Over the limit, remove what was used longest ago. Also any half-written file an hour old. */
export function sweep({ dir = '.', total = LIMIT.total, after = Math.min(LIMIT.after, total) } = {}) {
  try { for (const f of readdirSync(at(dir))) if (f.endsWith('.tmp') && Date.now() - (stat(at(dir, f))?.mtimeMs ?? Infinity) > 3_600_000) remove(at(dir, f)); } catch { /* no folder yet */ }
  const all = entries(dir).sort((a, b) => a.s.mtimeMs - b.s.mtimeMs); let size = all.reduce((n, e) => n + e.s.size, 0), gone = 0;
  if (size > total) for (const e of all) { if (size <= after) break; if (remove(e.path)) { size -= e.s.size; gone++; } }
  return gone;
}

/** What is kept under a key, as { value }, or null. A damaged entry counts as nothing kept. */
export function recall(key, { dir = '.' } = {}) {
  if (!key) return null;
  const path = at(dir, `${key}.json`); let text; try { text = readFileSync(path, 'utf8'); } catch { return null; }
  try { const e = JSON.parse(text); if (e.format === FORMAT && e.key === key && 'value' in e) { try { const now = new Date(); utimesSync(path, now, now); } catch { /* read-only: it only loses its place in the queue */ } return { value: e.value }; } } catch { /* cut short */ }
  count.damaged++; return null;
}

/** Written beside its place and then moved there, so a reader never meets half a file and the last of two writers wins. */
function keep(key, text, dir) {
  try {
    prepare({ dir }); const part = at(dir, `${key}.${process.pid}.${randomBytes(4).toString('hex')}.tmp`);
    try { writeFileSync(part, text); renameSync(part, at(dir, `${key}.json`)); } catch (e) { remove(part); if (!existsSync(at(dir, `${key}.json`))) throw e; } // another writer has the file open: the same content is there
    if (count.writes++ % 20 === 0) sweep({ dir });
    return true;
  } catch (e) { count.unkept = e.code || e.message; return false; } // a full or read-only disk costs time later, never this result
}

const making = new Map();

/**
 * The value under `key`, or what make() returns, which is then kept. Two calls at once for the same key share one
 * make(). With `fresh` the kept value is not used. `still(value)` is asked after make(): false means that the design
 * changed meanwhile or the value is in doubt, so it is returned but not kept. An error from make() is passed on and nothing is kept.
 */
export async function remember(key, make, { dir = '.', fresh = false, still = () => true } = {}) {
  if (!key) return make();
  const id = `${resolve(dir)}|${key}`; if (making.has(id)) { count.hits++; return making.get(id); }
  const kept = fresh ? null : recall(key, { dir }); if (kept) { count.hits++; return kept.value; }
  count.misses++;
  const work = (async () => {
    const value = await make(), text = JSON.stringify({ format: FORMAT, key, at: new Date().toISOString().slice(0, 19), value });
    if (value === undefined) return value;
    if (Buffer.byteLength(text) > LIMIT.entry) count.unkept = `over ${LIMIT.entry >> 20} MB`; else if (still(value)) keep(key, text, dir);
    return JSON.parse(text).value; // the same value a later run will read
  })();
  making.set(id, work);
  try { return await work; } finally { making.delete(id); }
}

/** What is kept, and what this process found and did not find. `unkept` says why a result could not be kept; `note` is the line from prepare(). Both are null when there is nothing to say. */
export function stats({ dir = '.' } = {}) {
  const all = entries(dir), { hits, misses, damaged, unkept, note } = count;
  return { folder: at(dir), entries: all.length, bytes: all.reduce((n, e) => n + e.s.size, 0), hits, misses, damaged, unkept, note };
}

/** Remove every kept result. The folder, its .gitignore and unfinished runs stay. */
export function clear({ dir = '.' } = {}) { return entries(dir).filter((e) => remove(e.path)).length; }
