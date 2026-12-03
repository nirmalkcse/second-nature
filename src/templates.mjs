/**
 * second-nature · src/templates.mjs
 *
 * The templates under skills/second-nature/templates/ (print, digital, documents), found at run
 * time, and filled from plain values without a browser.
 *
 *   templates()                                   → [{ id, path, title, kind }]
 *   templateFields('print/business-card')          → { settings, text, css }   current values
 *   fillTemplate('business-card', { name: 'Ada' }) → the filled HTML, as a string
 *
 * A template's editable block sits between the "EDIT HERE" comment and the next rule of ═ in an
 * HTML comment. Inside it: object literals such as `const SETTINGS = { … }` and `const TEXT = { … }`
 * with one key per line, and a :root rule of custom properties. A value can be set for any key of
 * those objects (TEXT first, then SETTINGS) or any custom property in that :root (named without the
 * leading dashes). An array value (an address) is given as lines separated by "|".
 * Templates without an editable block can use {{key}} placeholders instead.
 */
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, sep, extname, basename } from 'node:path';
import { TEMPLATES, usageError, envError, closest } from './core.mjs';

const KINDS = new Set(['.html', '.htm', '.md', '.svg']);

function walk(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).sort().flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : KINDS.has(extname(name).toLowerCase()) && !/^(index.html?|readme.md)$/i.test(name) ? [p] : [];
  });
}

/** Every template in this copy: id is the path under templates/ without its extension. */
export function templates() {
  return walk(TEMPLATES).map((path) => {
    const rel = relative(TEMPLATES, path).split(sep).join('/');
    const text = readFileSync(path, 'utf8');
    const title = (text.match(/<title>([^<]*)<\/title>/i)?.[1] || text.match(/^#\s+(.+)$/m)?.[1] || basename(rel)).trim();
    return { id: rel.replace(/\.[^.]+$/, ''), file: rel, path, kind: rel.split('/')[0], title, editable: /EDIT HERE/.test(text) };
  });
}

/** Find one template by id ("print/business-card") or by its bare name when that is unique. */
export function findTemplate(name) {
  const all = templates();
  if (!all.length) throw envError('This copy of Second Nature has no templates.', 'Update the package.', 'ENOTEMPLATES');
  const q = String(name || '').replace(/\\/g, '/').replace(/\.(html?|md|svg)$/i, '');
  const hit = all.find((t) => t.id === q) || all.filter((t) => t.id.split('/').pop() === q);
  if (hit && !Array.isArray(hit)) return hit;
  if (Array.isArray(hit) && hit.length === 1) return hit[0];
  if (Array.isArray(hit) && hit.length > 1) throw usageError(`"${name}" names ${hit.length} templates.`, `Use one of: ${hit.map((t) => t.id).join(', ')}`);
  const near = closest(q, all.flatMap((t) => [t.id, t.id.split('/').pop()]));
  throw usageError(`No template "${name}".`, near ? `Did you mean "${near}"? List them with: sn new --list` : 'List them with: sn new --list');
}

/* ── the editable block ─────────────────────────────────────────────────── */

function editBlock(text) {
  const at = text.indexOf('EDIT HERE');
  if (at < 0) return null;
  const startLine = text.lastIndexOf('<!--', at);
  const afterOpen = text.indexOf('-->', at) + 3;
  const endRe = /<!--\s*═{6,}\s*-->/g;
  endRe.lastIndex = afterOpen;
  const end = endRe.exec(text);
  return { start: startLine, bodyStart: afterOpen, end: end ? end.index : text.length };
}

const LITERAL = String.raw`('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|\[[^\]\n]*\]|-?\d+(?:\.\d+)?|true|false|null)`;

function readLiteral(src) {
  const s = src.trim();
  if (s.startsWith("'")) return s.slice(1, -1).replace(/\\'/g, "'").replace(/\\\\/g, '\\');
  if (s.startsWith('[')) return [...s.matchAll(/'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)"/g)].map((m) => (m[1] ?? m[2]).replace(/\\'/g, "'"));
  try { return JSON.parse(s); } catch { return s; }
}

/** The objects (SETTINGS, TEXT, …) and the :root custom properties of a template's editable block. */
export function parseEditable(text) {
  const block = editBlock(text);
  if (!block) return null;
  const body = text.slice(block.bodyStart, block.end);
  const objects = {};
  for (const m of body.matchAll(/const\s+([A-Z_]+)\s*=\s*\{([\s\S]*?)\n\};/g)) {
    const fields = {};
    for (const line of m[2].split('\n')) {
      const f = line.match(new RegExp(String.raw`^\s*([A-Za-z_$][\w$]*)\s*:\s*${LITERAL}\s*,?\s*(?://\s*(.*))?$`));
      if (!f) continue;
      const options = [...(f[3] || '').matchAll(/'([^']+)'/g)].map((o) => o[1]);
      fields[f[1]] = { value: readLiteral(f[2]), ...(f[3] && { note: f[3].trim() }), ...(options.length && { options }) };
    }
    // Options can also sit in the comment lines that follow a field.
    const lines = m[2].split('\n');
    let last = null;
    for (const line of lines) {
      const key = line.match(/^\s*([A-Za-z_$][\w$]*)\s*:/)?.[1];
      if (key && fields[key]) { last = key; continue; }
      const extra = line.match(/^\s*\/\/\s*'([^']+)'/);
      if (extra && last && fields[last]) fields[last].options = [...new Set([...(fields[last].options || []), extra[1]])];
    }
    objects[m[1]] = fields;
  }
  const css = {};
  const root = body.match(/:root\s*\{([\s\S]*?)\}/);
  if (root) {
    for (const d of root[1].matchAll(/--([\w-]+)\s*:\s*([^;]+);/g)) css[d[1]] = d[2].trim();
  }
  return { objects, css, block };
}

/** The fields a template accepts, with their current values. */
export function templateFields(name) {
  const t = findTemplate(name);
  const text = readFileSync(t.path, 'utf8');
  const parsed = parseEditable(text);
  if (parsed) {
    const fields = {};
    for (const [obj, entries] of Object.entries(parsed.objects)) {
      for (const [key, f] of Object.entries(entries)) fields[key] ??= { in: obj, ...f };
    }
    for (const [key, value] of Object.entries(parsed.css)) fields[key] ??= { in: 'css', value };
    return { template: t.id, fields };
  }
  const fields = {};
  for (const m of text.matchAll(/\{\{\s*([\w-]+)\s*\}\}/g)) fields[m[1]] = { in: 'placeholder', value: '' };
  return { template: t.id, fields };
}

const jsString = (v) => `'${String(v).replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n')}'`;
const cssSafe = (v) => {
  const s = String(v);
  if (/[;{}<>]/.test(s)) throw usageError(`A CSS value may not contain ; { } < or > (got "${s}").`);
  return s;
};

/**
 * Fill a template. `values` maps a field name to a string (or an array for list fields; a string
 * with "|" also becomes a list where the field is a list). Unknown names are an error, so a typo
 * never passes silently. Returns { template, html, applied }.
 */
export function fillTemplate(name, values = {}) {
  const t = findTemplate(name);
  let text = readFileSync(t.path, 'utf8');
  const { fields } = templateFields(t.id);
  const unknown = Object.keys(values).filter((k) => !fields[k]);
  if (unknown.length) {
    const near = closest(unknown[0], Object.keys(fields));
    throw usageError(`Template ${t.id} has no field "${unknown[0]}".`, `${near ? `Did you mean "${near}"? ` : ''}Fields: ${Object.keys(fields).join(', ')}`);
  }
  const applied = [];
  const parsed = parseEditable(text);
  if (parsed) {
    const { block } = parsed;
    let body = text.slice(block.bodyStart, block.end);
    for (const [key, raw] of Object.entries(values)) {
      const f = fields[key];
      if (f.in === 'css') {
        body = body.replace(new RegExp(String.raw`(--${key.replace(/[-]/g, '\\-')}\s*:\s*)([^;]+)(;)`), (_, a, __, c) => `${a}${cssSafe(raw)}${c}`);
      } else {
        const isList = Array.isArray(f.value);
        let value = isList ? (Array.isArray(raw) ? raw : String(raw).split('|').map((s) => s.trim())) : Array.isArray(raw) ? raw.join(' ') : raw;
        if (!isList && Array.isArray(raw)) throw usageError(`${key} takes one value in ${t.id}, not a list.`);
        if (f.options && !f.options.includes(String(value))) {
          // A format id from formats.json names its option as one of its parts: business-card-us, us-letter.
          const part = f.options.find((o) => new RegExp(String.raw`(^|-)${o.replace(/[^\w]/g, '')}($|-)`, 'i').test(String(value)));
          if (!part) throw usageError(`${key} must be one of ${f.options.map((o) => `"${o}"`).join(', ')} in ${t.id} (got "${value}").`, `See the field notes with: sn new ${t.id} --fields`);
          value = part;
        }
        const literal = isList ? `[${value.map(jsString).join(', ')}]` : typeof f.value === 'number' && Number.isFinite(Number(value)) ? String(Number(value)) : jsString(value);
        const re = new RegExp(String.raw`^([ \t]*${key}[ \t]*:[ \t]*)${LITERAL}([ \t]*,?)([^\n]*)$`, 'm');
        // A comment that lists the options stays; one that described the sample value goes.
        body = body.replace(re, (_, a, __, c, note) => `${a}${literal}${c.trim()}${f.options ? note.replace(/^(\s*)/, (s) => s || ' ') : ''}`);
        if (f.in === 'SETTINGS') text = text.replace(new RegExp(String.raw`(<html\b[^>]*\bdata-${key}=")[^"]*(")`), `$1${String(value)}$2`);
      }
      applied.push(key);
    }
    const again = editBlock(text);
    text = text.slice(0, again.bodyStart) + body + text.slice(again.end);
  } else {
    const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    for (const [key, raw] of Object.entries(values)) {
      text = text.replace(new RegExp(String.raw`\{\{\s*${key}\s*\}\}`, 'g'), esc(Array.isArray(raw) ? raw.join(', ') : raw));
      applied.push(key);
    }
  }
  return { template: t.id, file: t.file, html: text, applied };
}
