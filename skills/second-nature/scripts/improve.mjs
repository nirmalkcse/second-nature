#!/usr/bin/env node
/**
 * improve.mjs — find what makes an existing interface feel unfinished, and fix what is safe to fix.
 *
 *   node improve.mjs <dir-or-file> [more…]           report, grouped by severity, with a score
 *   node improve.mjs src --diff                       the safe fixes as a unified diff (git apply / patch -p1)
 *   node improve.mjs src --write --yes                apply them in place, keeping <file>.bak (--no-backup to skip)
 *   node improve.mjs src --json                       stable machine-readable output (schemaVersion 1)
 *   node improve.mjs --rules                          every rule: id, severity, auto-fix or not, the file that explains it
 *   node improve.mjs src --only contrast,focus-removed   --skip scatter,audit   --all   --no-audit
 *
 * Exit status: 0 nothing found, 1 findings, 2 usage error.
 *
 * Reads CSS, SCSS, Less, HTML, Vue, Svelte, Angular (templates and component styles), JS/TS with
 * JSX (className strings, style objects, styled-components and emotion templates) and Tailwind class
 * lists, into one intermediate form (scripts/improve/ir.mjs), so every rule runs on every stack.
 * SwiftUI (.swift), Jetpack Compose (.kt), Flutter (.dart) and React Native (files importing
 * 'react-native') are read report-only (improve/native.mjs): findings with the exact replacement
 * code, never an edit, so --diff and --write leave them untouched.
 * An edit is made only when it is an in-place substitution or insertion that cannot change behaviour
 * beyond the fix (a colour along its own hue, a :focus-visible rule, a reduced-motion block, a class
 * swap); the file is re-read after editing and the edit is withheld if anything else moved. Anything
 * else is a suggestion. Anything not understood is reported and left untouched.
 *
 * It also runs scripts/audit.mjs over the same files and merges the tells only the audit detects
 * (the generic-design tells among them), so one report covers both.
 *
 * Library API (pure, also runs in a browser): import { improve } from './improve/engine.mjs'.
 *
 * Adding a reader (another language or framework): write
 *   { id, extensions: ['.swift'], read(source, file) → Doc }
 * using createDoc() from improve/ir.mjs, push blocks of { selector, decls: [{ prop, value, line,
 * start, end, editable: false, syntax: 'css', … }] } with CSS property names and values, and call
 * registerReader() from improve/readers.mjs. Every rule then runs on it, report-only.
 */
import { RULES, SEVERITY } from './improve/rules.mjs';
import { READERS, readerFor, read, registerReader } from './improve/readers.mjs';
import { improve, improveSource, buildContext, selectRules, score, SCHEMA_VERSION } from './improve/engine.mjs';
import { unifiedDiff, applyPatch } from './improve/diff.mjs';

export { RULES, SEVERITY, READERS, readerFor, read, registerReader, improve, improveSource, buildContext, selectRules, score, unifiedDiff, applyPatch, SCHEMA_VERSION };

/** audit.mjs rules that improve.mjs implements itself (with fixes), so the audit's copy is dropped. */
const OVERLAP = new Set(['zoom-disabled', 'focus-removed', 'no-reduced-motion', 'transition-all', 'layout-animation', 'clickable-div']);
const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'build', 'out', '.next', '.nuxt', '.svelte-kit', '.output', 'coverage', 'vendor', '.turbo', '.cache', 'target', 'Pods', '.venv', '.gradle', '.dart_tool', 'DerivedData', '.build']);
const USAGE = `Usage: node improve.mjs <dir-or-file> [more…] [--diff | --write --yes [--no-backup] | --json] [--only ids] [--skip ids] [--all] [--no-audit]
       node improve.mjs --rules`;

async function main(argv) {
  const { readFileSync, writeFileSync, copyFileSync, readdirSync, statSync, existsSync } = await import('node:fs');
  const { join, relative, resolve, dirname } = await import('node:path');
  const { execFileSync } = await import('node:child_process');
  const { fileURLToPath } = await import('node:url');

  const fail = (msg) => {
    process.stderr.write(`${msg}\n${USAGE}\n`);
    return 2;
  };

  const flags = new Set();
  const lists = { only: [], skip: [] };
  const targets = [];
  const KNOWN = new Set(['--diff', '--write', '--yes', '--no-backup', '--json', '--all', '--rules', '--no-audit', '--help', '-h']);
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const m = a.match(/^--(only|skip)(?:=(.*))?$/);
    if (m) {
      const value = m[2] ?? argv[++i];
      if (!value || value.startsWith('--')) return fail(`--${m[1]} needs a comma-separated list of rule ids.`);
      lists[m[1]].push(...value.split(',').map((s) => s.trim()).filter(Boolean));
    } else if (a.startsWith('-')) {
      if (!KNOWN.has(a)) return fail(`Unknown option ${a}.`);
      flags.add(a);
    } else targets.push(a);
  }
  if (flags.has('--help') || flags.has('-h')) {
    console.log(USAGE);
    return 0;
  }

  let rules;
  try {
    rules = selectRules(lists);
  } catch (error) {
    return fail(error.message);
  }

  if (flags.has('--rules')) {
    if (flags.has('--json')) {
      console.log(JSON.stringify({ schemaVersion: SCHEMA_VERSION, rules: RULES.map((r) => ({ id: r.id, severity: r.severity, title: r.title, why: r.why, autoFix: r.fixes, ref: r.ref })) }, null, 2));
      return 0;
    }
    console.log('\nsecond-nature improve · rules\n');
    for (const r of RULES) console.log(`  ${r.id.padEnd(20)} ${SEVERITY[r.severity].label.padEnd(13)} ${({ auto: 'auto-fix', some: 'auto-fix when safe', none: 'suggests' })[r.fixes].padEnd(19)} ${r.title}\n  ${''.padEnd(20)} ${r.ref.file} § ${r.ref.section}`);
    console.log('\n  audit/<id>           also merged: every other tell scripts/audit.mjs detects (skip with --skip audit)\n');
    return 0;
  }

  if (!targets.length) return fail('Give at least one file or folder.');
  if (flags.has('--write') && !flags.has('--yes')) return fail('--write changes files in place: add --yes to confirm (a .bak copy is kept unless --no-backup).');
  if (flags.has('--write') && (flags.has('--diff') || flags.has('--json'))) {
    if (flags.has('--diff')) return fail('Use --diff to preview or --write to apply, not both.');
  }

  const cwd = process.cwd();
  const files = [];
  for (const t of targets) {
    const full = resolve(cwd, t);
    if (!existsSync(full)) return fail(`Cannot read ${t}.`);
    const walk = (path) => {
      const st = statSync(path);
      if (st.isDirectory()) {
        for (const name of readdirSync(path).sort()) {
          if (SKIP_DIRS.has(name) || name.startsWith('.')) continue;
          walk(join(path, name));
        }
        return;
      }
      if (!readerFor(path)) return;
      if (/\.min\.|\.d\.ts$|\.test\.|\.spec\.|\.stories\.|\.bak$/.test(path) || st.size > 1_500_000) return;
      files.push(path);
    };
    walk(full);
  }

  const rel = (p) => relative(cwd, p).replace(/\\/g, '/') || p;
  const sources = files.map((f) => ({ path: f, name: rel(f), source: readFileSync(f, 'utf8') }));
  const docs = [];
  for (const s of sources) {
    try {
      docs.push(read(s.source, s.name));
    } catch {
      /* a reader that throws is a bug; the file is reported below as not read */
    }
  }
  const context = buildContext(docs);

  const results = [];
  const notes = [];
  for (const s of sources) {
    try {
      const r = improveSource(s.source, { file: s.name, context, rules });
      results.push({ ...r, path: s.path, source: s.source });
      notes.push(...r.notes);
    } catch (error) {
      notes.push({ file: s.name, line: 0, message: `Not read: ${error.message}` });
    }
  }

  // Merge the audit's own tells.
  let auditFindings = [];
  const wantAudit = !flags.has('--no-audit') && !lists.skip.includes('audit') && (!lists.only.length || lists.only.some((id) => id.startsWith('audit')));
  if (wantAudit && files.length) {
    const auditPath = join(dirname(fileURLToPath(import.meta.url)), 'audit.mjs');
    try {
      const out = execFileSync(process.execPath, [auditPath, ...files, '--json', '--all'], { cwd, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 });
      const parsed = JSON.parse(out);
      auditFindings = parsed.findings
        .filter((f) => !OVERLAP.has(f.rule))
        .map((f) => ({
          rule: `audit/${f.rule}`,
          severity: f.severity === 'generic' ? 'polish' : f.severity,
          generic: f.severity === 'generic',
          file: f.file,
          line: f.line,
          excerpt: f.excerpt,
          message: f.title,
          edits: null,
          fix: null,
          suggestion: f.fix,
          why: f.why,
          ref: f.severity === 'generic' ? { file: 'references/originality.md', section: '10. The generic tells' } : { file: 'references/review.md', section: '1. Start with what a machine can find' },
          source: 'audit',
        }))
        .filter((f) => !lists.skip.includes(f.rule) && (!lists.only.length || lists.only.includes('audit') || lists.only.includes(f.rule)));
    } catch (error) {
      notes.push({ file: '(audit)', line: 0, message: `scripts/audit.mjs could not run: ${String(error.message).split('\n')[0]}` });
    }
  }

  const findings = [...results.flatMap((r) => r.findings), ...auditFindings];
  const ruleInfo = new Map(RULES.map((r) => [r.id, r]));
  const sev = (f) => SEVERITY[f.severity].order;
  const order = (f) => (ruleInfo.has(f.rule) ? RULES.indexOf(ruleInfo.get(f.rule)) : RULES.length);
  findings.sort((a, b) => sev(a) - sev(b) || order(a) - order(b) || a.rule.localeCompare(b.rule) || a.file.localeCompare(b.file) || a.line - b.line);

  // Write.
  const written = [];
  if (flags.has('--write')) {
    for (const r of results) {
      if (!r.changed) continue;
      if (!flags.has('--no-backup')) copyFileSync(r.path, `${r.path}.bak`);
      writeFileSync(r.path, r.output);
      written.push(r.file);
    }
  }

  const autoFixable = findings.filter((f) => f.edits).length;
  const after = flags.has('--write') ? [...results.flatMap((r) => r.remaining), ...auditFindings] : findings;
  const sc = score(findings);
  const counts = { trust: 0, cheap: 0, polish: 0 };
  for (const f of findings) counts[f.severity]++;

  if (flags.has('--json')) {
    const out = {
      schemaVersion: SCHEMA_VERSION,
      tool: 'second-nature/improve',
      mode: flags.has('--write') ? 'write' : flags.has('--diff') ? 'diff' : 'report',
      score: sc,
      summary: { files: results.length, findings: findings.length, ...counts, autoFixable, written: written.length, remaining: after.length },
      files: results.map((r) => ({
        file: r.file, reader: r.reader, findings: r.findings.length, autoFixable: r.findings.filter((f) => f.edits).length, changed: r.changed,
        written: written.includes(r.file), backup: written.includes(r.file) && !flags.has('--no-backup') ? `${r.file}.bak` : null,
        ...(flags.has('--diff') ? { diff: unifiedDiff(r.source, r.output, r.file) } : {}),
      })),
      findings: findings.map((f) => ({
        rule: f.rule, severity: f.severity, file: f.file, line: f.line, excerpt: f.excerpt, message: f.message,
        title: f.source === 'audit' ? f.message : ruleInfo.get(f.rule)?.title, why: f.source === 'audit' ? f.why : ruleInfo.get(f.rule)?.why,
        fix: f.edits ? { auto: true, description: f.fix } : null, suggestion: f.suggestion, ref: f.ref, source: f.source, ...(f.generic ? { generic: true } : {}),
      })),
      notes,
    };
    console.log(JSON.stringify(out, null, 2));
    return after.length ? 1 : 0;
  }

  if (flags.has('--diff')) {
    const diffs = results.map((r) => unifiedDiff(r.source, r.output, r.file)).filter(Boolean);
    process.stdout.write(diffs.join(''));
    process.stderr.write(`${autoFixable} automatic fix${autoFixable === 1 ? '' : 'es'} in ${diffs.length} file${diffs.length === 1 ? '' : 's'}; ${findings.length - autoFixable} finding${findings.length - autoFixable === 1 ? '' : 's'} need a person (run without --diff to see them).\n`);
    for (const n of notes) process.stderr.write(`note  ${n.file}${n.line ? `:${n.line}` : ''}  ${n.message}\n`);
    return findings.length ? 1 : 0;
  }

  const limit = flags.has('--all') ? Infinity : 5;
  console.log(`\nsecond-nature improve · ${results.length} file${results.length === 1 ? '' : 's'} · score ${sc}/100 (estimate)`);
  if (!findings.length) {
    console.log('\nNothing found that a machine can find. That is the floor, not the review: feel, hierarchy and taste\nstill need eyes and hands (references/improve.md, references/review.md).\n');
  } else {
    const byRule = new Map();
    for (const f of findings) byRule.set(f.rule, [...(byRule.get(f.rule) || []), f]);
    let current = null;
    for (const [rule, list] of byRule) {
      const s = list[0].severity;
      if (s !== current) {
        current = s;
        console.log(`\n── ${SEVERITY[s].label} ${'─'.repeat(Math.max(0, 56 - SEVERITY[s].label.length))}`);
      }
      const info = ruleInfo.get(rule);
      const fixable = list.filter((f) => f.edits).length;
      console.log(`\n${info ? info.title : list[0].message}  [${rule}]  (${list.length}${fixable ? `, ${fixable} auto-fix` : ''})`);
      console.log(`  why  ${info ? info.why : list[0].why}`);
      console.log(`  see  ${list[0].ref.file} § ${list[0].ref.section}`);
      for (const f of list.slice(0, limit)) {
        console.log(`    ${f.file}:${f.line}  ${f.source === 'audit' ? f.excerpt : f.message}`);
        if (f.edits) console.log(`      fix   ${f.fix}`);
        if (f.suggestion) console.log(`      try   ${f.suggestion}`);
      }
      if (list.length > limit) console.log(`    … and ${list.length - limit} more (--all to list)`);
    }
    console.log(`\n${counts.trust} break trust · ${counts.cheap} feel cheap · ${counts.polish} polish · ${autoFixable} can be fixed automatically`);
    if (written.length) console.log(`Wrote ${written.length} file${written.length === 1 ? '' : 's'}${flags.has('--no-backup') ? '' : ' (a .bak copy beside each)'}: ${written.join(', ')}. ${after.length} finding${after.length === 1 ? '' : 's'} remain.`);
    else if (autoFixable) console.log('Preview the fixes with --diff; apply them with --write --yes.');
    console.log('This covers only what can be detected statically. Review feel by using it.\n');
  }
  for (const n of notes) console.log(`note  ${n.file}${n.line ? `:${n.line}` : ''}  ${n.message}`);
  return after.length ? 1 : 0;
}

/** Run the command line with these arguments; resolves to the exit status. */
export const run = main;

const invoked = typeof process !== 'undefined' && process.argv?.[1] && (await import('node:url')).pathToFileURL(process.argv[1]).href === import.meta.url;
if (invoked) process.exitCode = await main(process.argv.slice(2));
