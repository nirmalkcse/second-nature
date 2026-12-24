/**
 * sn doctor
 *
 * Checks, in order: Node, this copy of the package (the skill, its required assets and scripts),
 * the optional parts (formats, templates, improve, figma-audit, calendar, scroll, keywords), a
 * browser for sn render, the terminal, and the project in --dir (package.json, stylesheets, whether
 * Second Nature's tokens are already there). Reads only; writes nothing.
 * Exit 3 when Node is too old or a required part is missing; 0 otherwise.
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { SKILL, ROOT, version, optional } from '../../core.mjs';
import { findBrowser } from '../../render.mjs';
import { table, unicodeOK } from '../term.mjs';

const REQUIRED = [
  'SKILL.md', 'references/INDEX.md',
  'assets/tokens.css', 'assets/base.css', 'assets/kit.css', 'assets/color.js', 'assets/physics.js', 'assets/directions.json',
  'scripts/palette.mjs', 'scripts/tokens.mjs', 'scripts/spring.mjs', 'scripts/direction.mjs', 'scripts/effort.mjs', 'scripts/mark.mjs', 'scripts/audit.mjs',
];
const OPTIONAL = [
  ['scripts/format.mjs', 'sn format and sn canvas'], ['assets/formats.json', 'format specifications'],
  ['templates', 'sn new'], ['scripts/logo.mjs', 'sn logo'], ['scripts/improve.mjs', 'sn improve'], ['scripts/figma-audit.mjs', 'sn figma-audit'],
  ['references/rubrics.md', 'sn review'], ['references/principles', 'sn principle'],
  ['assets/calendar.js', 'second-nature/calendar'], ['assets/scroll.js', 'second-nature/scroll'], ['assets/keywords.css', 'data-sn keywords'],
];

function scanProject(dir, depth = 0, found = { css: 0, tokens: false, files: 0 }) {
  if (depth > 4 || found.files > 4000) return found;
  let names = [];
  try { names = readdirSync(dir); } catch { return found; }
  for (const name of names) {
    if (name.startsWith('.') || ['node_modules', 'dist', 'build', 'out', 'coverage', 'vendor'].includes(name)) continue;
    const p = join(dir, name);
    let st;
    try { st = statSync(p); } catch { continue; }
    if (st.isDirectory()) scanProject(p, depth + 1, found);
    else {
      found.files++;
      if (/\.(css|scss|less)$/i.test(name)) {
        found.css++;
        if (!found.tokens && st.size < 2_000_000 && /--sn-(space|accent|radius)-?/.test(readFileSync(p, 'utf8'))) found.tokens = p;
      }
    }
  }
  return found;
}

export async function run(ctx) {
  const { p, opts } = ctx;
  const checks = [];
  const add = (area, name, status, detail) => checks.push({ area, name, status, detail });

  const major = Number(process.versions.node.split('.')[0]);
  add('node', 'Node.js', major >= 20 ? 'ok' : 'fail', `${process.versions.node}${major >= 20 ? '' : ' (needs 20 or later)'}`);
  add('package', 'Second Nature', existsSync(SKILL) ? 'ok' : 'fail', `${version()} at ${ROOT}`);
  const missing = REQUIRED.filter((f) => !existsSync(join(SKILL, f)));
  add('package', 'Required files', missing.length ? 'fail' : 'ok', missing.length ? `missing: ${missing.join(', ')}` : `${REQUIRED.length} present`);
  for (const [path, what] of OPTIONAL) add('optional', path, optional(...path.split('/')) ? 'ok' : 'absent', what);

  const browser = findBrowser();
  add('render', 'Browser for sn render', browser ? 'ok' : 'absent', browser ? `${browser.name}: ${browser.path}` : 'none found; install Chrome, Edge or Chromium, or set SN_BROWSER');

  const env = process.env;
  const colourWhy = 'NO_COLOR' in env && env.NO_COLOR !== '' ? 'off (NO_COLOR)' : env.FORCE_COLOR !== undefined ? `forced (FORCE_COLOR=${env.FORCE_COLOR})` : process.stdout.isTTY ? 'on (terminal)' : 'off (not a terminal)';
  add('terminal', 'Colour', 'info', `${colourWhy}; depth ${ctx.depth}`);
  add('terminal', 'Unicode plots', 'info', unicodeOK() ? 'braille' : 'ASCII (use Windows Terminal or Windows 11 for braille and the logo; SN_UNICODE=1 forces Unicode, SN_ASCII=1 forces ASCII)');

  const dir = resolve(opts.dir ?? ctx.cwd);
  if (!existsSync(dir)) add('project', 'Folder', 'fail', `${dir} does not exist`);
  else {
    const pkgPath = join(dir, 'package.json');
    let deps = '';
    if (existsSync(pkgPath)) {
      try {
        const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
        const all = { ...pkg.dependencies, ...pkg.devDependencies };
        const known = ['react', 'next', 'vue', 'svelte', '@sveltejs/kit', 'astro', 'solid-js', 'tailwindcss', 'framer-motion', 'motion', 'react-native', 'expo'].filter((k) => all[k]);
        deps = known.length ? `uses ${known.join(', ')}` : 'no front-end framework listed';
        add('project', 'package.json', 'ok', `${pkg.name ?? '(unnamed)'}: ${deps}`);
      } catch { add('project', 'package.json', 'warn', 'cannot be parsed'); }
    } else add('project', 'package.json', 'info', 'none (fine for a static site)');
    const scan = scanProject(dir);
    add('project', 'Stylesheets', 'info', `${scan.css} found`);
    add('project', 'Second Nature tokens', scan.tokens ? 'ok' : 'info', scan.tokens ? `in ${scan.tokens}` : 'not yet: sn init --preset calm (a dry run first)');
  }

  const failed = checks.filter((c) => c.status === 'fail');
  const exit = failed.length ? 3 : 0;
  const mark = (s) => (s === 'ok' ? p.badge('pass') : s === 'fail' ? p.badge('fail') : s === 'warn' || s === 'absent' ? p.badge('note') : p.dim('  ·   '));
  const sections = [...new Set(checks.map((c) => c.area))];
  const text = [
    `${p.bold('sn doctor')} ${p.dim(`Second Nature ${version()} · Node ${process.versions.node} · ${process.platform}`)}`,
    ...sections.flatMap((s) => ['', p.bold(s[0].toUpperCase() + s.slice(1)), table(checks.filter((c) => c.area === s).map((c) => [mark(c.status), c.name, p.dim(c.detail)]), { indent: 2 })]),
    '',
    failed.length ? `${failed.length} problem${failed.length > 1 ? 's' : ''} to fix before sn works fully.` : p.dim('Everything sn needs is here. "note" marks optional parts this copy does not have.'),
  ].join('\n');
  return { exit, data: { version: version(), node: process.versions.node, platform: process.platform, checks }, text };
}
