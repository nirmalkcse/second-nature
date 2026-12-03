/**
 * second-nature · src/core.mjs
 *
 * Where the package lives, how its scripts run, and the one error type the API and the CLI share.
 * Everything here is synchronous, dependency-free and safe to import: it reads nothing until asked.
 *
 * The package is found from this file's own location, never from an environment variable, so a
 * global install, a local install and a clone of the repository all resolve the same way.
 */
import { existsSync, readFileSync } from 'node:fs';
import { spawnSync, execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { join, resolve } from 'node:path';

/** Absolute path of the package root (the folder holding package.json). */
export const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
/** Absolute path of the skill folder: SKILL.md, references/, assets/, scripts/, templates/. */
export const SKILL = join(ROOT, 'skills', 'second-nature');
export const ASSETS = join(SKILL, 'assets');
export const SCRIPTS = join(SKILL, 'scripts');
export const REFERENCES = join(SKILL, 'references');
export const TEMPLATES = join(SKILL, 'templates');

/** Version of the JSON envelope the CLI prints with --json. Bump only on a breaking change to its shape. */
export const SCHEMA_VERSION = 1;

let pkg;
/** package.json, read once. */
export function packageJSON() {
  if (!pkg) {
    try { pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')); } catch { pkg = {}; }
  }
  return pkg;
}
export const version = () => packageJSON().version || '0.0.0';

/**
 * The error every API function and CLI command throws for a problem the caller can fix.
 * `code` is stable and machine-readable; `exit` is the CLI exit status it maps to
 * (2 usage, 3 environment); `hint` says what to do about it.
 */
export class SecondNatureError extends Error {
  constructor(message, { code = 'EUSAGE', exit = 2, hint = '' } = {}) {
    super(message);
    this.name = 'SecondNatureError';
    this.code = code;
    this.exit = exit;
    this.hint = hint;
  }
}
export const usageError = (message, hint = '') => new SecondNatureError(message, { code: 'EUSAGE', exit: 2, hint });
export const envError = (message, hint = '', code = 'EENV') => new SecondNatureError(message, { code, exit: 3, hint });

/** Path of an optional part of the package, or null when this copy does not have it. */
export function optional(...parts) {
  const p = join(SKILL, ...parts);
  return existsSync(p) ? p : null;
}

/** Path of a script, or throw an environment error naming what is missing. */
export function scriptPath(name) {
  const p = join(SCRIPTS, name);
  if (!existsSync(p)) {
    throw envError(`scripts/${name} is not part of this copy of Second Nature.`, 'Update the package, or run the command from a clone that has it.', 'ENOSCRIPT');
  }
  return p;
}

/**
 * Run a script with this Node binary and wait. Returns { status, stdout, stderr }.
 * Never throws for a non-zero exit: callers decide what a status means.
 */
export function runScriptSync(name, args = [], { cwd = process.cwd(), input, timeoutMs = 60_000 } = {}) {
  const r = spawnSync(process.execPath, [scriptPath(name), ...args], {
    cwd, input, encoding: 'utf8', timeout: timeoutMs, maxBuffer: 32 * 1024 * 1024, windowsHide: true,
  });
  if (r.error) throw envError(`Could not run scripts/${name}: ${r.error.message}`, '', 'ESPAWN');
  return { status: r.status ?? 1, stdout: r.stdout || '', stderr: r.stderr || '' };
}

/** The same, as a promise. */
export function runScript(name, args = [], { cwd = process.cwd(), timeoutMs = 120_000 } = {}) {
  const file = scriptPath(name);
  return new Promise((done, fail) => {
    execFile(process.execPath, [file, ...args], { cwd, timeout: timeoutMs, maxBuffer: 32 * 1024 * 1024, windowsHide: true, encoding: 'utf8' },
      (error, stdout, stderr) => {
        if (error && typeof error.code !== 'number') return fail(envError(`Could not run scripts/${name}: ${error.message}`, '', 'ESPAWN'));
        done({ status: error ? error.code : 0, stdout: stdout || '', stderr: stderr || '' });
      });
  });
}

/** Parse JSON a script printed, or throw an error that names the script. */
export function parseScriptJSON(name, text) {
  try { return JSON.parse(text); } catch {
    throw envError(`scripts/${name} did not print JSON.`, 'It may predate --json; update the package.', 'EBADJSON');
  }
}

/** Levenshtein distance, for "did you mean" suggestions. */
export function distance(a, b) {
  const m = a.length, n = b.length;
  const row = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= n; j++) {
      const t = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = t;
    }
  }
  return row[n];
}

/** The closest of `options` to `input`, if it is close enough to be a typo. */
export function closest(input, options) {
  const a = String(input).toLowerCase();
  let best = null, score = Infinity, edits = Infinity;
  for (const o of options) {
    const b = String(o).toLowerCase();
    const d = distance(a, b);
    // Ties go to the option closest in length, so "fittz" finds "fitts" before "fit".
    const s = d + Math.abs(a.length - b.length) / 100;
    if (s < score) { score = s; edits = d; best = o; }
  }
  return edits <= Math.max(2, Math.floor(a.length / 3)) ? best : null;
}
