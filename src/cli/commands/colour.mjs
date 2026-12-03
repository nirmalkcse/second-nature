/**
 * sn palette · sn contrast · sn tokens · sn preset
 *
 * The swatch views are drawn here from the API; raw text outputs (palette --css, every tokens format)
 * come from the scripts themselves, so the CLI and `node scripts/…` never disagree.
 */
import { palette, checkContrast, harmony, hex, SCHEMES, readColour } from '../../colour.mjs';
import { usageError, runScriptSync } from '../../core.mjs';
import { table } from '../term.mjs';
import { applyPlan } from '../write.mjs';
import { join } from 'node:path';

const need = (ctx, n, what) => {
  if (ctx.positional.length < n) throw usageError(`sn ${ctx.command.name} needs ${what}.`, `Example: ${ctx.command.examples[0]}`);
};

// Colour: four-cell chips under step numbers. No colour: the hex values, in the same columns.
function swatchRows(p, scales) {
  const cell = p.depth ? 4 : 8;
  const rows = [p.dim(`${' '.repeat(p.depth ? 10 : 11)}${Array.from({ length: 12 }, (_, i) => String(i + 1).padEnd(cell)).join('')}`)];
  for (const [name, s] of Object.entries(scales)) {
    for (const mode of ['light', 'dark']) {
      const label = mode === 'light' ? name.padEnd(8) : ''.padEnd(8);
      const chips = p.depth ? s[mode].map((h) => p.chip(h, 4)).join('') : s[mode].join(' ');
      rows.push(`${label} ${p.dim(mode[0].toUpperCase())}${p.depth ? '' : ' '}${chips}`);
    }
  }
  return rows;
}

function runPalette(ctx) {
  const { opts, p } = ctx;
  need(ctx, 1, 'a colour');
  const [input] = ctx.positional;
  if (opts.scheme) {
    if (!SCHEMES.includes(opts.scheme)) throw usageError(`Unknown scheme "${opts.scheme}".`, `Schemes: ${SCHEMES.join(', ')}.`);
    const colours = harmony(input, opts.scheme);
    const text = [
      `${p.bold(opts.scheme)} from ${hex(input)}  ${p.dim('(OKLCH hues, same lightness, chroma fitted to each hue)')}`,
      '',
      ...colours.map((c, i) => `  ${p.swatch(c, c, 12)}  ${i === 0 ? p.dim('the colour you gave') : ''}`),
      '',
      p.dim('In an interface, one of these is the accent. The others belong in illustration and charts.'),
    ].join('\n');
    return { data: { scheme: opts.scheme, from: hex(input), colours }, text };
  }
  if (opts['neutral-chroma'] !== undefined && !(opts['neutral-chroma'] >= 0 && opts['neutral-chroma'] <= 0.1)) {
    throw usageError('--neutral-chroma must be between 0 and 0.1 (0.004 to 0.02 is typical).');
  }
  const result = palette(input, { neutralChroma: opts['neutral-chroma'] ?? 0.012, status: !opts['no-status'], prefix: opts.prefix ?? 'sn' });
  const exit = result.ok ? 0 : 1;
  if (opts.css) {
    // The script prints the CSS and its checks; pass it through unchanged.
    const args = [input, ...(opts.prefix ? ['--prefix', opts.prefix] : []), ...(opts['neutral-chroma'] !== undefined ? ['--neutral-chroma', String(opts['neutral-chroma'])] : []), ...(opts['no-status'] ? ['--no-status'] : [])];
    const r = runScriptSync('palette.mjs', args);
    return { exit: r.status, data: { accent: result.accent, css: result.css, ok: result.ok }, text: r.stdout.trimEnd() };
  }
  const { scales, checks, onAccent, accent } = result;
  const c = readColour(input);
  const lines = [
    `${p.swatch(accent, `${accent}  Aa`, 18)}  ${p.bold('Palette')} ${p.dim(`oklch(${(c.l * 100).toFixed(1)}% ${c.c.toFixed(3)} ${c.h.toFixed(1)})`)}`,
    p.dim(`label on the solid accent: ${onAccent.light === '#ffffff' ? 'white' : 'black'} (light), ${onAccent.dark === '#ffffff' ? 'white' : 'black'} (dark)`),
    '',
    ...swatchRows(p, scales),
    '',
    p.bold('Checks'),
    table(checks.map((k) => [p.badge(k.pass ? 'pass' : k.advice ? 'note' : 'fail'), k.mode, k.what, `${k.ratio.toFixed(2)}:1`, p.dim(`needs ${k.need}`), p.dim(`Lc ${k.lc}`)]), { indent: 2, align: ['left', 'left', 'left', 'right'] }),
  ];
  for (const k of checks.filter((x) => !x.pass && x.advice)) lines.push(`  ${p.dim(`note: ${k.advice}`)}`);
  lines.push('', p.dim(`Steps: 1-2 backgrounds · 3-5 controls · 6-8 borders · 9-10 solid · 11-12 text.  sn palette "${input}" --css for the custom properties.`));
  return { exit, data: { accent, onAccent, scales, checks, ok: result.ok }, text: lines.join('\n') };
}

function runContrast(ctx) {
  const { opts, p } = ctx;
  need(ctx, 2, 'two colours: text, then background');
  const [fg, bg] = ctx.positional;
  const r = checkContrast(fg, bg);
  const min = opts.min ?? 4.5;
  if (!(min >= 1 && min <= 21)) throw usageError('--min must be a ratio from 1 to 21.');
  const exit = r.ratio >= min ? 0 : 1;
  const sample = p.depth ? p.bg(r.background, p.fg(r.text, '  Aa  The quick brown fox  ')) : '';
  const uses = [];
  if (r.passes.aaa) uses.push('body text (AAA)');
  else if (r.passes.text) uses.push('body text (AA)');
  else if (r.passes.largeText) uses.push('large text (18 pt, or 14 pt bold), icons and control edges only');
  else uses.push('decoration only: fails WCAG 2 for text and for interface parts');
  if (r.passes.text && Math.abs(r.apca) < 60) uses.push('reads weakly at small sizes (APCA below 60)');
  if (!r.passes.text && Math.abs(r.apca) >= 75) uses.push('reads better than its ratio suggests (a mid-tone pair WCAG 2 misjudges)');
  const text = [
    `${p.swatch(r.text, r.text, 10)} on ${p.swatch(r.background, r.background, 10)}   ${p.badge(r.level)}`,
    sample && `\n${sample}\n`,
    table([
      ['WCAG 2 ratio', p.bold(`${r.ratio.toFixed(2)} : 1`), p.dim(`needs ${min} for exit 0`)],
      ['APCA', `Lc ${r.apca}`, p.dim('|Lc| 75 body text, 60 large, 45 headlines and controls')],
      ['Good for', uses.join('; ')],
    ], { indent: 2 }),
  ].filter(Boolean).join('\n');
  return { exit, data: { ...r, min, pass: exit === 0 }, text };
}

// scripts/tokens.mjs owns the formats and their validation; this passes them through and owns only
// writing: --out goes through the same dry run and overwrite rules as every other command.
function runTokens(ctx) {
  const { opts } = ctx;
  const args = [];
  if (opts.scale) args.push('--scale', opts.scale);
  else {
    if (!opts.format) throw usageError('sn tokens needs --format (or --scale).', 'Example: sn tokens "#D11F41" --format css   (sn help tokens lists the formats)');
    if (opts.format !== 'resolver') { need(ctx, 1, 'a colour'); readColour(ctx.positional[0]); args.push(ctx.positional[0]); }
    args.push('--format', opts.format);
    for (const v of ['mode', 'prefix', 'package']) if (opts[v] !== undefined) args.push(`--${v}`, String(opts[v]));
    for (const f of ['srgb', 'hex', 'dtcg', 'no-status']) if (opts[f]) args.push(`--${f}`);
  }
  const r = runScriptSync('tokens.mjs', args);
  if (r.status !== 0) throw usageError((r.stderr || r.stdout).trim().split('\n')[0], 'See: sn help tokens');
  const output = r.stdout.trimEnd();
  if (/^Usage:/.test(output)) throw usageError('scripts/tokens.mjs did not get what it needs.', output.split('\n').slice(1).join(' ').replace(/\s+/g, ' ').trim());
  let parsed = null;
  if (/^[[{]/.test(output)) { try { parsed = JSON.parse(output); } catch { /* a text format */ } }
  const data = { format: opts.scale ? `scale:${opts.scale}` : opts.format, ...(parsed ? { tokens: parsed } : { text: output }) };
  if (opts.out) {
    // A files map (style-dictionary) goes under --out as a folder; anything else is one file.
    const isFiles = opts.format === 'style-dictionary' && parsed && !Array.isArray(parsed);
    const items = isFiles
      ? Object.entries(parsed).map(([path, content]) => ({ path: join(opts.out, path), content: typeof content === 'string' ? content : `${JSON.stringify(content, null, 2)}\n` }))
      : [{ path: opts.out, content: `${output}\n` }];
    const plan = applyPlan(items, ctx, { title: `Tokens (${data.format})` });
    return { data: { ...data, ...plan }, text: plan.text };
  }
  return { data, text: output };
}

async function runPreset(ctx) {
  const { opts, p } = ctx;
  const { presets, preset, theme } = await import('../../theme.mjs');
  const [name] = ctx.positional;
  if (!name) {
    const all = presets().map(preset);
    const text = [
      p.bold('Presets') + p.dim('  each sets accent, neutrals, type, radius, density, spring and motion'),
      '',
      table(all.map((x) => [p.swatch(x.accentHex, x.id, 11), x.inOneLine]), { indent: 2 }),
      '',
      p.dim('sn preset <name> for the details · sn init --preset <name> to use one'),
    ].join('\n');
    return { data: { presets: all }, text };
  }
  const x = preset(name);
  if (opts.css) {
    const css = theme({ preset: x.id });
    return { data: { preset: x.id, css }, text: css.trimEnd() };
  }
  const pal = palette(x.accent, { neutralChroma: x.neutralChroma });
  const text = [
    `${p.swatch(x.accentHex, `${x.name}`, 14)}  ${x.inOneLine}`,
    '',
    table([
      ['Accent', `${x.accentHex}  ${p.dim(x.accent)}`],
      ['Strategy', x.accentStrategy],
      ['Neutrals', `chroma ${x.neutralChroma}  ${pal.scales.neutral.light.slice(0, 12).map((h) => p.chip(h, 2)).join('')}`],
      ['Type', x.type.pairing],
      ['Radius', x.radius],
      ['Density', x.density],
      ['Spring', `${x.spring.preset}: duration ${x.spring.duration} s, bounce ${x.spring.bounce}, settles in about ${x.spring.settleMs} ms`],
      ['Motion', x.motion],
      ['Based on', `direction ${x.direction}  ${p.dim(`(sn direction show ${x.direction})`)}`],
      ['Contrast', pal.ok ? p.badge('pass') + p.dim(` every palette check, light and dark`) : p.badge('fail')],
    ], { indent: 2 }),
    '',
    `${p.bold('Why')}  ${x.rationale}`,
    '',
    p.dim(`sn preset ${x.id} --css > theme.css   ·   sn init --preset ${x.id}`),
  ].join('\n');
  return { data: { ...x, contrastOK: pal.ok }, text };
}

export async function run(ctx) {
  switch (ctx.command.name) {
    case 'palette': return runPalette(ctx);
    case 'contrast': return runContrast(ctx);
    case 'tokens': return runTokens(ctx);
    case 'preset': return runPreset(ctx);
    default: throw new Error(`colour.mjs cannot run ${ctx.command.name}`);
  }
}
