/**
 * sn spring · sn effort
 *
 * spring: the curve is plotted here (braille, 8× a character grid); every platform's code comes from
 * scripts/spring.mjs unchanged. effort: text from scripts/effort.mjs; --json from its exported functions.
 */
import { usageError, runScriptSync } from '../../core.mjs';
import { spring, springCurve } from '../../motion.mjs';
import { plot } from '../term.mjs';

function springArgs(opts) {
  if (opts.tokens) return ['--tokens'];
  if (opts.preset) return ['--preset', opts.preset];
  if (opts.stiffness !== undefined) return ['--stiffness', String(opts.stiffness), ...(opts.damping !== undefined ? ['--damping', String(opts.damping)] : []), ...(opts.mass !== undefined ? ['--mass', String(opts.mass)] : [])];
  return [...(opts.duration !== undefined ? ['--duration', String(opts.duration)] : []), ...(opts.bounce !== undefined ? ['--bounce', String(opts.bounce)] : [])];
}

function runSpring(ctx) {
  const { opts, p } = ctx;
  if (opts.tokens) {
    const r = runScriptSync('spring.mjs', ['--tokens']);
    const tokens = Object.fromEntries([...r.stdout.matchAll(/(--sn-spring-[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2]]));
    return { data: { tokens }, text: r.stdout.trimEnd() };
  }
  const given = ['preset', 'stiffness', 'duration'].filter((k) => opts[k] !== undefined || (k === 'duration' && opts.bounce !== undefined));
  if (given.length > 1) throw usageError('Give one of --preset, --duration/--bounce or --stiffness/--damping.');
  if (opts.damping !== undefined && opts.stiffness === undefined) throw usageError('--damping goes with --stiffness.');
  const s = opts.preset ? spring(opts.preset)
    : opts.stiffness !== undefined ? spring({ stiffness: opts.stiffness, damping: opts.damping ?? 10, mass: opts.mass ?? 1 })
      : spring(opts.duration ?? 0.5, opts.bounce ?? 0);
  const samples = springCurve(s, { count: 240 });
  const data = {
    spring: { mass: s.mass, stiffness: s.stiffness, damping: s.damping, dampingRatio: s.dampingRatio, duration: s.duration, bounce: s.bounce },
    settleMs: s.settleMs, overshootPercent: s.overshoot, css: s.css, preset: opts.preset ?? null,
    samples: samples.filter((_, i) => i % 4 === 0),
  };
  if (ctx.json) return { data };
  const r = runScriptSync('spring.mjs', springArgs(opts));
  if (r.status !== 0) throw usageError((r.stderr || r.stdout).trim().split('\n')[0]);
  const lines = [];
  if (!opts['no-plot']) {
    const values = samples.map((x) => x.value);
    const hi = Math.max(1.12, Math.max(...values) + 0.04);
    const n = 10;
    const rows = plot(values, { cols: 56, rows: n, min: 0, max: hi, lines: [1], unicode: ctx.unicode });
    const per = ctx.unicode ? 4 : 1;
    const targetRow = Math.floor(Math.round((1 - 1 / hi) * (per * n - 1)) / per);
    const label = (i) => (i === targetRow ? '1.00' : i === rows.length - 1 ? '0.00' : '');
    lines.push('');
    rows.forEach((row, i) => lines.push(`  ${p.dim(label(i).padStart(5))} ${p.cyan(row)}`));
    lines.push(`  ${''.padStart(5)} ${p.dim(`0 ms${' '.repeat(44)}${String(s.settleMs).padStart(5)} ms`)}`);
    lines.push(`  ${''.padStart(5)} ${p.dim(`the dotted line is the target; ${s.overshoot > 0 ? `peaks ${s.overshoot}% past it` : 'never passes it'}`)}`);
  }
  lines.push(r.stdout.replace(/^\n/, '').trimEnd());
  return { data, text: lines.join('\n') };
}

function runEffort(ctx) {
  const { opts, positional } = ctx;
  const modes = ['compare', 'fitts', 'hick', 'steer'].filter((k) => opts[k]);
  if (modes.length > 1) throw usageError('Give one of --compare, --fitts, --hick or --steer.');
  const mode = modes[0] || 'sequence';
  const nums = (n) => {
    if (positional.length < n) throw usageError(`--${mode} needs ${n} number${n > 1 ? 's' : ''}.`, `See: sn help effort`);
    return positional.slice(0, n).map((v) => {
      const x = Number(v);
      if (!(x > 0)) throw usageError(`Expected a positive number, got "${v}".`);
      return x;
    });
  };
  let args;
  if (mode === 'sequence') {
    if (!positional.length) throw usageError('sn effort needs a sequence of operators.', 'Example: sn effort "M P B  M H K*12  M P B"   (K key, P point, B click, H reach, M think, T tap, S scroll, W<n> wait)');
    args = [positional.join(' ')];
  } else if (mode === 'compare') {
    if (positional.length !== 2) throw usageError('--compare needs two sequences.', 'Example: sn effort --compare "M P B M P B" "M K"');
    args = ['--compare', ...positional];
  } else if (mode === 'fitts') args = ['--fitts', ...nums(2).map(String), ...(opts.touch ? ['--touch'] : [])];
  else if (mode === 'hick') args = ['--hick', ...nums(1).map(String)];
  else args = ['--steer', ...nums(2).map(String)];
  return { args, mode };
}

async function effortData(mode, positional, opts) {
  const { klm, fitts, hick, steer } = await import('../../effort.mjs').then((m) => m.effort);
  try {
    if (mode === 'sequence') return klm(positional.join(' '));
    if (mode === 'compare') {
      const a = klm(positional[0]), b = klm(positional[1]);
      return { a, b, faster: a.seconds <= b.seconds ? 'a' : 'b', differenceSeconds: Math.abs(a.seconds - b.seconds) };
    }
    const n = positional.map(Number);
    if (mode === 'fitts') return fitts(n[0], n[1], opts.touch ? { a: 0.05, b: 0.12 } : undefined);
    if (mode === 'hick') return hick(n[0]);
    return steer(n[0], n[1]);
  } catch (e) {
    throw usageError(e.message);
  }
}

export async function run(ctx) {
  if (ctx.command.name === 'spring') return runSpring(ctx);
  const { args, mode } = runEffort(ctx);
  if (ctx.json) return { data: { mode, ...(await effortData(mode, ctx.positional, ctx.opts)) } };
  const r = runScriptSync('effort.mjs', args);
  if (r.status !== 0) throw usageError((r.stderr || r.stdout).trim().split('\n')[0]);
  return { text: r.stdout.trimEnd() };
}
