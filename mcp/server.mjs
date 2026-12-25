#!/usr/bin/env node
/**
 * second-nature · mcp/server.mjs — the Second Nature design library as an MCP server.
 *
 *   node mcp/server.mjs          stdio, newline-delimited JSON-RPC 2.0; logs go to stderr only
 *
 * No dependencies. Answers both MCP protocol eras:
 *   legacy (2025-11-25 and earlier): initialize -> notifications/initialized -> requests; ping
 *   modern (2026-07-28): no handshake; server/discover; each request carries
 *     params._meta["io.modelcontextprotocol/protocolVersion"], and every result gets resultType: "complete".
 *     Lists, discovery and resources say how long they may be kept (ttlMs, cacheScope); ping and logging/setLevel are gone;
 *     a resource that is not there is -32602 (it was -32002).
 *
 * Every tool says what it is (annotations): all but three only read (next keeps versions, job keeps a record, swatches writes palette files), and only those that take an address reach beyond this
 * machine. A tool asked for JSON also returns it as structuredContent. A request that is cancelled stops its script.
 *
 * Tools: skill_instructions, library_index, library_read, library_search, and one tool per script
 * (see SCRIPT_TOOLS: adding a script means adding one row there). Prompts: the commands in tools/build-commands.cjs.
 * Resources: sn://skill/SKILL.md and sn://references/<path> for every reference file.
 *
 * Scripts run in a child process (execFile with this Node binary and a timeout), so a script's
 * process.exit cannot stop the server. The library is found from this file's own location, never from
 * a host variable. Paths a client passes are confined: library paths to the skill folder, audit and
 * mark paths to the server's working directory (where the client started it, normally the project).
 */
import { readFileSync, readdirSync, statSync, existsSync, realpathSync } from 'node:fs';
import { execFile } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { join, resolve, relative, isAbsolute, sep } from 'node:path';

const require = createRequire(import.meta.url);
const HERE = fileURLToPath(new URL('.', import.meta.url));
const SKILL = resolve(HERE, '..', 'skills', 'second-nature');
const REFS = join(SKILL, 'references');
const SCRIPTS = join(SKILL, 'scripts');
const PKG = (() => { try { return JSON.parse(readFileSync(resolve(HERE, '..', 'package.json'), 'utf8')); } catch { return {}; } })();
const VERSION = PKG.version || '0.0.0';
const TIMEOUT_MS = Number(process.env.SECOND_NATURE_TIMEOUT_MS) || 30000;
const MAX_BYTES = 512 * 1024;

const MODERN = '2026-07-28';
const LEGACY = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'];
const SUPPORTED = [MODERN, ...LEGACY];
const META_VERSION = 'io.modelcontextprotocol/protocolVersion';
const SERVER_INFO = { name: 'second-nature', title: 'Second Nature', version: VERSION };

const INSTRUCTIONS = 'Second Nature is a design library: interfaces on any platform, visual identity, print, presentations, social media and photography. Call skill_instructions before designing or reviewing anything visual, use library_index and library_read for depth on one topic, and use the script tools (palette, contrast, tokens, spring, effort, direction, audit, improve, mark) to measure instead of guessing.';

const log = (...a) => process.stderr.write(`[second-nature] ${a.join(' ')}\n`);

// ------------------------------------------------------------------ errors

class RpcError extends Error {
  constructor(code, message, data) { super(message); this.code = code; this.data = data; }
}
const invalid = (msg) => new RpcError(-32602, msg);
/** A failure the model can act on: returned as a tool result with isError, not a protocol error. */
class ToolError extends Error {}

// ------------------------------------------------------------------ paths

const toPosix = (p) => p.split(sep).join('/');

/** Resolve a client path inside base, or throw. Rejects absolute paths, drive letters, '..' and NUL. */
export function confine(base, input, what = 'path') {
  if (typeof input !== 'string' || !input.trim()) throw new ToolError(`${what} must be a non-empty string.`);
  if (input.includes('\0')) throw new ToolError(`${what} contains a NUL byte.`);
  const norm = input.replace(/\\/g, '/');
  if (isAbsolute(input) || norm.startsWith('/') || /^[A-Za-z]:/.test(norm) || norm.startsWith('//')) {
    throw new ToolError(`${what} must be relative (got "${input}").`);
  }
  if (norm.split('/').includes('..')) throw new ToolError(`${what} may not contain "..".`);
  const full = resolve(base, norm);
  const rel = relative(base, full);
  if (rel.startsWith('..') || isAbsolute(rel)) throw new ToolError(`${what} is outside the allowed folder.`);
  if (existsSync(full)) {
    const real = realpathSync(full);
    const realBase = realpathSync(base);
    const r = relative(realBase, real);
    if (r.startsWith('..') || isAbsolute(r)) throw new ToolError(`${what} leads outside the allowed folder.`);
  }
  return full;
}

/** A path under the skill: "color.md" and "principles/INDEX.md" are under references/; "references/…", "assets/…", "scripts/…" and "SKILL.md" are from the skill root. */
function libraryPath(input) {
  const norm = String(input ?? '').replace(/\\/g, '/').replace(/^\.\//, '');
  const fromRoot = norm === 'SKILL.md' || /^(references|assets|scripts)\//.test(norm);
  return fromRoot ? confine(SKILL, norm, 'path') : confine(REFS, norm, 'path');
}

function listFiles(dir, filter = () => true) {
  const out = [];
  if (!existsSync(dir)) return out;
  for (const entry of readdirSync(dir).sort()) {
    const p = join(dir, entry);
    const st = statSync(p);
    if (st.isDirectory()) out.push(...listFiles(p, filter));
    else if (filter(p)) out.push(p);
  }
  return out;
}
const referenceFiles = () => listFiles(REFS, (p) => p.endsWith('.md'));

function readText(path) {
  const st = statSync(path);
  if (!st.isFile()) throw new ToolError('Not a file.');
  if (st.size > MAX_BYTES) throw new ToolError(`File is larger than ${MAX_BYTES} bytes.`);
  return readFileSync(path, 'utf8');
}

// ------------------------------------------------------------------ running scripts

function runScript(script, args, timeout = TIMEOUT_MS, signal = undefined, writes = false) {
  const file = join(SCRIPTS, script);
  if (!existsSync(file)) throw new ToolError(`Script ${script} is not installed with this copy of Second Nature.`);
  return new Promise((done) => {
    execFile(process.execPath, [file, ...args], {
      // a tool that says it only reads keeps no record either: sn start begins one only on the command line
      cwd: process.cwd(), timeout, maxBuffer: 8 * 1024 * 1024, windowsHide: true, encoding: 'utf8', env: writes ? process.env : { ...process.env, SN_RECORD: '0' }, ...(signal && { signal }),
    }, (error, stdout, stderr) => {
      const code = error ? (typeof error.code === 'number' ? error.code : null) : 0;
      const cancelled = Boolean(signal?.aborted);
      const timedOut = !cancelled && Boolean(error && (error.killed || error.signal) && code === null);
      done({ code, timedOut, cancelled, stdout: stdout || '', stderr: stderr || '', message: error && code === null && !timedOut ? error.message : '' });
    });
  });
}

// ------------------------------------------------------------------ schema helpers

const S = {
  str: (description, extra = {}) => ({ type: 'string', description, ...extra }),
  bool: (description) => ({ type: 'boolean', description }),
  num: (description, extra = {}) => ({ type: 'number', description, ...extra }),
  int: (description, extra = {}) => ({ type: 'integer', description, ...extra }),
  arr: (description, items = { type: 'string' }, extra = {}) => ({ type: 'array', description, items, ...extra }),
  obj: (properties, required = []) => ({ type: 'object', properties, ...(required.length && { required }), additionalProperties: false }),
};
const COLOUR = 'A colour: #rgb, #rrggbb or "oklch(L C H)", e.g. "#D11F41" or "oklch(56% 0.2 18)".';
const has = (a, k) => a[k] !== undefined && a[k] !== null;
const need = (a, k) => { if (!has(a, k) || a[k] === '') throw invalid(`Missing required argument "${k}".`); return a[k]; };
const posNum = (v, k) => { const n = Number(v); if (!Number.isFinite(n) || n <= 0) throw invalid(`"${k}" must be a positive number.`); return String(n); };
const anyNum = (v, k) => { const n = Number(v); if (!Number.isFinite(n)) throw invalid(`"${k}" must be a number.`); return String(n); };
const noFlag = (v, k) => { if (typeof v === 'string' && v.startsWith('--')) throw invalid(`"${k}" may not start with "--".`); return v; };

/** Pages a browser may open for a client: files in the project folder, or a server on this machine. */
const localPages = (pages) => {
  if (!Array.isArray(pages) || !pages.length) throw invalid('"pages" must be a non-empty array.');
  return pages.map((p) => {
    if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(String(p))) return confine(process.cwd(), p, 'page');
    let u; try { u = new URL(p); } catch { throw invalid(`Not an address: ${p}`); }
    if (!/^https?:$/.test(u.protocol) || !/^(localhost|127\.0\.0\.1|\[::1\])$/.test(u.hostname)) throw new ToolError('Only http://localhost addresses may be opened. Save other pages into the project folder first.');
    return u.href;
  });
};

// ------------------------------------------------------------------ the script tools (one table)
// Each row: name, title, script, description, inputSchema built from the script's real flags, args(a) -> argv,
// and optionally okCodes (exit codes that are a verdict rather than a failure) with what they mean.

const SCHEMES = ['monochrome', 'analogous', 'complementary', 'split-complementary', 'triadic', 'tetradic'];
const FORMATS = ['dtcg', 'resolver', 'css', 'tailwind', 'swift', 'android', 'json'];
const PRESETS = ['micro', 'swift', 'smooth', 'snappy', 'bouncy', 'release', 'interactive'];

export const SCRIPT_TOOLS = [
  {
    name: 'palette', title: 'Palette from one colour', script: 'palette.mjs',
    description: 'Build a contrast-checked light and dark palette (neutral, accent and status scales) from one colour, as CSS custom properties or JSON, or list the hues of a colour scheme. Runs scripts/palette.mjs.',
    inputSchema: S.obj({
      colour: S.str(COLOUR),
      scheme: S.str('Instead of a palette, the hues of a scheme from this colour.', { enum: SCHEMES }),
      json: S.bool('Return the palette as JSON instead of CSS.'),
      prefix: S.str('Custom property prefix (default "sn").'),
      neutral_chroma: S.num('Chroma of the tinted neutrals (default 0.012).', { minimum: 0 }),
      no_status: S.bool('Leave out the success, warning and danger scales.'),
    }, ['colour']),
    args: (a) => [noFlag(need(a, 'colour'), 'colour'),
      ...(has(a, 'scheme') ? ['--scheme', a.scheme] : []), ...(a.json ? ['--json'] : []),
      ...(has(a, 'prefix') ? ['--prefix', noFlag(a.prefix, 'prefix')] : []),
      ...(has(a, 'neutral_chroma') ? ['--neutral-chroma', anyNum(a.neutral_chroma, 'neutral_chroma')] : []),
      ...(a.no_status ? ['--no-status'] : [])],
    okCodes: { 1: 'At least one check failed without advice; see the FAIL lines.' },
  },
  {
    name: 'contrast', title: 'Contrast of one pair', script: 'palette.mjs',
    description: 'Measure one text and background pair: WCAG 2 ratio, APCA Lc, and what the pair is good for. Runs scripts/palette.mjs --check.',
    inputSchema: S.obj({ text: S.str(`Text colour. ${COLOUR}`), background: S.str(`Background colour. ${COLOUR}`) }, ['text', 'background']),
    args: (a) => ['--check', noFlag(need(a, 'text'), 'text'), noFlag(need(a, 'background'), 'background')],
    okCodes: { 1: 'The pair is below 4.5:1, so it fails WCAG AA for body text.' },
  },
  {
    name: 'tokens', title: 'Design tokens', script: 'tokens.mjs',
    description: 'Turn one colour into design tokens in the format a platform reads (W3C DTCG JSON, a DTCG resolver, CSS with light-dark(), a Tailwind v4 theme, SwiftUI, Android colors.xml, plain JSON), or export the space, radius or type scale as DTCG tokens. Runs scripts/tokens.mjs.',
    inputSchema: S.obj({
      colour: S.str(`Accent colour; required for every format except "resolver". ${COLOUR}`),
      format: S.str('Output format. Give this or "scale".', { enum: FORMATS }),
      scale: S.str('Instead of colour tokens, one of this library\'s non-colour scales as DTCG dimension tokens.', { enum: ['space', 'radius', 'type'] }),
      mode: S.str('dtcg only: a core-spec file for one mode (default: both modes in one file).', { enum: ['light', 'dark'] }),
      prefix: S.str('Name prefix for css, tailwind, swift and android.'),
      no_status: S.bool('Leave out the status colours.'),
      srgb: S.bool('dtcg only: colour objects in sRGB instead of OKLCH (Figma reads sRGB and HSL only).'),
      hex: S.bool('dtcg only: colours as hex strings, for tools that predate the colour object.'),
    }),
    args: (a) => {
      if (has(a, 'scale')) return ['--scale', a.scale];
      const format = need(a, 'format');
      if (format !== 'resolver') need(a, 'colour');
      return [...(has(a, 'colour') ? [noFlag(a.colour, 'colour')] : []), '--format', format,
        ...(has(a, 'mode') ? ['--mode', a.mode] : []), ...(has(a, 'prefix') ? ['--prefix', noFlag(a.prefix, 'prefix')] : []),
        ...(a.no_status ? ['--no-status'] : []), ...(a.srgb ? ['--srgb'] : []), ...(a.hex ? ['--hex'] : [])];
    },
  },
  {
    name: 'audit', title: 'Audit code for design tells', script: 'audit.mjs',
    description: 'Scan CSS, SCSS, Less, HTML, JS/TS, JSX/TSX, Vue, Svelte and Astro for the machine-detectable tells of an unfinished or generic interface, each with the reason and the fix. It cannot judge feel, hierarchy or taste. Runs scripts/audit.mjs. Paths are relative to the project folder the server was started in.',
    inputSchema: S.obj({
      paths: S.arr('Files or folders to scan, relative to the project folder.', { type: 'string' }, { minItems: 1 }),
      json: S.bool('Machine-readable output.'),
      strict: S.bool('Exit status 1 if anything breaks trust or feels cheap (reported in the result, not as an error).'),
      all: S.bool('List every occurrence (default: 5 per rule).'),
    }, ['paths']),
    args: (a) => {
      const paths = need(a, 'paths');
      if (!Array.isArray(paths) || !paths.length) throw invalid('"paths" must be a non-empty array.');
      const base = process.cwd();
      return [...paths.map((p) => confine(base, p, 'audit path')), ...(a.json ? ['--json'] : []), ...(a.strict ? ['--strict'] : []), ...(a.all ? ['--all'] : [])];
    },
    okCodes: { 1: 'Strict mode: something breaks trust or feels cheap.' },
  },
  {
    name: 'improve', title: 'Improve existing UI code', script: 'improve.mjs',
    description: 'Find what makes an existing interface feel unfinished and produce the safe fixes: contrast moved along its own hue, a :focus-visible ring, a reduced-motion guard, named transitions, leading, measure, spacing snapped to the scale, Tailwind class swaps. Reads CSS, SCSS, Less, HTML, Vue, Svelte, Angular, JSX/TSX (className, style objects, styled-components) and Tailwind class lists, and merges the audit tells. Everything else comes back as a suggestion with the library section that explains it. This tool never writes files: request diff and apply it with your own edit tools. Runs scripts/improve.mjs. Paths are relative to the project folder the server was started in.',
    inputSchema: S.obj({
      paths: S.arr('Files or folders to improve, relative to the project folder. Required unless rules is true.', { type: 'string' }, { minItems: 1 }),
      diff: S.bool('Return the automatic fixes as a unified diff (applies with git apply or patch -p1). Nothing is written.'),
      json: S.bool('Machine-readable output (schemaVersion 1); with diff, each file carries its diff.'),
      all: S.bool('List every occurrence (default: 5 per rule).'),
      only: S.arr('Run only these rule ids ("audit" or "audit/<id>" for the merged audit tells).', { type: 'string', pattern: '^[a-z][a-z0-9/-]*$' }, { minItems: 1 }),
      skip: S.arr('Leave out these rule ids ("audit" leaves out every merged audit tell).', { type: 'string', pattern: '^[a-z][a-z0-9/-]*$' }, { minItems: 1 }),
      no_audit: S.bool('Do not merge the tells from scripts/audit.mjs.'),
      rules: S.bool('List every rule (id, severity, whether it auto-fixes, the library section) instead of scanning.'),
    }),
    args: (a) => {
      const ids = (k) => {
        if (!has(a, k)) return [];
        if (!Array.isArray(a[k]) || !a[k].length || a[k].some((s) => typeof s !== 'string' || !/^[a-z][a-z0-9/-]*$/.test(s))) throw invalid(`"${k}" must be a non-empty array of rule ids.`);
        return [`--${k}`, a[k].join(',')];
      };
      if (a.rules) return ['--rules', ...(a.json ? ['--json'] : [])];
      const paths = need(a, 'paths');
      if (!Array.isArray(paths) || !paths.length) throw invalid('"paths" must be a non-empty array.');
      const base = process.cwd();
      return [...paths.map((p) => confine(base, p, 'improve path')), ...(a.diff ? ['--diff'] : []), ...(a.json ? ['--json'] : []), ...(a.all ? ['--all'] : []),
        ...ids('only'), ...ids('skip'), ...(a.no_audit ? ['--no-audit'] : [])];
    },
    okCodes: { 1: 'Findings were reported; with diff, the automatic fixes are in the output.' },
  },
  {
    name: 'direction', title: 'Aesthetic directions', script: 'direction.mjs',
    description: 'List, show or deal fully specified aesthetic directions (type, palette, shape, motion, layout), so a design starts from a point of view. Same seed, same deal. Runs scripts/direction.mjs.',
    inputSchema: S.obj({
      action: S.str('list: every direction in one line. show: one direction in full. deal: directions that differ in kind.', { enum: ['list', 'show', 'deal'] }),
      id: S.str('show only: the direction id (from list).'),
      css: S.bool('show only: a :root block of token overrides, palette and font stacks.'),
      json: S.bool('Data instead of text.'),
      seed: S.int('deal only: seed (default: today as YYYYMMDD).'),
      avoid: S.arr('deal only: direction ids to leave out.'),
      count: S.int('deal only: how many (default 3).', { minimum: 1 }),
    }, ['action']),
    args: (a) => {
      const action = need(a, 'action');
      const out = [action];
      if (action === 'show') out.push(noFlag(need(a, 'id'), 'id'));
      if (a.css) out.push('--css');
      if (a.json) out.push('--json');
      if (has(a, 'seed')) out.push('--seed', anyNum(a.seed, 'seed'));
      if (has(a, 'avoid')) { if (!Array.isArray(a.avoid)) throw invalid('"avoid" must be an array.'); out.push('--avoid', a.avoid.map(String).join(',')); }
      if (has(a, 'count')) out.push('--count', posNum(a.count, 'count'));
      return out;
    },
  },
  {
    name: 'effort', title: 'Effort of a task', script: 'effort.mjs',
    description: 'Put a number on what a design asks of a person. Give exactly one of: sequence (Keystroke-Level Model operators: K key 0.20 s, P point 1.10 s, B click 0.20 s, H move hand 0.40 s, M think 1.35 s, T tap 0.45 s, S scroll 0.70 s, W<n> wait n s; repeat with *n, e.g. "M P B M H K*12"), compare (two sequences), fitts, hick or steer. Predicts practised, error-free use: trust comparisons, not absolute times. Runs scripts/effort.mjs.',
    inputSchema: S.obj({
      sequence: S.str('One sequence of operators.'),
      compare: S.arr('Two sequences, A then B.', { type: 'string' }, { minItems: 2, maxItems: 2 }),
      fitts: S.obj({ distance: S.num('Distance to the target in px.', { exclusiveMinimum: 0 }), width: S.num('Target width in px.', { exclusiveMinimum: 0 }), touch: S.bool('Touch constants instead of pointer.') }, ['distance', 'width']),
      hick: S.int('Time to choose among this many familiar, equally likely options.', { minimum: 1 }),
      steer: S.obj({ length: S.num('Tunnel length in px.', { exclusiveMinimum: 0 }), width: S.num('Tunnel width in px.', { exclusiveMinimum: 0 }) }, ['length', 'width']),
    }),
    args: (a) => {
      const given = ['sequence', 'compare', 'fitts', 'hick', 'steer'].filter((k) => has(a, k));
      if (given.length !== 1) throw invalid('Give exactly one of sequence, compare, fitts, hick or steer.');
      const k = given[0];
      if (k === 'sequence') return [noFlag(String(a.sequence), 'sequence')];
      if (k === 'compare') { if (!Array.isArray(a.compare) || a.compare.length !== 2) throw invalid('"compare" needs two sequences.'); return ['--compare', ...a.compare.map((s, i) => noFlag(String(s), `compare[${i}]`))]; }
      if (k === 'fitts') return ['--fitts', posNum(a.fitts.distance, 'fitts.distance'), posNum(a.fitts.width, 'fitts.width'), ...(a.fitts.touch ? ['--touch'] : [])];
      if (k === 'hick') return ['--hick', posNum(a.hick, 'hick')];
      return ['--steer', posNum(a.steer.length, 'steer.length'), posNum(a.steer.width, 'steer.width')];
    },
  },
  {
    name: 'spring', title: 'Spring for every platform', script: 'spring.mjs',
    description: 'Describe one spring and get ready-to-paste code for CSS, Motion, SwiftUI, UIKit, Reanimated, Compose and Flutter, with its real settle time. Give a preset, or duration and bounce, or stiffness and damping (and mass); or tokens for CSS custom properties of every preset. Runs scripts/spring.mjs.',
    inputSchema: S.obj({
      preset: S.str('A named spring.', { enum: PRESETS }),
      duration: S.num('Perceived duration in seconds (with bounce; default 0.5).', { exclusiveMinimum: 0 }),
      bounce: S.num('Bounce from -1 to 1 (default 0).', { minimum: -1, maximum: 1 }),
      stiffness: S.num('Physical stiffness (with damping and mass).', { exclusiveMinimum: 0 }),
      damping: S.num('Physical damping (default 10).', { minimum: 0 }),
      mass: S.num('Physical mass (default 1).', { exclusiveMinimum: 0 }),
      tokens: S.bool('CSS custom properties for every preset.'),
    }),
    args: (a) => {
      if (a.tokens) return ['--tokens'];
      if (has(a, 'preset')) return ['--preset', a.preset];
      if (has(a, 'stiffness')) return ['--stiffness', posNum(a.stiffness, 'stiffness'), ...(has(a, 'damping') ? ['--damping', anyNum(a.damping, 'damping')] : []), ...(has(a, 'mass') ? ['--mass', posNum(a.mass, 'mass')] : [])];
      return [...(has(a, 'duration') ? ['--duration', posNum(a.duration, 'duration')] : []), ...(has(a, 'bounce') ? ['--bounce', anyNum(a.bounce, 'bounce')] : [])];
    },
  },
  {
    name: 'mark', title: 'Logo and icon tools', script: 'mark.mjs',
    description: 'For logos, app icons and icon sets: grid returns an SVG construction grid (1024 canvas, or a 24-unit interface icon grid with icon), check tests SVG files against the authoring rules, kit returns the markup and manifest a site needs for its icons. Runs scripts/mark.mjs.',
    inputSchema: S.obj({
      action: S.str('grid, check or kit.', { enum: ['grid', 'check', 'kit'] }),
      icon: S.bool('grid only: the 24-unit interface icon grid.'),
      files: S.arr('check only: SVG files, relative to the project folder.', { type: 'string' }, { minItems: 1 }),
    }, ['action']),
    args: (a) => {
      const action = need(a, 'action');
      if (action === 'grid') return ['grid', ...(a.icon ? ['--icon'] : [])];
      if (action === 'kit') return ['kit'];
      const files = need(a, 'files');
      if (!Array.isArray(files) || !files.length) throw invalid('"files" must be a non-empty array.');
      return ['check', ...files.map((f) => confine(process.cwd(), f, 'file'))];
    },
    okCodes: { 1: 'At least one file failed a check.' },
  },
  {
    name: 'concept', title: 'Questions, concepts and recast components', script: 'concept.mjs',
    description: 'Start a design past its first idea. questions: up to four to ask the person. typical: the version everybody would make, to steer away from. deal: concepts that share no structure, type, colour, image, rhythm or mechanism. recast: other forms for one component. Runs scripts/concept.mjs.',
    inputSchema: S.obj({
      action: S.str('What to do.', { enum: ['questions', 'typical', 'deal', 'recast'] }),
      medium: S.str('questions, typical, deal: page, app, poster, deck and so on (default page).'),
      component: S.str('recast: such as pricing, hero, navigation. Leave out to list them.'),
      subject: S.str('deal: what it is for, with one true detail.'),
      reach: S.str('deal: how far from the typical version.', { enum: ['finer', 'ours', 'memorable'] }),
      brand: S.str('deal: a brand colour the palettes should sit near.'),
      round: S.int('deal: another hand for the same subject.', { minimum: 1 }),
      count: S.int('deal: how many concepts.', { minimum: 1, maximum: 4 }),
      redesign: S.bool('questions: the work already exists.'),
      json: S.bool('Return data instead of text.'),
    }, ['action']),
    args: (a) => {
      const action = need(a, 'action'); const json = a.json ? ['--json'] : [];
      if (action === 'recast') return ['recast', ...(has(a, 'component') ? [noFlag(a.component, 'component')] : []), ...json];
      const out = [action, noFlag(has(a, 'medium') ? a.medium : 'page', 'medium')];
      if (action === 'questions' && a.redesign) out.push('--redesign');
      if (action === 'deal') for (const k of ['subject', 'reach', 'brand', 'round', 'count']) if (has(a, k)) out.push(`--${k}`, String(noFlag(a[k], k)));
      return [...out, ...json];
    },
  },
  {
    name: 'widen', title: 'Ask past the first idea', script: 'widen.mjs',
    description: 'ask: the wording that gets five unlikely, founded ideas for a headline, layout or concept instead of the likeliest one. worn: the looks and phrases that are used up. Runs scripts/widen.mjs.',
    inputSchema: S.obj({
      action: S.str('What to do.', { enum: ['ask', 'worn'] }),
      what: S.str('ask: what you need ideas for, such as headline.'),
      subject: S.str('ask: what it is for, with one true detail.'),
    }, ['action']),
    args: (a) => (need(a, 'action') === 'worn' ? ['worn'] : ['ask', noFlag(need(a, 'what'), 'what'), '--subject', noFlag(need(a, 'subject'), 'subject')]),
  },
  {
    name: 'start', title: 'Where to begin', script: 'start.mjs',
    description: 'First call for any design request. Give it the request in the words it came in, vague or misspelt as they are: it says what it understood (how it should feel and how strongly, who it is for, what is pointed at, what must stay), and offers the names of what it knows so that you can say what is meant beyond the words (call again with `meant`). It names the kind of work, the size, how far to go, what the project has already decided, what to decide and what stops the work. Unsure, it offers a choice; call again with `as`. Runs scripts/start.mjs.',
    inputSchema: S.obj({ request: S.str('What was asked for, in its own words.'), as: S.str('A card, when you know better, such as poster.'), meant: S.str('What you, having read the request, say is meant, by the names the first answer offers: "calm,-pop,older:3" (minus: not wanted; :3 strongly; :1 only a little).'), json: S.bool('Return data instead of text.') }, ['request']),
    args: (a) => [noFlag(need(a, 'request'), 'request'), ...(has(a, 'as') ? ['--as', noFlag(a.as, 'as')] : []), ...(has(a, 'meant') ? ['--meant', noFlag(a.meant, 'meant')] : []), ...(a.json ? ['--json'] : [])],
  },
  {
    name: 'card', title: 'One card for a part of design', script: 'pack.mjs',
    description: 'A short card for each kind of work (poster, app, sign, pdf …) and each part of design (logo, colour, spacing …): what to decide, run, check and measure. Without a card it lists them. Runs scripts/pack.mjs.',
    inputSchema: S.obj({ card: S.str('A card id. Leave out for the list.'), part: S.str('Only the levels of skill, only how to measure, or everything.', { enum: ['levels', 'measure', 'all'] }), json: S.bool('Return data instead of text.') }),
    args: (a) => [has(a, 'card') ? noFlag(a.card, 'card') : 'list', ...(has(a, 'card') && has(a, 'part') ? [`--${a.part}`] : []), ...(a.json ? ['--json'] : [])],
  },
  {
    name: 'map', title: 'Everything the library holds for one need', script: 'map.mjs',
    description: 'The layer over the cards. Give a need (a card such as colour, logo, app, 3d, or a part of the library such as people, practice, principles) or a request in plain words, and get what to run, what to read (the card\'s own files first, then what they link to, then what is about the same thing), which laws apply and how solid each is, what to take, and whom to ask. Leave `need` out for the whole map. `where`: the needs a file or a command serves. `unused`: what no card leads to. `open`: one guide by its headings with their lengths, and with `section` (a number or words of a heading) that section and nothing else: the way to read twenty lines of a guide of three hundred. Use it after start, when the card is not enough. Runs scripts/map.mjs.',
    inputSchema: S.obj({ need: S.str('A need by name, or a request in plain words. Leave out for the whole map.'), all: S.bool('Also what only stands near the need.'), where: S.str('A file or a command, such as references/color.md or sn palette: which needs it serves.'), law: S.str('One law in full by its name, such as Design fixation.'), unused: S.bool('What no card leads to.'), open: S.str('A guide by its name, such as layout or color/palettes-loud: its headings.'), section: S.str('With open: one section, by its number or by words of its heading.'), json: S.bool('Return data instead of text.') }),
    args: (a) => [...(has(a, 'open') ? ['--open', noFlag(a.open, 'open'), ...(has(a, 'section') ? [noFlag(String(a.section), 'section')] : [])] : has(a, 'where') ? ['--where', noFlag(a.where, 'where')] : has(a, 'law') ? ['--law', noFlag(a.law, 'law')] : a.unused ? ['--unused'] : [has(a, 'need') ? noFlag(a.need, 'need') : 'list']), ...(a.all ? ['--all'] : []), ...(a.json ? ['--json'] : [])],
  },
  {
    name: 'look', world: true, title: 'What is seen first, and what to repair', script: 'eye.mjs',
    description: 'Look at a finished design as if from across the room: what pulls the eye first, what is faint, crowded, flat or level, and the one repair to make now. Any medium: HTML, SVG or a picture in the project folder, or a page served from this machine. Make the repair, then look again with it in `done`. Runs scripts/eye.mjs.',
    inputSchema: S.obj({
      design: S.str('A file relative to the project folder, or an http://localhost address.'), kind: S.str('What it is (default page).', { enum: ['page', 'app', 'tool', 'poster', 'banner', 'social', 'slide', 'document', 'pack', 'game', 'mark', 'still'] }),
      only: S.str('One part of the page, as a CSS selector.'), stops: S.str('For a picture: what must be first, second, last, as x,y,w,h in per cent, with semicolons between.'), done: S.arr('Repairs already made, by id.', { type: 'string' }, { maxItems: 18 }), full: S.bool('The whole page, not the first screen.'), dark: S.bool('As a reader with a dark theme sees it (default light).'), json: S.bool('Return data instead of text.'),
    }, ['design']),
    args: (a) => [...localPages([need(a, 'design')]), ...['kind', 'only', 'stops'].flatMap((k) => (has(a, k) ? [`--${k}`, noFlag(a[k], k)] : [])), ...(has(a, 'done') && a.done.length ? ['--done', noFlag(a.done.join(','), 'done')] : []), ...(a.full ? ['--full'] : []), ...(a.dark ? ['--dark'] : []), ...(a.json ? ['--json'] : [])],
    slow: () => 60_000,
    okCodes: { 1: 'Something stops it; it is listed.' },
  },
  {
    name: 'fix', title: 'Which repair answers this?', script: 'repair.mjs',
    description: 'The ladder of eighteen repairs, in the order to try them. for: what looks wrong in your own words; show: one repair in full; list: all. Runs scripts/repair.mjs.',
    inputSchema: S.obj({ action: S.str('What to do.', { enum: ['for', 'show', 'list'] }), input: S.str('for: what looks wrong. show: a repair id.'), medium: S.str('What is being repaired.', { enum: ['screen', 'poster', 'document', 'deck', 'logo', 'pack', 'game'] }), json: S.bool('Return data instead of text.') }, ['action']),
    args: (a) => [need(a, 'action'), ...(a.action === 'list' ? [] : [noFlag(need(a, 'input'), 'input')]), ...(has(a, 'medium') ? ['--medium', a.medium] : []), ...(a.json ? ['--json'] : [])],
    okCodes: { 1: 'No repair matches these words.' },
  },
  {
    name: 'next', writes: true, title: 'The one thing to do now', script: 'next.mjs',
    description: 'Run after every change to a page, an app screen or a poster in the project folder. It uses the page (every control, state and width, the keyboard, a dead server), measures it, looks at it from a distance, and says the one thing to do now, whether the last change made it better or worse, and which version was the best. Writes its pictures and versions to .second-nature/next. Runs scripts/next.mjs.',
    inputSchema: S.obj({ page: S.str('An HTML file or picture relative to the project folder.'), kind: S.str('What it is.', { enum: ['page', 'app', 'tool', 'poster', 'banner', 'social', 'slide', 'document', 'card', 'pack', 'mark'] }), all: S.bool('Everything found, not only the next thing.'), quick: S.bool('A shorter trial.'), json: S.bool('Return data instead of text.') }, ['page']),
    args: (a) => [confine(process.cwd(), need(a, 'page'), 'page'), ...(has(a, 'kind') ? ['--kind', a.kind] : []), ...(a.all ? ['--all'] : []), ...(a.quick ? ['--quick'] : []), ...(a.json ? ['--json'] : [])],
    okCodes: { 1: 'Something stops it; it is named.' }, slow: () => 170_000,
  },
  {
    name: 'try', title: 'Use the page', script: 'try.mjs',
    description: 'Presses every control of an HTML file in the project folder and walks the states it finds, at all widths, with large text, longer words, dark, by keyboard. Fills in and sends every form to a server it plays itself (takes it, refuses it, gone, hanging, slow). Lists what does nothing, what breaks and what is untrue. Nothing that could change something elsewhere leaves this machine. Writes nothing. Runs scripts/try.mjs.',
    inputSchema: S.obj({ page: S.str('An HTML file relative to the project folder.'), phone: S.bool('At 390 px, by touch.'), quick: S.bool('Only the first press, fewer widths.'), json: S.bool('Return data instead of text.') }, ['page']),
    args: (a) => [confine(process.cwd(), need(a, 'page'), 'page'), ...['phone', 'quick', 'json'].filter((k) => a[k]).map((k) => `--${k}`)],
    okCodes: { 1: 'Something does not work; it is listed.' }, slow: () => 150_000,
  },
  {
    name: 'states', title: 'Prove a flow before it is drawn', script: 'states.mjs',
    description: 'A user interface flow as a state machine in JSON (a part of what XState 5 reads). check: stuck and unreachable states, calls with no answer to failure, waits without end, states nobody described. paths: walks that use every arrow, as tests. gaps: states against events. draw: Mermaid text. list, new: flows to start from (load, save, pay, edit, remove, upload, signin, sync). Runs scripts/states.mjs.',
    inputSchema: S.obj({ action: S.str('What to do.', { enum: ['list', 'new', 'check', 'paths', 'gaps', 'draw'] }), input: S.str('new: the name of a flow. The others: the JSON file, relative to the project folder.'), sneak: S.bool('paths: also every event sent where it means nothing.'), json: S.bool('Return data instead of text.') }, ['action']),
    args: (a) => [need(a, 'action'), ...(a.action === 'list' ? [] : a.action === 'new' ? [noFlag(need(a, 'input'), 'input')] : [confine(process.cwd(), need(a, 'input'), 'input')]), ...(a.sneak && a.action === 'paths' ? ['--sneak'] : []), ...(a.json ? ['--json'] : [])],
    okCodes: { 1: 'Something in the flow must be fixed; it is listed.' },
  },
  {
    name: 'chains', title: 'Split a large application', script: 'chains.mjs',
    description: 'A plan (chains.json) of parts with contracts, owned files and checks. new: a plan to change, returned and not written. check: cycles, two owners of one file, needs nobody meets, and whether splitting pays at all. next: what can start, what is out of date and why. brief: everything one worker needs. data: what a data contract leaves undecided. Runs no checks and writes nothing. Runs scripts/chains.mjs.',
    inputSchema: S.obj({ action: S.str('What to do.', { enum: ['new', 'check', 'next', 'brief', 'data'] }), input: S.str('new: the name of the application. brief: the chain. data: the contract file, relative to the project folder.'), tasks: S.str('new: what people do with it, with commas between.'), plan: S.str('The plan, relative to the project folder (default chains.json).'), json: S.bool('Return data instead of text.') }, ['action']),
    args: (a) => [need(a, 'action'), ...(['new', 'brief'].includes(a.action) ? [noFlag(need(a, 'input'), 'input')] : a.action === 'data' ? [confine(process.cwd(), need(a, 'input'), 'input')] : []), ...(a.action === 'new' ? ['--tasks', noFlag(need(a, 'tasks'), 'tasks')] : []), ...(has(a, 'plan') ? ['--plan', confine(process.cwd(), a.plan, 'plan')] : []), ...(a.json ? ['--json'] : [])],
    okCodes: { 1: 'Something must be fixed or decided; it is listed.' },
  },
  {
    name: 'measure', title: 'Did it work?', script: 'measure.mjs',
    description: 'How to ask people, and how sure an answer is. plan: the question, how many people and what counts as yes, for a kind of work; rate 16/20; versus 11/20 18/20; prefer 21/30; times 34,41,52 66,71,90; need: how many people. Runs scripts/measure.mjs.',
    inputSchema: S.obj({ action: S.str('What to do.', { enum: ['plan', 'rate', 'versus', 'prefer', 'times', 'need'] }), values: S.arr('plan: a card id. rate, versus, prefer, times: the figures, one or two.', { type: 'string' }, { maxItems: 2 }), pass: S.int('rate: the pass line in per cent.', { minimum: 1, maximum: 100 }), margin: S.int('need: how many points either way is near enough.', { minimum: 1, maximum: 50 }), json: S.bool('Return data instead of text.') }, ['action']),
    args: (a) => [need(a, 'action'), ...(a.values || []).map((v) => noFlag(v, 'values')), ...['pass', 'margin'].flatMap((k) => (has(a, k) ? [`--${k}`, String(a[k])] : [])), ...(a.json ? ['--json'] : [])],
    okCodes: { 1: 'The pass line was missed, or cannot be told yet.' },
  },
  {
    name: 'rights', title: 'May we use this?', script: 'rights.mjs',
    description: 'Whose each font, picture, icon, sound and film in the project is, from what the files say about themselves and from RIGHTS.md. Names what nobody can account for. Writes nothing. Runs scripts/rights.mjs.',
    inputSchema: S.obj({ path: S.str('A folder or file relative to the project folder.'), json: S.bool('Return data instead of text.') }, ['path']),
    args: (a) => [confine(process.cwd(), need(a, 'path'), 'path'), ...(a.json ? ['--json'] : [])],
    okCodes: { 1: 'Something is not accounted for; it is listed.' },
  },
  {
    name: 'brand_check', title: 'Does this follow the brand?', script: 'brand.mjs',
    description: 'check: read a brand.json in the project folder and say what is missing, unreadable or past its end date. scan: hold pages or code in the project folder against it: old colours, faces and marks, stretched or crowded logos. Changes nothing. Runs scripts/brand.mjs.',
    inputSchema: S.obj({ action: S.str('What to do.', { enum: ['check', 'scan'] }), brand: S.str('The brand file, relative to the project folder.'), paths: S.arr('scan: pages or folders relative to the project folder.', { type: 'string' }, { maxItems: 20 }), json: S.bool('Return data instead of text.') }, ['action', 'brand']),
    args: (a) => [need(a, 'action'), ...(a.action === 'scan' ? [...localPages(need(a, 'paths')), '--brand', confine(process.cwd(), need(a, 'brand'), 'brand')] : [confine(process.cwd(), need(a, 'brand'), 'brand')]), ...(a.json ? ['--json'] : [])],
    slow: () => 120_000,
    okCodes: { 1: 'Something to fix; it is listed.' },
  },
  {
    name: 'host', title: 'Panels inside other programs', script: 'host.mjs',
    description: 'Facts for a panel, plug-in or window that lives in another program (Figma, VS Code, Chrome, Slack, Office, Shopify …): sizes, theme variables, why shops refuse it. Or check one in the project folder at every width and theme. Without a name it lists them. Runs scripts/host.mjs.',
    inputSchema: S.obj({ host: S.str('A host, such as figma-plugin.'), panel: S.str('A panel to check: an HTML or JSON file relative to the project folder.'), json: S.bool('Return data instead of text.') }),
    args: (a) => [...(has(a, 'panel') ? ['check', confine(process.cwd(), a.panel, 'panel'), ...(has(a, 'host') ? ['--host', noFlag(a.host, 'host')] : [])] : [has(a, 'host') ? noFlag(a.host, 'host') : 'list']), ...(a.json ? ['--json'] : [])],
    slow: () => 60_000,
    okCodes: { 1: 'Something to fix; it is listed.' },
  },
  {
    name: 'sign', title: 'Large signs and banners', script: 'sign.mjs',
    description: 'plan: how large the letters must be for a sign, shop board or banner at its real size and distance, how many words can be read, resolution, safe area, seams, wind and the law on languages. check: measure finished artwork in the project folder against that. Runs scripts/sign.mjs.',
    inputSchema: S.obj({
      action: S.str('What to do.', { enum: ['plan', 'check'] }), size: S.str('Width by height with a unit, such as 6x2m or 20x10ft.'), art: S.str('check: an SVG, HTML, picture or PDF file relative to the project folder.'), distance: S.str('How far away it is read, such as 40m.'), side: S.str('Across their path, or along it.', { enum: ['facing', 'on'] }),
      lanes: S.int('Side on: lanes to look across.', { minimum: 1, maximum: 12 }), setback: S.str('Side on: from the road edge, such as 3m.'), speed: S.str('Such as 50kmh.'), words: S.int('plan: how many words.', { minimum: 1, maximum: 200 }), scripts: S.arr('plan: tamil, english, hindi …', { type: 'string' }, { maxItems: 6 }), place: S.str('City or country, for the law on languages.'), json: S.bool('Return data instead of text.'),
    }, ['action', 'size']),
    args: (a) => [need(a, 'action'), ...(a.action === 'check' ? localPages([need(a, 'art')]) : []), ...['size', 'distance', 'side', 'setback', 'speed', 'place'].flatMap((k) => (has(a, k) ? [`--${k}`, noFlag(a[k], k)] : [])), ...['lanes', 'words'].flatMap((k) => (has(a, k) ? [`--${k}`, String(a[k])] : [])), ...(has(a, 'scripts') && a.scripts.length ? ['--scripts', noFlag(a.scripts.join(','), 'scripts')] : []), ...(a.json ? ['--json'] : [])],
    slow: () => 60_000,
    okCodes: { 1: 'Something to fix; it is listed.' },
  },
  {
    name: 'pdf_check', title: 'Is this PDF fit for its use?', script: 'pdf.mjs',
    description: 'Check a PDF in the project folder for the screen, for print or for people who use a screen reader: fonts, tags, titles, sizes, bleed, colours, links. Changes nothing. Runs scripts/pdf.mjs check.',
    inputSchema: S.obj({ file: S.str('A .pdf file relative to the project folder.'), for: S.arr('What it is for. Default: screen and access, and print when the file asks for it.', { type: 'string', enum: ['screen', 'print', 'access'] }, { maxItems: 3 }), json: S.bool('Return data instead of text.') }, ['file']),
    args: (a) => ['check', confine(process.cwd(), need(a, 'file'), 'file'), ...(has(a, 'for') && a.for.length ? ['--for', a.for.join(',')] : []), ...(a.json ? ['--json'] : [])],
    okCodes: { 1: 'Something to fix; it is listed.' },
  },
  {
    name: 'snippet', title: 'A hard part, worked out', script: 'snippet.mjs',
    description: 'Parts of pages and apps that are easy to get wrong, with every state solved: dialog, menu, search, table, sign-in, one-time code, upload, payment, prices, receipt and more. find by words, or show one: its code, its states and what it needs. Writes nothing. Runs scripts/snippet.mjs.',
    inputSchema: S.obj({ action: S.str('What to do.', { enum: ['list', 'find', 'show'] }), input: S.str('find: a few words. show: an id from the list.'), part: S.str('show: one part only.', { enum: ['head', 'html', 'css', 'js', 'text'] }), json: S.bool('Return data instead of text.') }, ['action']),
    args: (a) => [...(a.action === 'show' ? [] : [a.action]), ...(a.action === 'list' ? [] : [noFlag(need(a, 'input'), 'input')]), ...(a.action === 'show' && has(a, 'part') ? ['--part', a.part] : []), ...(a.json ? ['--json'] : [])],
    okCodes: { 1: 'Nothing fits these words.' },
  },
  {
    name: 'mail_check', title: 'Will this e-mail arrive whole?', script: 'mail.mjs',
    description: 'Read an HTML e-mail in the project folder before it is sent: what Gmail cuts, what Outlook drops, which words cannot be read when a phone turns the colours over, what is left with pictures off. Sends nothing. Runs scripts/mail.mjs.',
    inputSchema: S.obj({ file: S.str('An HTML file relative to the project folder.'), service: S.bool('A receipt or notice to one person, not mail to a list.'), json: S.bool('Return data instead of text.') }, ['file']),
    args: (a) => ['check', confine(process.cwd(), need(a, 'file'), 'file'), ...(a.service ? ['--service'] : []), ...(a.json ? ['--json'] : [])],
    okCodes: { 1: 'Something to fix; it is listed.' },
  },
  {
    name: 'icons', title: 'Icons that fit the typeface', script: 'icons.mjs',
    description: 'match: the line, size and gap an icon needs beside a typeface, and the open sets that have it. sets: open icon sets by words. meaning: the picture people expect for an idea, or that none works. check: is a folder of SVG icons one family, and does it hold small. Runs scripts/icons.mjs.',
    inputSchema: S.obj({ action: S.str('What to do.', { enum: ['match', 'sets', 'meaning', 'check'] }), input: S.str('match: a typeface. sets, meaning: words. check: a folder relative to the project folder.'), size: S.int('match: the size of the text; check: the smallest size of the icons, in pixels.', { minimum: 8, maximum: 200 }), json: S.bool('Return data instead of text.') }, ['action', 'input']),
    args: (a) => [need(a, 'action'), a.action === 'check' ? confine(process.cwd(), need(a, 'input'), 'input') : noFlag(need(a, 'input'), 'input'), ...(a.action === 'match' ? [String(a.size || 16)] : a.action === 'check' && has(a, 'size') ? ['--at', String(a.size)] : []), ...(a.json ? ['--json'] : [])],
    okCodes: { 1: 'Nothing fits, or something to fix; it is listed.' },
  },
  {
    name: 'writing_system', world: true, title: 'What a script needs', script: 'scripts.mjs',
    description: 'Tamil, Hindi, Bengali, Arabic, Urdu, Hebrew, Thai, Chinese, Japanese, Korean, Amharic, Greek, Cyrillic or Vietnamese: direction, line height, size beside Latin, bold, emphasis, line breaks, digits, faces and the usual mistakes. Or check a page in the project folder. Runs scripts/scripts.mjs.',
    inputSchema: S.obj({ language: S.str('A language or script.'), page: S.str('A page to check: an HTML file relative to the project folder, or an http://localhost address.'), json: S.bool('Return data instead of text.') }),
    args: (a) => [...(has(a, 'page') ? ['check', ...localPages([a.page])] : [noFlag(need(a, 'language'), 'language')]), ...(a.json ? ['--json'] : [])],
    slow: () => 60_000,
    okCodes: { 1: 'Something to fix; it is listed.' },
  },
  {
    name: 'gate', world: true, title: 'May this be shown?', script: 'gate.mjs',
    description: 'Open pages in a browser on this machine and stop the ones that should not be shown: measured faults first (contrast, names, targets, overflow and more), then sameness with the typical page. Files in the project folder, or a page served from this machine. Runs scripts/gate.mjs.',
    inputSchema: S.obj({
      pages: S.arr('HTML files relative to the project folder, or http://localhost addresses.', { type: 'string' }, { minItems: 1, maxItems: 6 }),
      reach: S.str('How strict to be about sameness (default ours).', { enum: ['finer', 'ours', 'memorable'] }),
      kind: S.str('A tool may be more conventional than a page; a poster has no controls to check.', { enum: ['page', 'tool', 'poster'] }),
      film: S.bool('Also film each page: movement joins the measured floor. About half a minute more a page.'),
      json: S.bool('Return data instead of text.'),
    }, ['pages']),
    args: (a) => [...localPages(need(a, 'pages')), ...(has(a, 'reach') ? ['--reach', a.reach] : []), ...(has(a, 'kind') ? ['--kind', a.kind] : []), ...(a.film ? ['--film'] : []), ...(a.json ? ['--json'] : [])],
    slow: (a) => (a.film ? 90_000 * a.pages.length : 20_000 * a.pages.length),
    okCodes: { 1: 'Nothing got through; the reasons are listed.' },
  },
  {
    name: 'logo', title: 'Design and test a logo', script: 'logo.mjs',
    description: 'Logo work. deal: five starting points that differ, for a kind of organisation; name: what the letters of a name offer; usual: shapes that belong to nobody; test: measure SVG marks at 16 px, in one colour, for likeness to usual shapes and to rivals, for drawing faults and balance. Drawing, lettering, sheets and the delivery kit write files: run scripts/logo.mjs for those. Runs scripts/logo.mjs.',
    inputSchema: S.obj({
      action: S.str('What to do.', { enum: ['deal', 'name', 'usual', 'test'] }),
      input: S.str('deal: the kind of organisation. name: the name.'),
      marks: S.arr('test: SVG files relative to the project folder.', { type: 'string' }, { minItems: 1, maxItems: 8 }),
      rivals: S.str('test: a folder of SVG marks, relative to the project folder.'),
      name: S.str('deal: the name, so that its letters are used.'),
      subject: S.str('deal: one true detail.'),
      words: S.str('name: words from the brief, with commas.'),
      seed: S.int('deal: five others.', { minimum: 1 }),
      json: S.bool('Return data instead of text.'),
    }, ['action']),
    args: (a) => [need(a, 'action'), ...(a.action === 'test' ? need(a, 'marks').map((m) => confine(process.cwd(), m, 'marks')) : a.action === 'usual' ? [] : [noFlag(need(a, 'input'), 'input')]), ...(has(a, 'rivals') ? ['--rivals', confine(process.cwd(), a.rivals, 'rivals')] : []), ...['name', 'subject', 'words', 'seed'].flatMap((k) => (has(a, k) ? [`--${k}`, String(noFlag(a[k], k))] : [])), ...(a.json ? ['--json'] : [])],
    okCodes: { 1: 'A mark has something to fix; it is listed.' },
  },
  {
    name: 'motion', title: 'Choose how it moves', script: 'motion.mjs',
    description: '144 pieces of motion and 50 kinds of work. find by place, material or action; for: the lead, support, tempo and budget for a kind of work; deal: a set to try with a less expected lead; show one; ease: a CSS linear() curve from overshoot and anticipation; list. Runs scripts/motion.mjs.',
    inputSchema: S.obj({
      action: S.str('What to do.', { enum: ['find', 'for', 'deal', 'show', 'ease', 'list'] }),
      input: S.str('Words, a kind of work, or a piece id.'),
      cost: S.str('find: no more than one level of cost.', { enum: ['low', 'medium', 'high'] }),
      subject: S.str('deal: what it is for, with one true detail.'),
      seed: S.int('deal: another set for the same subject.', { minimum: 1 }),
      ms: S.int('ease: time to arrive.', { minimum: 80, maximum: 6000 }),
      overshoot: S.int('ease: percent past the end.', { minimum: 0, maximum: 40 }),
      anticipate: S.int('ease: percent drawn back first.', { minimum: 0, maximum: 30 }),
      json: S.bool('Return data instead of text.'),
    }, ['action']),
    args: (a) => [need(a, 'action'), ...(has(a, 'input') ? [noFlag(a.input, 'input')] : []), ...['cost', 'subject', 'seed', 'ms', 'overshoot', 'anticipate'].flatMap((k) => (has(a, k) ? [`--${k}`, String(noFlag(a[k], k))] : [])), ...(a.json ? ['--json'] : [])],
    okCodes: { 1: 'Nothing fits.' },
  },
  {
    name: 'film', world: true, title: 'Does it move well?', script: 'film.mjs',
    description: 'Film a page in a browser on this machine: late frames while scrolling and under the pointer, script time, movement that never rests, what remains for people who asked for less motion, and usual habits. A file in the project folder, or a page served from this machine. Runs scripts/film.mjs.',
    inputSchema: S.obj({ page: S.str('An HTML file relative to the project folder, or an http://localhost address.'), press: S.str('A selector to press and film.'), phone: S.bool('At phone size, with touch.'), json: S.bool('Return data instead of text.') }, ['page']),
    args: (a) => [...localPages([need(a, 'page')]), ...(has(a, 'press') ? ['--press', noFlag(a.press, 'press')] : []), ...(a.phone ? ['--phone'] : []), ...(a.json ? ['--json'] : [])],
    slow: () => 100_000,
    okCodes: { 1: 'Something must be fixed; it is listed.' },
  },
  {
    name: 'mesh', title: 'Is this model ready to ship?', script: 'mesh.mjs',
    description: 'Check a GLB or glTF in the project folder: triangles, draw calls, texture memory, real size, missing normals or UVs, stretched and mirrored seams, against a budget for its use. Runs scripts/mesh.mjs.',
    inputSchema: S.obj({ model: S.str('A .glb or .gltf file relative to the project folder.'), for: S.str('Which budget it has to meet (default product).', { enum: ['hero', 'product', 'small', 'many'] }), json: S.bool('Return data instead of text.') }, ['model']),
    args: (a) => [confine(process.cwd(), need(a, 'model'), 'model'), ...(has(a, 'for') ? ['--for', a.for] : []), ...(a.json ? ['--json'] : [])],
    okCodes: { 1: 'It must be fixed first; the reasons are listed.' },
  },
  {
    name: 'real', title: 'A thing that has to look real', script: 'real.mjs',
    description: 'For anything that should look as if it were there, modelled or drawn. object: a sheet for a thing (its true size, mass and tipping angle, materials in numbers, edge radius, wear, the lamp set-up, the lens, and a scene to start from); known things by name, your own with size and material. material: one material as numbers and as the code of a tool. list: what is written down. check: a .glb or .gltf model, a .json list of materials or a .png render in the project folder, for what cannot be (brighter than snow, half a metal, glass without thickness, the wrong size, burnt whites, grain). It cannot say that a picture looks real. Runs scripts/real.mjs.',
    inputSchema: S.obj({ do: S.str('What to do.', { enum: ['object', 'material', 'list', 'light', 'check'] }), name: S.str('object: the thing. material: the material. list: materials or objects. light: a temperature in kelvin, such as 3200. check: the file, relative to the project folder.'), size: S.str('object: width x height x depth in mm, such as 120x260x120.'), of: S.str('object: what it is made of, such as porcelain.'), wall: S.num('object: wall thickness in mm, when hollow.'), shape: S.str('object: its plain shape.', { enum: ['cylinder', 'box', 'sphere'] }), as: S.str('material: the code of one tool.', { enum: ['trace', 'three', 'gltf', 'openpbr'] }), is: S.str('check: the thing a model is meant to be.'), json: S.bool('Return data instead of text.') }, ['do']),
    args: (a) => [need(a, 'do'), ...(a.do === 'check' ? [confine(process.cwd(), need(a, 'name'), 'name')] : has(a, 'name') ? [noFlag(a.name, 'name')] : []), ...(has(a, 'size') ? ['--size', noFlag(a.size, 'size')] : []), ...(has(a, 'of') ? ['--of', noFlag(a.of, 'of')] : []), ...(has(a, 'wall') ? ['--wall', String(Number(a.wall))] : []), ...(has(a, 'shape') ? ['--shape', a.shape] : []), ...(has(a, 'as') ? ['--as', a.as] : []), ...(has(a, 'is') ? ['--is', noFlag(a.is, 'is')] : []), ...(a.json ? ['--json'] : [])],
    okCodes: { 1: 'Something in it cannot be; the reasons are listed.' },
  },
  {
    name: 'distinct', world: true, title: 'How typical is this page?', script: 'distinct.mjs',
    description: 'Score a drawn page from 0 (its own) to 100 (typical) and name the choices that make it so. It measures sameness, not quality. Runs scripts/distinct.mjs.',
    inputSchema: S.obj({ page: S.str('An HTML file relative to the project folder, or an http://localhost address.'), json: S.bool('Return data instead of text.') }, ['page']),
    args: (a) => [...localPages([need(a, 'page')]), ...(a.json ? ['--json'] : [])],
  },
  {
    name: 'palettes', title: 'The palette library', script: 'palettes.mjs',
    description: '240 checked palettes. find by words or feeling; show one with CSS; for: a recipe by use case (poster, dashboard, menu, packaging and more); adapt: make any colours or a palette link usable; range, gradient, chart; themes lists the feelings. Runs scripts/palettes.mjs.',
    inputSchema: S.obj({
      action: S.str('What to do.', { enum: ['find', 'show', 'for', 'adapt', 'range', 'gradient', 'chart', 'themes'] }),
      input: S.str('Words, a palette id, a use case, colours, or for gradient two colours separated by a space.'),
      mode: S.str('find, adapt.', { enum: ['light', 'dark'] }),
      near: S.str(`find: closest to this colour. ${COLOUR}`),
      count: S.int('find, chart: how many.', { minimum: 1, maximum: 40 }),
      css: S.bool('show, adapt: custom properties for light and dark.'),
      json: S.bool('Return data instead of text.'),
    }, ['action']),
    args: (a) => [need(a, 'action'), ...(has(a, 'input') ? String(noFlag(a.input, 'input')).trim().split(/\s+/).map((w) => noFlag(w, 'input')) : []),
      ...['mode', 'near', 'count'].flatMap((k) => (has(a, k) ? [`--${k}`, String(noFlag(a[k], k))] : [])), ...(a.css ? ['--css'] : []), ...(a.json ? ['--json'] : [])],
  },
  {
    name: 'type', title: 'Typefaces and pairings', script: 'type.mjs',
    description: 'Open typefaces sorted by voice. pair: sets for a subject that differ from each other; find: faces for a quality; show: one set or face with its CSS; voices: the list. Runs scripts/type.mjs.',
    inputSchema: S.obj({
      action: S.str('What to do.', { enum: ['pair', 'find', 'show', 'voices'] }),
      input: S.str('The subject, a quality, or an id.'),
      count: S.int('How many.', { minimum: 1, maximum: 20 }),
      css: S.bool('show: ready to paste.'),
      json: S.bool('Return data instead of text.'),
    }, ['action']),
    args: (a) => [need(a, 'action'), ...(has(a, 'input') ? [noFlag(a.input, 'input')] : []), ...(has(a, 'count') ? ['--count', String(a.count)] : []), ...(a.css ? ['--css'] : []), ...(a.json ? ['--json'] : [])],
  },
  {
    name: 'swatches', writes: true, title: 'A palette as a drawing tool\'s own file', script: 'swatches.mjs',
    description: 'Write a palette as the file a drawing tool opens, into the project folder: .ase for Illustrator, Photoshop, InDesign and Affinity, .swatches for Procreate (30 colours at most), .xml for CorelDRAW, .gpl for GIMP, Inkscape and Krita. Colours as "name=#hex" or "#hex", or one of the library\'s own palettes by name. Each file is read back after it is written; none was opened in its application. Or read such a file. Runs scripts/swatches.mjs.',
    inputSchema: S.obj({ colours: S.arr('Colours as "name=#hex" or "#hex".', { type: 'string' }), palette: S.str('One of the library\'s own palettes, by name.'), tool: S.str('illustrator, photoshop, indesign, affinity, procreate, coreldraw, gimp, inkscape, krita, or all.'), name: S.str('The name of the palette in the tool.'), out: S.str('Where to write, relative to the project folder: a file for one tool, a folder for all.'), read: S.str('Instead: a palette file to read, relative to the project folder.'), json: S.bool('Return data instead of text.') }),
    args: (a) => (a.read ? ['read', confine(process.cwd(), a.read, 'read'), ...(a.json ? ['--json'] : [])] : [...(Array.isArray(a.colours) ? a.colours.map(String) : []), ...(a.palette ? ['--palette', String(a.palette)] : []), '--for', String(a.tool || 'all'), ...(a.name ? ['--name', String(a.name)] : []), ...(a.out ? ['--out', confine(process.cwd(), a.out, 'out')] : []), ...(a.json ? ['--json'] : [])]),
  },
  {
    name: 'job', writes: true, title: 'The record of one job, step by step', script: 'job.mjs',
    description: 'Keeps the record of one piece of design work in the project folder (.second-nature/job.json): eight steps (brief, context, directions, base, build, review, test, handover), each with what it decides, the gate that closes it and what serves it. status: where the job stands and what the open step needs. note: a decision and its reason. close: a step whose gate is met, with why, who agreed and files as proof. back: open a step again; later steps are marked to be looked at again and nothing is deleted. decide: one decision with its reason, what was dropped for it, and what the reason rests on (a measurement that can be run again, a file, a card or guide, the words of the person who asked; or a word alone, which the record then says). why: every decision that stands, to read. verify: goes through them and says which reasons still hold and whether each page is as it was last measured. log: every entry in order. Through this server sn start keeps no record; on the command line it writes its own decisions when a job begins. Runs scripts/job.mjs.',
    inputSchema: S.obj({ action: S.str('status, note, close, back, decide, why, verify or log.', { enum: ['status', 'note', 'close', 'back', 'decide', 'why', 'verify', 'log'] }), step: S.str('brief, context, directions, base, build, review, test or handover.'), why: S.str('note: the decision and its reason. close: how the gate was met. back: what changed. decide: the reason.'), what: S.str('decide: what was decided.'), not: S.arr('decide: what was dropped for it.', { type: 'string' }), said: S.str('decide: the words of the person who asked, where the reason is theirs.'), from: S.arr('decide: cards or guides of the library the reason leans on, such as poster or references/color.md.', { type: 'string' }), check: S.str('decide: a measurement that only reads, as it is run: "sn words index.html".'), run: S.bool('verify: run the measurements again (default true).'), by: S.str('Who agreed or asked.'), proof: S.arr('close: files relative to the project folder that show it.', { type: 'string' }), skip: S.str('close: why a step before this one stays open.'), json: S.bool('Return data instead of text.') }, ['action']),
    args: (a) => { const act = need(a, 'action'); if (act === 'status') return a.json ? ['--json'] : []; if (act === 'log' || act === 'why') return [act, ...(a.json ? ['--json'] : [])]; if (act === 'verify') return ['verify', ...(a.run === false ? ['--no-run'] : []), ...(a.json ? ['--json'] : [])]; const step = need(a, 'step'), why = need(a, 'why'), files = Array.isArray(a.proof) && a.proof.length ? a.proof.flatMap((p) => ['--proof', confine(process.cwd(), p, 'proof')]) : [];
      if (act === 'decide') return ['decide', step, noFlag(need(a, 'what'), 'what'), '--why', why, ...(Array.isArray(a.not) ? a.not.flatMap((x) => ['--not', noFlag(x, 'not')]) : []), ...(a.said ? ['--said', noFlag(a.said, 'said')] : []), ...(Array.isArray(a.from) ? a.from.flatMap((x) => ['--from', noFlag(x, 'from')]) : []), ...(a.check ? ['--check', noFlag(a.check, 'check')] : []), ...(a.by ? ['--by', String(a.by)] : []), ...files, ...(a.json ? ['--json'] : [])]; return [act, step, ...(act === 'note' ? [why] : ['--why', why]), ...(a.by ? ['--by', String(a.by)] : []), ...(a.skip ? ['--skip', String(a.skip)] : []), ...files, ...(a.json ? ['--json'] : [])]; },
  },
  {
    name: 'words', title: 'The words of a page, weighed', script: 'words.mjs',
    description: 'Open a page in the project folder as a visitor gets it and say how many words it gives them, what runs over its length (a heading, a button, a label, a sentence), what is said twice, what says nothing, and where too many choices stand in one row. It names what to cut and never rewrites. Needs a browser of the Chrome family. Runs scripts/words.mjs.',
    inputSchema: S.obj({ page: S.str('The page, relative to the project folder.'), phone: S.bool('Read it as a phone shows it.'), all: S.bool('Every finding, not the eight heaviest.'), json: S.bool('Return data instead of text.') }, ['page']),
    args: (a) => [confine(process.cwd(), need(a, 'page'), 'page'), ...(a.phone ? ['--phone'] : []), ...(a.all ? ['--all'] : []), ...(a.json ? ['--json'] : [])],
  },
  {
    name: 'typecheck', title: 'Typesetting faults', script: 'typecheck.mjs',
    description: 'Find wrong quotes and dashes, stretched or fake type, justified text without hyphenation and other typesetting faults in HTML, CSS and Markdown. Runs scripts/typecheck.mjs.',
    inputSchema: S.obj({ paths: S.arr('Files or folders relative to the project folder.', { type: 'string' }, { minItems: 1 }), json: S.bool('Return data instead of text.') }, ['paths']),
    args: (a) => {
      const paths = need(a, 'paths');
      if (!Array.isArray(paths) || !paths.length) throw invalid('"paths" must be a non-empty array.');
      return [...paths.map((p) => confine(process.cwd(), p, 'path')), ...(a.json ? ['--json'] : [])];
    },
    okCodes: { 1: 'Something was found.' },
  },
  {
    name: 'page', title: 'Margins and lines for a format', script: 'page.mjs',
    description: 'The shape of a page: margins, text block, lines and line length for a named format or a size such as 148x210mm or 1440x900px, with CSS. Runs scripts/page.mjs.',
    inputSchema: S.obj({
      format: S.str('A format such as a5, or a size with its unit.'),
      recipe: S.str('A named set of margins.'), size: S.num('Type size: pt on paper, px on screens.', { exclusiveMinimum: 0 }), leading: S.num('Line height in the same unit.', { exclusiveMinimum: 0 }),
      css: S.bool('Return CSS.'), json: S.bool('Return data instead of text.'),
    }, ['format']),
    args: (a) => [noFlag(need(a, 'format'), 'format'), ...['recipe', 'size', 'leading'].flatMap((k) => (has(a, k) ? [`--${k}`, String(noFlag(a[k], k))] : [])), ...(a.css ? ['--css'] : []), ...(a.json ? ['--json'] : [])],
  },
];

// ------------------------------------------------------------------ the library tools

const LIBRARY_TOOLS = [
  {
    name: 'skill_instructions', title: 'Second Nature: how to work',
    description: 'The Second Nature skill itself (SKILL.md): how to start, look, repair and judge any design work. Read it before designing or reviewing anything visual, on hosts without Agent Skills.',
    inputSchema: S.obj({}),
    run: () => {
      const text = readText(join(SKILL, 'SKILL.md'));
      return `${text}\n\n---\nServed by the second-nature MCP server. Files this mentions under references/, assets/ or scripts/ can be read with library_read (e.g. "references/color.md"), and the scripts run as tools: start, card, look, fix, measure, rights, brand_check, host, sign, pdf_check, gate, palette, tokens and the rest. Without a screen floor in mind, read "references/interface.md" first.`;
    },
  },
  {
    name: 'library_index', title: 'Library index',
    description: 'The map of the reference library (references/INDEX.md): which file answers which question. Read it, then open one file with library_read.',
    inputSchema: S.obj({}),
    run: () => readText(join(REFS, 'INDEX.md')),
  },
  {
    name: 'library_read', title: 'Read a library file',
    description: 'Read one file of the library. A bare path is under references/ ("color.md", "principles/INDEX.md"); a path starting "references/", "assets/" or "scripts/", or "SKILL.md", is from the skill folder. Each reference opens with a contents list: read only the sections you need.',
    inputSchema: S.obj({ path: S.str('Relative path, e.g. "color.md" or "references/screens/INDEX.md".') }, ['path']),
    run: (a) => {
      const file = libraryPath(need(a, 'path'));
      if (!existsSync(file)) throw new ToolError(`No such file: ${a.path}. Call library_index for the list.`);
      return readText(file);
    },
  },
  {
    name: 'library_search', title: 'Search the library',
    description: 'Case-insensitive text search across SKILL.md and every reference file. Returns path:line: text for each matching line.',
    inputSchema: S.obj({ query: S.str('Text to find (2 characters or more).', { minLength: 2 }), limit: S.int('Most lines to return (default 20, at most 200).', { minimum: 1, maximum: 200 }) }, ['query']),
    run: (a) => {
      const query = String(need(a, 'query')).toLowerCase();
      if (query.length < 2) throw invalid('"query" needs 2 characters or more.');
      const limit = Math.min(200, Math.max(1, Number(a.limit) || 20));
      const hits = [];
      for (const file of [join(SKILL, 'SKILL.md'), ...referenceFiles()]) {
        const lines = readFileSync(file, 'utf8').split(/\r?\n/);
        for (let i = 0; i < lines.length && hits.length < limit; i++) {
          if (lines[i].toLowerCase().includes(query)) hits.push(`${toPosix(relative(SKILL, file))}:${i + 1}: ${lines[i].trim().slice(0, 240)}`);
        }
        if (hits.length >= limit) break;
      }
      return hits.length ? hits.join('\n') : `No line contains "${a.query}". Try a shorter or different word, or library_index.`;
    },
  },
];

const TOOLS = [...LIBRARY_TOOLS, ...SCRIPT_TOOLS];

/** What a client may assume about a tool without reading its description. Nothing here deletes or overwrites. */
const annotationsOf = (t) => (t.writes
  ? { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: Boolean(t.world) }
  : { readOnlyHint: true, openWorldHint: Boolean(t.world) });

/** Output that was asked for as JSON is also handed over as data. */
function structured(args, stdout) {
  if (!args.json) return {};
  try { const data = JSON.parse(stdout); return data && typeof data === 'object' && !Array.isArray(data) ? { structuredContent: data } : {}; } catch { return {}; }
}

async function callTool(name, args = {}, { signal } = {}) {
  const tool = TOOLS.find((t) => t.name === name);
  if (!tool) throw invalid(`Unknown tool: ${name}`);
  if (args === null || typeof args !== 'object' || Array.isArray(args)) throw invalid('Tool arguments must be an object.');
  try {
    if (tool.run) return { content: [{ type: 'text', text: tool.run(args) }], isError: false };
    const argv = tool.args(args);
    const limit = Math.max(TIMEOUT_MS, tool.slow?.(args) ?? 0); // filming takes as long as it takes to watch
    const r = await runScript(tool.script, argv, limit, signal, Boolean(tool.writes));
    if (r.cancelled) return { content: [{ type: 'text', text: `${tool.script} was stopped.` }], isError: true };
    if (r.timedOut) return { content: [{ type: 'text', text: `${tool.script} did not finish within ${limit / 1000} s.` }], isError: true };
    const out = [r.stdout.trimEnd(), r.stderr.trim() && `stderr:\n${r.stderr.trim()}`].filter(Boolean).join('\n\n');
    if (r.code === 0) return { content: [{ type: 'text', text: out || '(no output)' }], ...structured(args, r.stdout), isError: false };
    const verdict = tool.okCodes?.[r.code];
    if (verdict) return { content: [{ type: 'text', text: `${out}\n\nExit status ${r.code}: ${verdict}` }], ...structured(args, r.stdout), isError: false };
    return { content: [{ type: 'text', text: `${tool.script} failed (exit status ${r.code ?? 'unknown'}). ${r.message}\n${out}`.trim() }], isError: true };
  } catch (error) {
    if (error instanceof RpcError) throw error;
    return { content: [{ type: 'text', text: error.message }], isError: true };
  }
}

// ------------------------------------------------------------------ prompts (the commands)

let COMMANDS = null;
function commands() {
  if (COMMANDS) return COMMANDS;
  COMMANDS = {};
  try {
    const cmds = require('../tools/build-commands.cjs');
    const target = {
      ...cmds.TARGETS.skills,
      sn: toPosix(SKILL),
      note: 'If you cannot run commands, use the tools of this MCP server instead: palette, contrast, tokens, effort, direction, spring, audit, improve and mark run the same scripts, and library_read opens any file named here.',
    };
    for (const [name, c] of Object.entries(cmds.commands)) {
      COMMANDS[name] = { description: c.description, hint: c.hint, render: (input) => `${cmds.expand(c.body, { ...target, args: input })}\n\n${target.note}` };
    }
  } catch (error) {
    log('commands unavailable:', error.message); // a copy without tools/ still serves tools and resources
  }
  return COMMANDS;
}

function listPrompts() {
  return Object.entries(commands()).map(([name, c]) => ({
    name, title: `Second Nature: ${name}`, description: c.description,
    arguments: [{ name: 'input', description: c.hint, required: false }],
  }));
}

function getPrompt(name, args = {}) {
  const c = commands()[name];
  if (!c) throw invalid(`Unknown prompt: ${name}`);
  const input = typeof args?.input === 'string' ? args.input : '';
  return { description: c.description, messages: [{ role: 'user', content: { type: 'text', text: c.render(input) } }] };
}

// ------------------------------------------------------------------ resources

function listResources() {
  return [
    { uri: 'sn://skill/SKILL.md', name: 'SKILL.md', title: 'Second Nature skill', description: 'The way of working: start, look, repair, judge.', mimeType: 'text/markdown' },
    ...referenceFiles().map((p) => {
      const rel = toPosix(relative(REFS, p));
      return { uri: `sn://references/${rel}`, name: rel, mimeType: 'text/markdown' };
    }),
  ];
}

function readResource(uri, modern = false) {
  if (typeof uri !== 'string') throw invalid('"uri" must be a string.');
  let file;
  try {
    if (uri === 'sn://skill/SKILL.md') file = join(SKILL, 'SKILL.md');
    else if (uri.startsWith('sn://references/')) file = confine(REFS, decodeURIComponent(uri.slice('sn://references/'.length)), 'uri');
    else throw new ToolError('Unknown resource.');
    if (!existsSync(file)) throw new ToolError('Unknown resource.');
    return { contents: [{ uri, mimeType: 'text/markdown', text: readText(file) }] };
  } catch (error) {
    if (error instanceof RpcError) throw error;
    throw new RpcError(modern ? -32602 : -32002, `Resource not found: ${uri}`, { uri, reason: error.message }); // the code changed with 2026-07-28
  }
}

// ------------------------------------------------------------------ dispatch

const CAPABILITIES = { tools: { listChanged: false }, prompts: { listChanged: false }, resources: { subscribe: false, listChanged: false } };

/** How long a client may keep what does not change while this copy is installed, and that it is the same for everybody. */
const KEEP = { ttlMs: 3_600_000, cacheScope: 'public' };

async function dispatch(method, params, { modern = false, signal } = {}) {
  const keep = (result) => (modern ? { ...result, ...KEEP } : result);
  switch (method) {
    case 'initialize': {
      const requested = params?.protocolVersion;
      const protocolVersion = LEGACY.includes(requested) ? requested : LEGACY[0];
      return { protocolVersion, capabilities: CAPABILITIES, serverInfo: SERVER_INFO, instructions: INSTRUCTIONS };
    }
    case 'server/discover':
      return keep({ supportedVersions: SUPPORTED, capabilities: CAPABILITIES, _meta: { 'io.modelcontextprotocol/serverInfo': SERVER_INFO }, instructions: INSTRUCTIONS });
    case 'ping': case 'logging/setLevel': // both left the protocol with 2026-07-28
      if (modern) throw new RpcError(-32601, `Method not found: ${method}`);
      return {};
    case 'tools/list': return keep({ tools: TOOLS.map((t) => ({ name: t.name, title: t.title, description: t.description, inputSchema: t.inputSchema, annotations: annotationsOf(t) })) });
    case 'tools/call': {
      if (!params || typeof params.name !== 'string') throw invalid('tools/call needs params.name.');
      return callTool(params.name, params.arguments ?? {}, { signal });
    }
    case 'prompts/list': return keep({ prompts: listPrompts() });
    case 'prompts/get': {
      if (!params || typeof params.name !== 'string') throw invalid('prompts/get needs params.name.');
      return getPrompt(params.name, params.arguments);
    }
    case 'resources/list': return keep({ resources: listResources() });
    case 'resources/templates/list': return keep({ resourceTemplates: [] });
    case 'resources/read': return keep(readResource(params?.uri, modern));
    case 'completion/complete': return { completion: { values: [], hasMore: false } };
    default: throw new RpcError(-32601, `Method not found: ${method}`);
  }
}

function send(message) { process.stdout.write(`${JSON.stringify(message)}\n`); }

/** Requests at work, by id, so that one can be stopped. */
const RUNNING = new Map();

async function handle(msg) {
  if (msg === null || typeof msg !== 'object' || Array.isArray(msg) || msg.jsonrpc !== '2.0') {
    send({ jsonrpc: '2.0', id: msg?.id ?? null, error: { code: -32600, message: 'Invalid request.' } });
    return;
  }
  const isRequest = Object.prototype.hasOwnProperty.call(msg, 'id') && msg.method !== undefined;
  if (!isRequest) { // notifications need no reply; a cancelled request stops its script and is not answered
    if (msg.method === 'notifications/cancelled') RUNNING.get(msg.params?.requestId)?.abort();
    return;
  }
  const { id, method, params } = msg;
  const version = params?._meta?.[META_VERSION];
  const modern = version !== undefined;
  try {
    if (modern && !SUPPORTED.includes(version)) throw new RpcError(-32022, `Unsupported protocol version: ${version}`, { supported: SUPPORTED, requested: version });
    if (typeof method !== 'string') throw new RpcError(-32600, 'Invalid request: method must be a string.');
    const stop = new AbortController(); RUNNING.set(id, stop);
    const result = await dispatch(method, params, { modern, signal: stop.signal });
    if (stop.signal.aborted) return;
    send({ jsonrpc: '2.0', id, result: modern ? { resultType: 'complete', ...result } : result });
  } catch (error) {
    if (error instanceof RpcError) send({ jsonrpc: '2.0', id, error: { code: error.code, message: error.message, ...(error.data !== undefined && { data: error.data }) } });
    else {
      log('internal error:', error.stack || error.message);
      send({ jsonrpc: '2.0', id, error: { code: -32603, message: 'Internal error.' } });
    }
  } finally { RUNNING.delete(id); }
}

// ------------------------------------------------------------------ stdio

function start() {
  if (!existsSync(join(SKILL, 'SKILL.md'))) log(`warning: no skill found at ${SKILL}`);
  let buffer = '';
  const pending = new Set();
  const track = (p) => { pending.add(p); p.finally(() => pending.delete(p)); };
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', (chunk) => {
    buffer += chunk;
    let nl;
    while ((nl = buffer.indexOf('\n')) >= 0) {
      const line = buffer.slice(0, nl).replace(/\r$/, '');
      buffer = buffer.slice(nl + 1);
      if (!line.trim()) continue;
      let msg;
      try { msg = JSON.parse(line); } catch {
        send({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error.' } });
        continue;
      }
      for (const m of Array.isArray(msg) ? msg : [msg]) track(handle(m));
    }
  });
  process.stdin.on('end', async () => {
    await Promise.allSettled([...pending]);
    process.exit(0);
  });
  log(`ready (version ${VERSION}, protocol ${SUPPORTED.join(', ')})`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) start();

export { TOOLS, dispatch, callTool, SKILL };
