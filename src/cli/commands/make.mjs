/**
 * sn format · sn canvas · sn new · sn init · sn render
 *
 * format text comes from scripts/format.mjs (describe, list, convert) through its run(); canvases
 * from its toSVG/toCSS. Everything that writes a file goes through write.mjs: dry run by default,
 * --yes to write, --force to replace.
 */
import { existsSync } from 'node:fs';
import { resolve, relative } from 'node:path';
import { usageError, envError } from '../../core.mjs';
import { applyPlan } from '../write.mjs';
import { table, withProgress } from '../term.mjs';

async function runFormat(ctx) {
  const { opts, positional, p } = ctx;
  const f = await import('../../formats.mjs');
  const m = await f.formatModule();
  if (opts.list) {
    const list = await f.formatList(positional[0]);
    if (ctx.json) return { data: { group: positional[0] ?? null, formats: list.map(({ id, name, group, width, height, unit, status }) => ({ id, name, group, width, height, unit, status })) } };
    if (m) return { text: m.run(['--list', ...(positional[0] ? [positional[0]] : [])], f.formatData()) };
    return { text: table(list.map((e) => [e.id, `${e.width} × ${e.height ?? '…'} ${e.unit}`, e.name]), { indent: 2 }) };
  }
  if (!positional.length) throw usageError('sn format needs an id or search words.', 'Examples: sn format a4 · sn format instagram story · sn format --list social');
  const query = positional.join(' ');
  if (opts.convert !== undefined) {
    if (opts.dpi !== undefined && !(opts.dpi > 0)) throw usageError('--dpi needs a positive number.');
    const c = await f.convertFormat(query, opts.convert, { dpi: opts.dpi });
    if (ctx.json) return { data: { id: c.id, unit: c.unit, dpi: c.convertedAt, width: c.width, height: c.height, bleed: c.bleed, safe: c.safe } };
    return { text: m.run([c.id, '--convert', opts.convert, ...(opts.dpi ? ['--dpi', String(opts.dpi)] : [])], f.formatData()) };
  }
  const { entry, others } = await f.format(query);
  if (ctx.json) return { data: { entry, others: others.slice(0, 12).map((e) => e.id) } };
  if (m) {
    const more = others.length ? `\n\n${p.dim(`Other matches: ${others.slice(0, 8).map((e) => e.id).join(', ')}${others.length > 8 ? `, and ${others.length - 8} more` : ''}`)}` : '';
    return { text: m.describe(entry) + more + `\n${p.dim(`sn canvas ${entry.id} --svg --guides for a canvas at this size`)}` };
  }
  return { text: table(Object.entries(entry).map(([k, v]) => [k, typeof v === 'object' ? JSON.stringify(v) : String(v)]), { indent: 2 }) };
}

async function runCanvas(ctx) {
  const { opts, positional } = ctx;
  if (!positional.length) throw usageError('sn canvas needs a format.', 'Example: sn canvas a4 --svg --guides');
  if (opts.svg && opts.css) throw usageError('Choose one of --svg or --css.');
  const as = opts.css ? 'css' : 'svg';
  const f = await import('../../formats.mjs');
  const { entry } = await f.format(positional.join(' '));
  const text = await f.canvas(entry.id, { as, bleed: Boolean(opts.bleed), guides: Boolean(opts.guides) });
  if (opts.out) {
    const plan = applyPlan([{ path: opts.out, content: text.endsWith('\n') ? text : `${text}\n` }], ctx, { title: `Canvas ${entry.id}` });
    return { data: { format: entry.id, as, ...plan }, text: plan.text };
  }
  return { data: { format: entry.id, as, [as]: text }, text: text.trimEnd() };
}

const quote = (s) => (/[\s"'&|<>^]/.test(s) ? `"${s}"` : s);
const clip = (s, n = 46) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

async function runNew(ctx) {
  const { opts, positional, extra, p } = ctx;
  const t = await import('../../templates.mjs');
  if (opts.list || !positional.length) {
    if (!positional.length && !opts.list) throw usageError('sn new needs a template.', 'List them with: sn new --list');
    const all = t.templates();
    if (!all.length) throw envError('This copy of Second Nature has no templates yet.', 'Update the package.', 'ENOTEMPLATES');
    const text = [p.bold('Templates'), '', table(all.map((x) => [x.id, p.dim(x.title)]), { indent: 2 }), '', p.dim('sn new <template> --fields to see what it takes')].join('\n');
    return { data: { templates: all.map(({ id, file, kind, title, editable }) => ({ id, file, kind, title, editable })) }, text };
  }
  const name = positional[0];
  if (opts.fields) {
    const { template, fields } = t.templateFields(name);
    const rows = Object.entries(fields).map(([k, f]) => [`--${k}`, p.dim(f.in), clip(Array.isArray(f.value) ? f.value.join(' | ') : String(f.value)), f.options ? p.dim(`one of ${f.options.join(', ')}`) : '']);
    return { data: { template, fields }, text: [`${p.bold(template)} fields`, '', table(rows, { indent: 2 }), '', p.dim('A list: repeat the flag (--address "One St" --address "Town") or join with | where the shell allows. A name that clashes with an option: --set name=value.')].join('\n') };
  }
  const values = { ...extra };
  for (const pair of opts.set || []) {
    const i = pair.indexOf('=');
    if (i < 1) throw usageError(`--set takes field=value (got "${pair}").`);
    const key = pair.slice(0, i);
    values[key] = key in values ? [].concat(values[key], pair.slice(i + 1)) : pair.slice(i + 1);
  }
  for (const [k, v] of Object.entries(values)) if (v === true) throw usageError(`--${k} needs a value.`);
  const filled = t.fillTemplate(name, values);
  if (opts.out) {
    const plan = applyPlan([{ path: opts.out, content: filled.html }], ctx, { title: `Template ${filled.template}` });
    const next = plan.dryRun ? '' : `\n${p.dim(`Open it in a browser to check, or: sn render ${quote(relative(ctx.cwd, resolve(opts.out)) || opts.out)} --pdf --yes`)}`;
    return { data: { template: filled.template, applied: filled.applied, ...plan }, text: plan.text + next };
  }
  return { data: { template: filled.template, applied: filled.applied, html: filled.html }, text: filled.html.trimEnd() };
}

async function runInit(ctx) {
  const { opts, p } = ctx;
  const { initPlan } = await import('../../theme.mjs');
  if (!opts.preset && !opts.accent && !opts.direction) throw usageError('sn init needs --preset, --accent or --direction.', 'Example: sn init --preset calm   (sn preset lists them)');
  const plan = initPlan({ dir: opts.dir ?? 'second-nature', with: opts.with || [], accent: opts.accent, direction: opts.direction, preset: opts.preset });
  const result = applyPlan(plan.items, ctx, { title: `Second Nature into ${relative(ctx.cwd, plan.dir) || '.'}` });
  const rel = (name) => `${(relative(ctx.cwd, plan.dir) || '.').split('\\').join('/')}/${name}`;
  const links = plan.items.map((i) => `<link rel="stylesheet" href="${rel(i.path.split(/[\\/]/).pop())}">`);
  const text = [result.text, '', p.bold('Then, in your HTML (this order)'), ...links.map((l) => `  ${l}`), '', p.dim('Or @import them in the same order. Change values in theme.css, never in tokens.css.')].join('\n');
  return { data: { dir: plan.dir, ...result, links }, text };
}

async function runRender(ctx) {
  const { opts, positional, p, depth } = ctx;
  if (!positional.length) throw usageError('sn render needs an HTML file.', 'Example: sn render card.html --pdf --yes');
  if (opts.pdf && opts.png) throw usageError('Choose one of --pdf or --png.');
  if (!opts.pdf && !opts.png) throw usageError('Say what to make: --pdf or --png.');
  const as = opts.png ? 'png' : 'pdf';
  const params = {};
  for (const pair of opts.param || []) {
    const i = pair.indexOf('=');
    if (i < 1) throw usageError(`--param takes key=value (got "${pair}").`);
    params[pair.slice(0, i)] = pair.slice(i + 1);
  }
  const r = await import('../../render.mjs');
  const plan = r.renderPlan(positional[0], { as, out: opts.out, width: opts.width ?? 1200, height: opts.height ?? 800, scale: opts.scale ?? 1, params });
  const exists = existsSync(plan.out);
  const dryRun = !opts.yes || Boolean(opts['dry-run']);
  const rel = relative(ctx.cwd, plan.out) || plan.out;
  if (dryRun) {
    return {
      data: { dryRun: true, browser: plan.browser, out: plan.out, url: plan.url, wouldOverwrite: exists },
      text: [`${p.bold('Dry run.')} Would render with ${plan.browser.name} (${plan.browser.path}):`, `  ${plan.url}`, `  → ${rel}${exists ? p.dim(opts.force ? '  (replaces the file)' : '  (exists: add --force to replace it)') : ''}`, p.dim('Add --yes to render.')].join('\n'),
    };
  }
  if (exists && !opts.force) throw usageError(`Refusing to overwrite ${rel}.`, 'Add --force to replace it, or choose another --out.');
  const done = await withProgress(`rendering with ${plan.browser.name}`, () => r.render(positional[0], { as, out: opts.out, width: opts.width ?? 1200, height: opts.height ?? 800, scale: opts.scale ?? 1, params }), { depth });
  return { data: { dryRun: false, ...done }, text: `${p.bold('Rendered')} ${rel}  ${p.dim(`${(done.bytes / 1024).toFixed(1)} kB in ${done.ms} ms with ${done.browser}`)}${as === 'pdf' ? `\n${p.dim('Browsers write RGB PDFs: convert to the printer\'s profile before a press run (references/media/print-production.md).')}` : ''}` };
}

export async function run(ctx) {
  switch (ctx.command.name) {
    case 'format': return runFormat(ctx);
    case 'canvas': return runCanvas(ctx);
    case 'new': return runNew(ctx);
    case 'init': return runInit(ctx);
    case 'render': return runRender(ctx);
    default: throw new Error(`make.mjs cannot run ${ctx.command.name}`);
  }
}

