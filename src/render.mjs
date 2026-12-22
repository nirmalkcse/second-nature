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
import { existsSync, statSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { execFile } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, resolve, dirname, basename, extname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { usageError, envError } from './core.mjs';
import { findBrowser, browserSearchPaths, cropPNG, NARROWEST } from '../skills/second-nature/scripts/browser.mjs';

export { findBrowser, browserSearchPaths };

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
    : [...common, `--window-size=${Math.max(NARROWEST, w)},${h}`, `--force-device-scale-factor=${s}`, `--screenshot=${target}`, url.href];
  return { browser, args, out: target, url: url.href, as, narrow: as === 'png' && w < NARROWEST ? { w, h, s } : null };
}

/**
 * Render with the local browser. Resolves to { out, bytes, ms }. A fresh, throwaway profile is used
 * so the person's own browser profile is never touched; it is removed afterwards.
 */
export function render(file, options = {}) {
  const plan = renderPlan(file, options);
  const profile = mkdtempSync(join(tmpdir(), 'sn-render-'));
  const args = [`--user-data-dir=${join(profile, 'run')}`, ...plan.args];
  if (plan.narrow) { // the page goes in a frame of the true width, and the picture is cropped to it
    const frame = join(profile, 'frame.html'), { w, h } = plan.narrow;
    writeFileSync(frame, `<!doctype html><meta charset="utf-8"><style>body{margin:0}iframe{border:0;display:block}</style><iframe width="${w}" height="${h}" src="${plan.url.replace(/&/g, '&amp;')}"></iframe>`);
    args[args.length - 1] = pathToFileURL(frame).href;
  }
  const started = Date.now();
  return new Promise((done, fail) => {
    execFile(plan.browser.path, args, { timeout: options.timeoutMs ?? 60_000, windowsHide: true }, (error) => {
      if (plan.narrow && existsSync(plan.out)) cropPNG(plan.out, Math.round(plan.narrow.w * plan.narrow.s));
      try { rmSync(profile, { recursive: true, force: true }); } catch { /* the browser may still hold a file for a moment */ }
      if (!existsSync(plan.out)) {
        return fail(envError(`${plan.browser.name} did not write ${plan.out}${error ? `: ${error.message.split('\n')[0]}` : ''}.`,
          'Run with SN_DEBUG=1 for detail; check the file opens in the browser by hand.', 'ERENDER'));
      }
      done({ out: plan.out, bytes: statSync(plan.out).size, ms: Date.now() - started, browser: plan.browser.name });
    });
  });
}
