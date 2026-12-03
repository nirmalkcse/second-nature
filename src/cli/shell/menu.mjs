/**
 * second-nature · src/cli/shell/menu.mjs
 *
 * Modes and the slash-command menu. A mode is a working stance: it chooses which commands the menu
 * offers first and what the prompt suggests. Every command still runs in every mode.
 */
import { COMMANDS } from '../registry.mjs';
import { optional } from '../../core.mjs';

export const MODES = [
  {
    id: 'make', label: 'make', blurb: 'build things',
    commands: ['palette', 'tokens', 'preset', 'format', 'canvas', 'new', 'render', 'direction', 'spring', 'init', 'mark', 'effort'],
    tips: ['/palette #D11F41', '/format instagram story', '/spring --preset snappy', '/new print/business-card --fields', '/direction deal', '/canvas a5 --svg --guides'],
  },
  {
    id: 'review', label: 'review', blurb: 'check and fix',
    commands: ['improve', 'audit', 'review', 'figma-audit', 'contrast'],
    tips: ['/improve src/', '/contrast #6b7280 white', '/review --medium poster', '/audit src --strict'],
  },
  {
    id: 'library', label: 'library', blurb: 'ask the library',
    commands: ['library', 'principle'],
    tips: ['how should a sheet decide where to land', '/principle peak-end', 'dark mode contrast', '/library calendar date picker'],
  },
];

/** Workspace commands that are not sn commands. */
export const BUILTINS = [
  { name: 'help', summary: 'Shortcuts and how the workspace works', args: '' },
  { name: 'clear', summary: 'Clear the screen', args: '' },
  { name: 'mode', summary: 'Switch mode: make, review or library', args: '<make|review|library>' },
  { name: 'notices', summary: 'Everything the start screen folded away', args: '' },
  { name: 'exit', summary: 'Leave the workspace', args: '' },
];

/** Commands the workspace will not run inside itself, and why. */
export const OUTSIDE = { mcp: 'sn mcp talks to an agent host over stdin and stdout; run it from a plain terminal.', shell: 'You are already in the workspace.' };

const available = (c) => !c.requires || optional(...c.requires.split('/'));

/** Every entry the menu can show: sn commands (in this mode first) and the built-ins. */
export function entries(modeId) {
  const mode = MODES.find((m) => m.id === modeId) || MODES[0];
  const inMode = mode.commands.map((n) => COMMANDS.find((c) => c.name === n)).filter((c) => c && available(c));
  const rest = COMMANDS.filter((c) => !mode.commands.includes(c.name) && !OUTSIDE[c.name] && c.name !== 'help' && available(c));
  const shape = (c, primary) => ({ name: c.name, aliases: c.aliases || [], summary: c.summary, args: c.args || '', primary });
  return [...inMode.map((c) => shape(c, true)), ...BUILTINS.map((b) => ({ ...b, aliases: [], primary: false, builtin: true })), ...rest.map((c) => shape(c, false))];
}

/**
 * Fuzzy score of `query` against `name`: every query letter must appear in order. A prefix scores
 * highest, then a match at the start of a word, then consecutive letters. Null when it does not match.
 */
export function fuzzy(query, name) {
  const q = query.toLowerCase(), n = name.toLowerCase();
  if (!q) return 0;
  if (n.startsWith(q)) return 1000 - n.length;
  let score = 0, from = 0, run = 0;
  for (const ch of q) {
    const i = n.indexOf(ch, from);
    if (i < 0) return null;
    run = i === from ? run + 1 : 0;
    score += 10 + run * 5 + (i === 0 || n[i - 1] === '-' ? 15 : 0) - (i - from);
    from = i + 1;
  }
  return score;
}

/** The menu for what is typed after "/": matching entries, best first, in-mode commands ahead on ties. */
export function filterMenu(query, modeId, limit = 7) {
  const scored = [];
  for (const e of entries(modeId)) {
    const best = Math.max(...[e.name, ...e.aliases].map((n) => fuzzy(query, n) ?? -Infinity));
    if (best === -Infinity) continue;
    scored.push({ ...e, score: best + (e.primary ? 3 : 0) });
  }
  if (!query) return scored.filter((e) => e.primary || e.builtin).slice(0, limit);
  return scored.sort((a, b) => b.score - a.score).slice(0, limit);
}

/** The next mode after `id`. */
export const nextMode = (id) => MODES[(MODES.findIndex((m) => m.id === id) + 1) % MODES.length].id;
