/**
 * second-nature · src/cli/shell/history.mjs
 *
 * Command history for the workspace. Kept in the user's config folder only: $SN_CONFIG_DIR when
 * set, else $XDG_CONFIG_HOME/second-nature, else %APPDATA%\second-nature on Windows, else
 * ~/.config/second-nature. Nothing is created until the first command runs; --no-history turns it
 * off entirely. At most 500 entries; a repeat of the last entry is not stored twice.
 */
import { existsSync, readFileSync, appendFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, dirname } from 'node:path';

const MAX = 500;

/** Where the history file lives (not created here). */
export function historyPath(env = process.env) {
  if (env.SN_CONFIG_DIR) return join(env.SN_CONFIG_DIR, 'history');
  if (env.XDG_CONFIG_HOME) return join(env.XDG_CONFIG_HOME, 'second-nature', 'history');
  if (process.platform === 'win32' && env.APPDATA) return join(env.APPDATA, 'second-nature', 'history');
  return join(homedir(), '.config', 'second-nature', 'history');
}

export class History {
  constructor({ enabled = true, env = process.env } = {}) {
    this.enabled = enabled;
    this.path = enabled ? historyPath(env) : null;
    this.items = [];
    if (this.path && existsSync(this.path)) {
      try { this.items = readFileSync(this.path, 'utf8').split('\n').filter(Boolean).slice(-MAX); } catch { this.items = []; }
    }
    this.index = this.items.length;
    this.draft = '';
  }
  /** Record a line that was run. */
  add(line) {
    const value = line.trim();
    this.index = this.items.length;
    if (!value || this.items[this.items.length - 1] === value) { this.index = this.items.length; return; }
    this.items.push(value);
    this.index = this.items.length;
    if (!this.path) return;
    try {
      mkdirSync(dirname(this.path), { recursive: true });
      if (this.items.length > MAX) { this.items = this.items.slice(-MAX); writeFileSync(this.path, `${this.items.join('\n')}\n`); }
      else appendFileSync(this.path, `${value.replace(/\n/g, ' ')}\n`);
    } catch { this.path = null; /* an unwritable config folder only loses history */ }
  }
  /** Step back (-1) or forward (+1) from the current line; returns the line to show. */
  step(delta, current) {
    if (this.index === this.items.length) this.draft = current;
    const next = Math.max(0, Math.min(this.items.length, this.index + delta));
    this.index = next;
    return next === this.items.length ? this.draft : this.items[next];
  }
}
