/**
 * second-nature · src/render.mjs
 *
 * Turn an HTML file into a PDF or a PNG with a Chromium-family browser already installed on this
 * machine (Chrome, Edge, Chromium, Brave), run headless. Nothing is downloaded, ever: when no
 * browser is found the call fails with a message saying where it looked.
 *
 *   findBrowser()                                     → { path, name } or null
 *   renderPlan('card.html', { as: 'pdf' })           → { browser, args, out }   (what would run)
 *   await render('card.html', { as: 'pdf' })          → { out, bytes, ms }
 *
 * SN_BROWSER (or CHROME_PATH) names a browser binary explicitly and wins over the search.
 * The page gets query parameters from `params`, so a template can be printed at another
 * format without editing it: { format: 'us', output: 'marks' }.
 */
import { existsSync, statSync, mkdtempSync, rmSync } from 'node:fs';
import { execFile } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, resolve, dirname, basename, extname, delimiter } from 'node:path';
import { pathToFileURL } from 'node:url';
import { usageError, envError } from './core.mjs';

function candidates() {
  const env = process.env;
  const list = [];
  if (process.platform === 'win32') {
    const roots = [env.PROGRAMFILES, env['PROGRAMFILES(X86)'], env.LOCALAPPDATA].filter(Boolean);
    for (const r of roots) {
      list.push(['Chrome', join(r, 'Google', 'Chrome', 'Application', 'chrome.exe')]);
      list.push(['Edge', join(r, 'Microsoft', 'Edge', 'Application', 'msedge.exe')]);
      list.push(['Chromium', join(r, 'Chromium', 'Application', 'chrome.exe')]);
      list.push(['Brave', join(r, 'BraveSoftware', 'Brave-Browser', 'Application', 'brave.exe')]);
    }
  } else if (process.platform === 'darwin') {
    for (const base of ['/Applications', join(env.HOME || '', 'Applications')]) {
      list.push(['Chrome', join(base, 'Google Chrome.app', 'Contents', 'MacOS', 'Google Chrome')]);
      list.push(['Edge', join(base, 'Microsoft Edge.app', 'Contents', 'MacOS', 'Microsoft Edge')]);
      list.push(['Chromium', join(base, 'Chromium.app', 'Contents', 'MacOS', 'Chromium')]);
      list.push(['Brave', join(base, 'Brave Browser.app', 'Contents', 'MacOS', 'Brave Browser')]);
    }
  }
  const names = [['Chrome', 'google-chrome'], ['Chrome', 'google-chrome-stable'], ['Chromium', 'chromium'], ['Chromium', 'chromium-browser'], ['Edge', 'microsoft-edge'], ['Edge', 'microsoft-edge-stable'], ['Brave', 'brave-browser']];
  for (const dir of (env.PATH || '').split(delimiter).filter(Boolean)) {
    for (const [name, bin] of names) list.push([name, join(dir, bin)]);
  }
  return list;
}

/** Where this module looks for a browser, in order. */
export function browserSearchPaths() {
  return candidates().map(([, p]) => p);
}

/** The first installed Chromium-family browser, or null. SN_BROWSER / CHROME_PATH win when set. */
export function findBrowser() {
  const explicit = process.env.SN_BROWSER || process.env.CHROME_PATH;
  if (explicit) return existsSync(explicit) ? { name: basename(explicit), path: explicit, from: 'SN_BROWSER' } : null;
  for (const [name, path] of candidates()) {
    try { if (existsSync(path) && statSync(path).isFile()) return { name, path, from: 'search' }; } catch { /* unreadable: skip */ }
  }
  return null;
}

/** The output path for an input and a kind: card.html → card.pdf beside it. */
export function defaultOut(file, as) {
  return join(dirname(resolve(file)), `${basename(file, extname(file))}.${as}`);
}

/**
 * What render() would run, without running it. Throws a usage error for a bad request and an
 * environment error when no browser is installed.
 */
export function renderPlan(file, { as = 'pdf', out, width = 1200, height = 800, scale = 1, params = {} } = {}) {
  if (!['pdf', 'png'].includes(as)) throw usageError(`Render as pdf or png, not "${as}".`);
  if (!file) throw usageError('Name an HTML file to render.', 'Example: sn render card.html --pdf');
  const input = resolve(file);
  if (!existsSync(input)) throw usageError(`No such file: ${file}`);
  if (!/\.(html?|svg)$/i.test(input)) throw usageError(`Render takes an .html or .svg file (got ${basename(input)}).`);
  const w = Number(width), h = Number(height), s = Number(scale);
  if (![w, h].every((n) => Number.isInteger(n) && n >= 16 && n <= 16384)) throw usageError('--width and --height must be whole numbers of pixels from 16 to 16384.');
  if (!(s > 0 && s <= 4)) throw usageError('--scale must be above 0 and at most 4.');
  const browser = findBrowser();
  if (!browser) {
    throw envError('No Chrome, Edge, Chromium or Brave found on this machine.',
      'Install one, or point SN_BROWSER at a browser binary. Nothing is downloaded automatically. Run sn doctor to see where it looked.', 'ENOBROWSER');
  }
  const url = pathToFileURL(input);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, String(v));
  const target = resolve(out || defaultOut(file, as));
  const common = ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--hide-scrollbars', '--allow-file-access-from-files'];
  const args = as === 'pdf'
    ? [...common, '--no-pdf-header-footer', '--print-to-pdf-no-header', `--print-to-pdf=${target}`, url.href]
    : [...common, `--window-size=${w},${h}`, `--force-device-scale-factor=${s}`, `--screenshot=${target}`, url.href];
  return { browser, args, out: target, url: url.href, as };
}

/**
 * Render with the local browser. Resolves to { out, bytes, ms }. A fresh, throwaway profile is used
 * so the person's own browser profile is never touched; it is removed afterwards.
 */
export function render(file, options = {}) {
  const plan = renderPlan(file, options);
  const profile = mkdtempSync(join(tmpdir(), 'sn-render-'));
  const args = [`--user-data-dir=${profile}`, ...plan.args];
  const started = Date.now();
  return new Promise((done, fail) => {
    execFile(plan.browser.path, args, { timeout: options.timeoutMs ?? 60_000, windowsHide: true }, (error) => {
      try { rmSync(profile, { recursive: true, force: true }); } catch { /* the browser may still hold a file for a moment */ }
      if (!existsSync(plan.out)) {
        return fail(envError(`${plan.browser.name} did not write ${plan.out}${error ? `: ${error.message.split('\n')[0]}` : ''}.`,
          'Run with SN_DEBUG=1 for detail; check the file opens in the browser by hand.', 'ERENDER'));
      }
      done({ out: plan.out, bytes: statSync(plan.out).size, ms: Date.now() - started, browser: plan.browser.name });
    });
  });
}
