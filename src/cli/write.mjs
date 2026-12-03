/**
 * second-nature · src/cli/write.mjs
 *
 * The one way the CLI writes files. A plan is a list of { path, content } or { path, from }.
 * Without --yes (or with --dry-run) nothing is written and the plan is described. With --yes an
 * existing file is refused unless --force is given, and the check happens for every file before
 * any file is written, so a refused plan leaves the folder exactly as it was.
 */
import { existsSync, mkdirSync, writeFileSync, copyFileSync, statSync, readFileSync } from 'node:fs';
import { dirname, relative, resolve, isAbsolute } from 'node:path';
import { usageError } from '../core.mjs';

const bytesOf = (item) => (item.content !== undefined ? Buffer.byteLength(item.content) : statSync(item.from).size);
/** A path relative to the working folder when it is inside it, else absolute. */
const shown = (cwd, p) => { const r = relative(cwd, p); return r && !r.startsWith('..') && !isAbsolute(r) ? r : p; };
const kb = (n) => (n < 1024 ? `${n} B` : `${(n / 1024).toFixed(1)} kB`);

/** Apply or describe a write plan. Returns { dryRun, files, text }. */
export function applyPlan(items, ctx, { title = 'Files' } = {}) {
  const { opts, p, cwd } = ctx;
  const dryRun = !opts.yes || Boolean(opts['dry-run']);
  const files = items.map((item) => {
    const path = resolve(item.path);
    const exists = existsSync(path);
    if (exists && statSync(path).isDirectory()) throw usageError(`${path} is a folder; give a file name.`);
    const same = exists && item.content !== undefined && readFileSync(path, 'utf8') === item.content;
    return { path, bytes: bytesOf(item), action: !exists ? 'create' : same ? 'unchanged' : 'overwrite', item };
  });
  const blocked = files.filter((f) => f.action === 'overwrite' && !opts.force);
  if (!dryRun && blocked.length) {
    throw usageError(`Refusing to overwrite ${blocked.length === 1 ? shown(cwd, blocked[0].path) : `${blocked.length} files`}.`, 'Add --force to replace them, or choose another --out or --dir.');
  }
  if (!dryRun) {
    for (const f of files) {
      if (f.action === 'unchanged') continue;
      mkdirSync(dirname(f.path), { recursive: true });
      if (f.item.content !== undefined) writeFileSync(f.path, f.item.content);
      else copyFileSync(f.item.from, f.path);
    }
  }
  const rows = files.map((f) => {
    const label = { create: dryRun ? 'would create' : 'created', overwrite: dryRun ? (opts.force ? 'would replace' : 'exists (needs --force)') : 'replaced', unchanged: 'unchanged' }[f.action];
    return `  ${p.dim(label.padEnd(22))} ${shown(cwd, f.path)}  ${p.dim(kb(f.bytes))}`;
  });
  const head = dryRun ? `${p.bold('Dry run.')} ${title}: nothing written. Add --yes to write.` : `${p.bold(title)}: ${files.filter((f) => f.action !== 'unchanged').length} written.`;
  return {
    dryRun,
    files: files.map(({ path, bytes, action }) => ({ path, bytes, action })),
    text: [head, ...rows].join('\n'),
  };
}
