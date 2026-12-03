/**
 * second-nature · src/cli/shell/detect.mjs
 *
 * What the workspace can tell about the folder it opened in, by reading a bounded number of local
 * files (no network, nothing written): the package manager from lockfiles, frameworks from
 * package.json, Second Nature tokens or a design-token file, and a Figma JSON export. Also the
 * terminal's light or dark background from COLORFGBG, and the folder shortened with ~.
 */
import { existsSync, readFileSync, readdirSync, statSync, openSync, readSync, closeSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, relative, sep } from 'node:path';

const LOCKS = [['pnpm-lock.yaml', 'pnpm'], ['yarn.lock', 'yarn'], ['bun.lockb', 'bun'], ['bun.lock', 'bun'], ['package-lock.json', 'npm']];
const FRAMEWORKS = [
  ['next', 'Next.js'], ['nuxt', 'Nuxt'], ['@remix-run/react', 'Remix'], ['astro', 'Astro'], ['@sveltejs/kit', 'SvelteKit'],
  ['react-native', 'React Native'], ['expo', 'Expo'], ['react', 'React'], ['vue', 'Vue'], ['svelte', 'Svelte'],
  ['@angular/core', 'Angular'], ['solid-js', 'Solid'], ['tailwindcss', 'Tailwind'],
];
const SKIP = new Set(['test', 'tests', '__tests__', 'fixtures', '__fixtures__', 'e2e', 'node_modules', '.git', 'dist', 'build', 'out', '.next', '.nuxt', '.svelte-kit', 'coverage', 'vendor', '.turbo', '.cache', 'target', 'Pods']);

function head(path, bytes = 4096) {
  let fd;
  try {
    fd = openSync(path, 'r');
    const buf = Buffer.alloc(bytes);
    const n = readSync(fd, buf, 0, bytes, 0);
    return buf.toString('utf8', 0, n);
  } catch { return ''; } finally { if (fd !== undefined) closeSync(fd); }
}

/** Walk at most `limit` files, `depth` folders deep, calling visit(path, name, size). */
function walk(dir, visit, { depth = 3, limit = 2500 } = {}, state = { n: 0 }, level = 0) {
  if (level > depth || state.n > limit) return;
  let names;
  try { names = readdirSync(dir); } catch { return; }
  for (const name of names) {
    if (state.n > limit) return;
    if (SKIP.has(name) || (name.startsWith('.') && name !== '.storybook')) continue;
    const p = join(dir, name);
    let st;
    try { st = statSync(p); } catch { continue; }
    if (st.isDirectory()) walk(p, visit, { depth, limit }, state, level + 1);
    else { state.n++; visit(p, name, st.size); }
  }
}

/**
 * What the folder holds. Returns { manager, frameworks[], tokens: { kind, path } | null,
 * figma: path | null, name }. Bounded: a few thousand files, three folders deep.
 */
export function detectProject(dir) {
  const found = { name: null, manager: null, frameworks: [], tokens: null, figma: null };
  for (const [file, manager] of LOCKS) if (existsSync(join(dir, file))) { found.manager = manager; break; }
  const pkgPath = join(dir, 'package.json');
  if (existsSync(pkgPath)) {
    try {
      const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
      found.name = pkg.name ?? null;
      const deps = { ...pkg.dependencies, ...pkg.devDependencies, ...pkg.peerDependencies };
      const names = FRAMEWORKS.filter(([d]) => deps[d]).map(([, n]) => n);
      // Name the meta-framework, not also the library under it.
      const drop = new Set();
      if (names.includes('Next.js') || names.includes('Remix') || names.includes('Expo') || names.includes('React Native')) drop.add('React');
      if (names.includes('Nuxt')) drop.add('Vue');
      if (names.includes('SvelteKit')) drop.add('Svelte');
      found.frameworks = names.filter((n) => !drop.has(n));
      if (!found.manager) found.manager = typeof pkg.packageManager === 'string' ? pkg.packageManager.split('@')[0] : 'npm';
    } catch { /* an unreadable package.json is simply not detected */ }
  }
  const rel = (p) => relative(dir, p).split(sep).join('/');
  walk(dir, (p, name, size) => {
    if (!found.tokens && /\.(css|scss|less)$/i.test(name) && size < 1_500_000 && /--sn-(space|accent|radius|label)/.test(head(p, 65536))) found.tokens = { kind: '--sn-* tokens', path: rel(p) };
    if (!found.tokens && /(^|[.-])tokens?\.json$|\.tokens\.json$|^tokens\.(css|scss|js|ts)$|^style-dictionary\.config\.(js|mjs|json)$/i.test(name)) found.tokens = { kind: 'design tokens', path: rel(p) };
    if (!found.figma && /\.json$/i.test(name) && size > 200 && size < 50_000_000) {
      const h = head(p, 2048);
      if (/"document"\s*:\s*\{[^]*?"type"\s*:\s*"DOCUMENT"/.test(h) || (/figma/i.test(name) && /"(document|nodes|variables|meta)"/.test(h))) found.figma = rel(p);
    }
  });
  return found;
}

/** One line for the stack: "npm · Next.js · Tailwind", or null when nothing was found. */
export function stackLine(found) {
  const parts = [found.manager, ...found.frameworks].filter(Boolean);
  return parts.length ? parts.join(' · ') : null;
}

/** The folder with the home directory written as ~. */
export function shortPath(dir, home = homedir()) {
  if (home && (dir === home || dir.startsWith(home + sep))) return `~${dir.slice(home.length).split(sep).join('/')}`;
  return dir.split(sep).join('/');
}

/**
 * Light or dark terminal. --theme wins; then COLORFGBG ("fg;bg", where a background of 7 or 15,
 * or 9 to 14 in some terminals, means light); otherwise dark, the common default.
 */
export function detectTheme(flag, env = process.env) {
  if (flag === 'light' || flag === 'dark') return { theme: flag, from: '--theme' };
  const bg = Number(String(env.COLORFGBG || '').split(';').pop());
  if (Number.isFinite(bg) && env.COLORFGBG) return { theme: bg === 7 || bg >= 9 ? 'light' : 'dark', from: 'COLORFGBG' };
  return { theme: 'dark', from: 'default' };
}
