/**
 * second-nature · src/cli/shell/index.mjs
 *
 * The sn workspace: what `sn` opens in an interactive terminal. A start screen, then a framed
 * prompt at the bottom of the terminal with a slash-command menu, three modes, history and a footer.
 * Output scrolls above the prompt like a log, so the terminal's own scrollback, search and copy keep
 * working. Built on node:readline keypress events and ANSI escapes only.
 *
 * Keys: / menu · ↑↓ history or menu · tab complete · enter run · shift+tab (or tab tab) mode ·
 * ? shortcuts · esc close · ctrl+a/e line ends · ctrl+u/w delete · ctrl+l clear · ctrl+c clear, twice exit.
 */
import { emitKeypressEvents } from 'node:readline';
import { colorDepth, painter, unicodeOK } from '../term.mjs';
import { findCommand } from '../registry.mjs';
import { Screen, box, BOX, fit, visible, wrap } from './frame.mjs';
import { detectProject, detectTheme, stackLine } from './detect.mjs';
import { startScreen, pickTip, notices as listNotices } from './start.mjs';
import { MODES, filterMenu, nextMode } from './menu.mjs';
import { History } from './history.mjs';
import { runLine } from './run.mjs';
import { findBrowser } from '../../render.mjs';

const SPIN_UNI = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'];
const SPIN_ASCII = ['|', '/', '-', '\\'];

export const SHORTCUTS = [
  ['/', 'commands'], ['shift+tab', 'switch mode (or tab tab)'],
  ['↑ ↓', 'history, or move in the menu'], ['tab', 'complete the command'],
  ['enter', 'run'], ['esc', 'close the menu'],
  ['ctrl+a  ctrl+e', 'start or end of line'], ['ctrl+u  ctrl+w', 'delete to start, delete a word'],
  ['ctrl+l', 'clear the screen'], ['ctrl+c', 'clear the line; twice to leave'],
  ['words', 'without a slash: search the library'], ['?', 'this list'],
];

function optionValue(argv, name) {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 ? argv[i + 1] : undefined;
}

/** Start the workspace. Resolves to an exit code when the person leaves. */
export async function runShell({ argv = [], input = process.stdin, output = process.stdout, env = process.env, cwd = process.cwd(), random = Math.random } = {}) {
  const depth = colorDepth({ env, stream: output, flag: argv.includes('--no-color') ? false : undefined });
  const p = painter(depth || 0);
  const unicode = unicodeOK(env) || Boolean(env.SN_UNICODE);
  const { theme } = detectTheme(optionValue(argv, 'theme'), env);
  const motion = !env.SN_REDUCED_MOTION && !env.NO_MOTION;
  const screen = new Screen(output);
  const history = new History({ enabled: !argv.includes('--no-history'), env });
  const project = detectProject(cwd);
  const stack = stackLine(project);
  const notes = listNotices({ project, history, browser: findBrowser() });
  const frameTone = theme === 'light' ? '#8a9099' : '#5b616b';

  const state = {
    buffer: '', cursor: 0, mode: 'make', menuIndex: 0, menuClosed: false, shortcuts: false,
    message: null, ctrlCAt: 0, tabAt: 0, busy: null, spin: 0, tipIndex: Math.floor(random() * 10),
  };

  const cols = () => screen.cols - 1;
  const mode = () => MODES.find((m) => m.id === state.mode);
  const menuQuery = () => (state.buffer.startsWith('/') && !/\s/.test(state.buffer) ? state.buffer.slice(1) : null);
  const menuItems = () => (menuQuery() === null || state.menuClosed ? [] : filterMenu(menuQuery(), state.mode));

  function placeholder() {
    const tips = mode().tips;
    const t = tips[state.tipIndex % tips.length];
    return state.mode === 'library' && !t.startsWith('/') ? `Ask the library: ${t}` : `Try ${t}`;
  }

  function argHint() {
    const m = state.buffer.match(/^\/([\w-]+)\s+$/);
    if (!m) return '';
    const c = findCommand(m[1]);
    if (!c) return '';
    const first = c.usage.split('\n')[0].replace(/^sn\s+[\w-]+\s*/, '');
    return first;
  }

  function footer() {
    const c = cols();
    const glyph = unicode ? '▸▸' : '>>';
    const modeText = `${p.bold(`${glyph} ${mode().label} mode`)} ${p.dim(`· ${mode().blurb} (shift+tab to switch)`)}`;
    const hints = p.dim('/ commands · ? shortcuts · ctrl+c exit');
    const right = p.dim(`${theme} terminal`);
    const name = p.bold(`${glyph} ${mode().label} mode`);
    const candidates = [
      [modeText, stack ? p.dim(stack) : '', hints],
      [modeText, hints],
      [`${name} ${p.dim('(shift+tab to switch)')}`, stack ? p.dim(stack) : '', hints],
      [`${name} ${p.dim('(shift+tab to switch)')}`, hints],
      [`${name} ${p.dim('(shift+tab)')}`, p.dim('/ commands · ? shortcuts')],
      [name, p.dim('? shortcuts')],
    ];
    // Drop the least useful parts first; keep the theme on the right while anything fits beside it.
    for (const parts of candidates) {
      const left = parts.filter(Boolean).join(p.dim('  ·  '));
      const gap = c - visible(left) - visible(right) - 2;
      if (gap >= 2) return ` ${left}${' '.repeat(gap)}${right}`;
    }
    for (const parts of candidates) {
      const left = parts.filter(Boolean).join(p.dim('  ·  '));
      if (visible(left) <= c - 1) return ` ${left}`;
    }
    return fit(` ${glyph} ${mode().label}`, c);
  }

  /** The live area, and where the text cursor goes in it. */
  function liveArea() {
    const c = cols();
    const inner = c - 4;
    const prefix = state.busy ? `${p.cyan((unicode ? SPIN_UNI : SPIN_ASCII)[state.spin % (unicode ? 10 : 4)])} ` : `${p.bold(unicode ? '›' : '>')} `;
    const room = inner - 2;
    let content, cursorCol;
    if (state.busy) {
      content = p.dim(`running ${state.busy}${state.busySlow ? '' : ''}`);
      cursorCol = null;
    } else if (!state.buffer) {
      content = p.dim(fit(placeholder(), room));
      cursorCol = 0;
    } else {
      const start = Math.max(0, state.cursor - room + 1);
      const shown = state.buffer.slice(start, start + room);
      const hint = argHint();
      content = shown + (hint && visible(shown) + 1 < room ? p.dim(fit(hint, room - visible(shown))) : '');
      cursorCol = state.cursor - start;
    }
    const lines = box([prefix + content], c, { style: unicode ? BOX.round : BOX.ascii, paint: (s) => p.fg(frameTone, s) });
    const cursor = cursorCol === null ? null : { row: 1, col: 4 + cursorCol };
    const items = menuItems();
    if (items.length) {
      state.menuIndex = Math.min(state.menuIndex, items.length - 1);
      const w = Math.max(...items.map((i) => i.name.length)) + 2;
      items.forEach((item, i) => {
        const on = i === state.menuIndex;
        const name = `/${item.name}`.padEnd(w + 1);
        const mark = on ? p.cyan(unicode ? '❯' : '>') : ' ';
        const label = on ? p.bold(name) : item.primary ? name : p.dim(name);
        lines.push(fit(`  ${mark} ${label} ${on ? item.summary : p.dim(item.summary)}`, c));
      });
      lines.push(p.dim(fit('    ↑↓ choose · tab complete · enter run · esc close', c)));
    } else if (state.shortcuts) {
      const half = Math.ceil(SHORTCUTS.length / 2);
      const wide = c >= 90;
      const rows = wide ? SHORTCUTS.slice(0, half).map((s, i) => [s, SHORTCUTS[half + i]]) : SHORTCUTS.map((s) => [s]);
      for (const r of rows) lines.push(fit(r.filter(Boolean).map(([k, d]) => `  ${p.bold(k.padEnd(15))} ${p.dim(d.padEnd(30))}`).join(''), c));
    }
    if (state.message) lines.push(fit(`  ${state.message}`, c));
    lines.push(footer());
    return { lines, cursor };
  }

  const draw = () => { const { lines, cursor } = liveArea(); screen.draw(lines, cursor); };

  async function reveal(lines) {
    if (!motion) { screen.print(lines); return; }
    const delay = Math.min(16, Math.floor(280 / Math.max(1, lines.length)));
    for (const line of lines) {
      screen.print([line]);
      await new Promise((r) => setTimeout(r, delay));
    }
  }

  const startLines = () => startScreen({ p, cols: cols(), cwd, project, tip: pickTip(random), notices: notes });

  let finish;
  const done = new Promise((r) => { finish = r; });
  let closed = false;

  function cleanup() {
    if (closed) return;
    closed = true;
    input.removeListener('keypress', onKey);
    output.removeListener?.('resize', onResize);
    process.removeListener('exit', restore);
    try { input.setRawMode?.(false); } catch { /* a closed terminal */ }
    input.pause?.();
  }
  function restore() { try { output.write('\x1b[?25h'); input.setRawMode?.(false); } catch { /* exiting anyway */ } }
  function leave(code = 0) {
    screen.release([p.dim('  see you soon · sn help lists every command')]);
    cleanup();
    finish(code);
  }

  async function run(line) {
    const trimmed = line.trim();
    state.buffer = ''; state.cursor = 0; state.menuClosed = false; state.shortcuts = false; state.message = null;
    if (!trimmed) { draw(); return; }
    history.add(trimmed);
    screen.print([fit(`${p.dim(unicode ? '›' : '>')} ${trimmed}`, cols())]);
    state.busy = trimmed.split(/\s+/)[0];
    let spinner = null;
    const slow = setTimeout(() => {
      draw();
      spinner = setInterval(() => { state.spin++; draw(); }, 90);
    }, 400);
    let result;
    try { result = await runLine(trimmed, { cols: cols(), p, unicode, cwd }); } finally {
      clearTimeout(slow);
      if (spinner) clearInterval(spinner);
      state.busy = null;
    }
    if (result.builtin) return builtin(result.builtin, result.args);
    screen.print([...result.lines, '']);
    state.tipIndex++;
    draw();
  }

  function builtin(name, args) {
    if (name === 'exit') return leave(0);
    if (name === 'clear') { screen.clear(); screen.print(startLines()); draw(); return; }
    if (name === 'mode') {
      const m = MODES.find((x) => x.id === args[0]);
      if (m) state.mode = m.id;
      else screen.print([`${p.red('✕')} Modes: ${MODES.map((x) => x.id).join(', ')}.`, '']);
      draw(); return;
    }
    if (name === 'notices') {
      screen.print([p.bold('Notices'), ...notes.flatMap((n) => wrap(n, cols(), '  ')), '']);
      draw(); return;
    }
    // help
    const c = cols();
    screen.print([
      p.bold('The workspace'),
      ...wrap('Type / for commands, or plain words to search the library. Modes change what the menu offers first; every command works in every mode. Output stays in your terminal scrollback.', c, '  '),
      '',
      ...SHORTCUTS.map(([k, d]) => fit(`  ${p.bold(k.padEnd(16))} ${d}`, c)),
      '',
    ]);
    draw();
  }

  function insert(text) {
    state.buffer = state.buffer.slice(0, state.cursor) + text + state.buffer.slice(state.cursor);
    state.cursor += text.length;
    state.menuIndex = 0; state.menuClosed = false; state.shortcuts = false; state.message = null;
  }

  function complete() {
    const items = menuItems();
    if (!items.length) return false;
    const item = items[state.menuIndex];
    state.buffer = `/${item.name}${item.args ? ' ' : ''}`;
    state.cursor = state.buffer.length;
    state.menuClosed = true;
    return item;
  }

  function onKey(str, key = {}) {
    if (closed) return;
    try {
      if (state.busy) return;
      const name = key.name;
      if (key.ctrl && name === 'c') {
        if (state.buffer) { state.buffer = ''; state.cursor = 0; state.message = null; state.ctrlCAt = 0; draw(); return; }
        const now = Date.now();
        if (now - state.ctrlCAt < 2000) return leave(0);
        state.ctrlCAt = now; state.message = p.dim('press ctrl+c again to leave'); draw(); return;
      }
      if (key.ctrl && name === 'd') { if (!state.buffer) return leave(0); return; }
      state.ctrlCAt = 0;
      if (key.ctrl && name === 'l') { screen.clear(); screen.print(startLines()); draw(); return; }
      if (name === 'tab' && key.shift) { state.mode = nextMode(state.mode); state.menuIndex = 0; state.tipIndex++; draw(); return; }
      if (name === 'tab') {
        if (complete()) { draw(); return; }
        const now = Date.now();
        if (!state.buffer && now - state.tabAt < 450) { state.mode = nextMode(state.mode); state.tabAt = 0; state.tipIndex++; draw(); return; }
        state.tabAt = now; return;
      }
      if (name === 'return' || name === 'enter') {
        const items = menuItems();
        if (items.length) {
          const item = complete();
          if (item && /</.test(item.args || '')) { draw(); return; }
        }
        run(state.buffer).catch((err) => { screen.print([`${p.red('✕')} ${err.message}`]); draw(); });
        return;
      }
      if (name === 'escape') { state.menuClosed = true; state.shortcuts = false; state.message = null; draw(); return; }
      if (name === 'up' || name === 'down') {
        const items = menuItems();
        if (items.length) state.menuIndex = (state.menuIndex + (name === 'up' ? items.length - 1 : 1)) % items.length;
        else { state.buffer = history.step(name === 'up' ? -1 : 1, state.buffer); state.cursor = state.buffer.length; state.menuClosed = true; }
        draw(); return;
      }
      if (name === 'left') { state.cursor = Math.max(0, state.cursor - 1); draw(); return; }
      if (name === 'right') { state.cursor = Math.min(state.buffer.length, state.cursor + 1); draw(); return; }
      if (name === 'home' || (key.ctrl && name === 'a')) { state.cursor = 0; draw(); return; }
      if (name === 'end' || (key.ctrl && name === 'e')) { state.cursor = state.buffer.length; draw(); return; }
      if (name === 'backspace') {
        if (state.cursor > 0) { state.buffer = state.buffer.slice(0, state.cursor - 1) + state.buffer.slice(state.cursor); state.cursor--; state.menuClosed = false; state.menuIndex = 0; }
        draw(); return;
      }
      if (name === 'delete') { state.buffer = state.buffer.slice(0, state.cursor) + state.buffer.slice(state.cursor + 1); draw(); return; }
      if (key.ctrl && name === 'u') { state.buffer = state.buffer.slice(state.cursor); state.cursor = 0; draw(); return; }
      if (key.ctrl && name === 'w') {
        const before = state.buffer.slice(0, state.cursor).replace(/\S+\s*$/, '');
        state.buffer = before + state.buffer.slice(state.cursor); state.cursor = before.length; draw(); return;
      }
      if (str === '?' && !state.buffer) { state.shortcuts = !state.shortcuts; draw(); return; }
      if (key.ctrl || key.meta) return;
      if (typeof str === 'string' && str.length && !/[\x00-\x1f\x7f]/.test(str)) { insert(str); draw(); }
    } catch (err) {
      restore();
      screen.print([`${p.red('✕')} ${err.message}`]);
      draw();
    }
  }

  function onResize() {
    screen.clear();
    screen.print(startLines());
    draw();
  }

  process.on('exit', restore);
  emitKeypressEvents(input);
  try { input.setRawMode?.(true); } catch { /* not a terminal after all */ }
  input.on('keypress', onKey);
  output.on?.('resize', onResize);
  input.resume?.();

  try {
    await reveal(startLines());
    draw();
  } catch (err) {
    restore();
    cleanup();
    throw err;
  }
  return done;
}
