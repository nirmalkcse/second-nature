/**
 * second-nature · src/cli/shell/views.mjs
 *
 * How the workspace draws a command's JSON result. Each view takes (data, cols, p, options) and
 * returns lines no wider than `cols`. Colour is never the only signal: every swatch, badge and
 * box also carries a word, a number or a legend. Commands without a view print their own text.
 */
import { fit, wrap, visible, padTo } from './frame.mjs';
import { plot, table } from '../term.mjs';

const SEVERITY = [
  ['trust', 'Breaks trust', 'fail'],
  ['cheap', 'Feels cheap', 'note'],
  ['polish', 'Polish', 'pass'],
  ['generic', 'Looks generic', 'pass'],
];
const level = (r) => (r >= 7 ? 'AAA' : r >= 4.5 ? 'AA' : r >= 3 ? 'AA large' : 'fails');

/* ── palette ─────────────────────────────────────────────────────────── */
export function palette(d, cols, p) {
  const w = Math.max(2, Math.min(6, Math.floor((cols - 12) / 12)));
  const out = [];
  const sample = p.depth ? `${p.bg(d.scales.accent.light[8], p.fg(d.onAccent.light, '  Aa  '))} ${p.bg(d.scales.neutral.light[0], p.fg(d.scales.accent.light[10], ' accent text '))} ${p.bg(d.scales.neutral.dark[0], p.fg(d.scales.accent.dark[10], ' in dark '))}` : '';
  out.push(`${p.swatch(d.accent, d.accent, 10)}  ${p.bold('Palette')}  ${sample}`, '');
  out.push(p.dim(`${' '.repeat(10)}${Array.from({ length: 12 }, (_, i) => String(i + 1).padEnd(w)).join('')}`));
  for (const [name, s] of Object.entries(d.scales)) {
    for (const mode of ['light', 'dark']) {
      const label = (mode === 'light' ? name : '').padEnd(8);
      const chips = p.depth ? s[mode].map((h) => p.chip(h, w)).join('') : s[mode].map((h) => h.slice(1, 1 + w).padEnd(w)).join('');
      out.push(`${label} ${p.dim(mode === 'light' ? 'L' : 'D')}${chips}`);
    }
  }
  out.push('', p.dim('1-2 backgrounds · 3-5 controls · 6-8 borders · 9-10 solid · 11-12 text'), '');
  const text = d.checks.filter((c) => !/shape|border/.test(c.what));
  const rows = text.map((c) => [p.badge(level(c.ratio)), c.mode, `${c.ratio.toFixed(2)}:1`, c.what.replace(/ \(.*?\)/g, '')]);
  out.push(...table(rows, { indent: 2, align: ['left', 'left', 'right'] }).split('\n'));
  const other = d.checks.filter((c) => /shape|border/.test(c.what));
  out.push(...other.map((c) => `  ${p.badge(c.pass ? 'pass' : 'note')}  ${c.mode.padEnd(5)}  ${c.ratio.toFixed(2)}:1  ${c.what.replace(/ \(.*?\)/g, '')}`));
  out.push('', d.ok ? p.dim('Every check passes. /palette <colour> --css for the custom properties.') : `${p.badge('fail')} a check fails: choose a darker or lighter accent.`);
  return out.map((l) => fit(l, cols));
}

/* ── contrast ────────────────────────────────────────────────────────── */
export function contrast(d, cols, p) {
  const w = Math.min(cols - 4, 56);
  const words = 'Aa  The quick brown fox';
  const left = Math.floor((w - words.length) / 2);
  const mid = ' '.repeat(Math.max(0, left)) + words + ' '.repeat(Math.max(0, w - left - words.length));
  const block = p.depth
    ? [p.bg(d.background, ' '.repeat(w)), p.bg(d.background, p.fg(d.text, p.bold(mid))), p.bg(d.background, ' '.repeat(w))]
    : [`${d.text} on ${d.background}`];
  const uses = d.passes.aaa ? 'body text, AAA' : d.passes.text ? 'body text, AA' : d.passes.largeText ? 'large text (18 pt, 14 pt bold), icons and control edges' : 'decoration only';
  return [
    ...block.map((l) => `  ${l}`),
    '',
    `  ${p.bold(`${d.ratio.toFixed(2)} : 1`)}   ${p.badge(d.level)}   ${p.dim(`APCA Lc ${d.apca}`)}   ${p.dim(`${d.text} on ${d.background}`)}`,
    `  ${p.dim('good for')} ${uses}`,
  ].map((l) => fit(l, cols));
}

/* ── spring ──────────────────────────────────────────────────────────── */
export function spring(d, cols, p, { unicode = true } = {}) {
  const values = d.samples.map((s) => s.value);
  const hi = Math.max(1.12, Math.max(...values) + 0.04);
  const plotCols = Math.max(20, Math.min(cols - 12, 64));
  const rows = plot(values, { cols: plotCols, rows: 8, min: 0, max: hi, lines: [1], unicode });
  const s = d.spring;
  return [
    ...rows.map((r, i) => `  ${p.dim(i === rows.length - 1 ? '0.00' : '    ')} ${p.cyan(r)}`),
    `       ${p.dim(`0 ms${' '.repeat(Math.max(1, plotCols - 12))}${String(d.settleMs).padStart(4)} ms`)}`,
    '',
    `  ${p.bold(`duration ${+s.duration.toFixed(3)} s · bounce ${+s.bounce.toFixed(2)}`)}   ${p.dim(`settles in ${d.settleMs} ms · ${d.overshootPercent > 0 ? `peaks ${d.overshootPercent}% past the target` : 'never passes the target'}`)}`,
    `  ${p.dim('stiffness')} ${+s.stiffness.toFixed(1)}  ${p.dim('damping')} ${+s.damping.toFixed(1)}  ${p.dim('ratio')} ${+s.dampingRatio.toFixed(2)}`,
    `  ${p.dim('css')} transition: transform ${d.css.durationMs}ms ${d.css.easing.slice(0, Math.max(10, cols - 46))}${d.css.easing.length > cols - 46 ? '…' : ''}`,
  ].map((l) => fit(l, cols));
}

/* ── format ──────────────────────────────────────────────────────────── */
const sides = (v) => (v == null ? null : typeof v === 'number' ? { top: v, right: v, bottom: v, left: v } : { top: v.top || 0, right: v.right || 0, bottom: v.bottom || 0, left: v.left || 0 });
const edge = (v) => { const e = sides(v); return e ? Math.max(e.top, e.right, e.bottom, e.left) : 0; };
const sideWords = (v, unit) => { const e = sides(v); if (!e) return null; if (e.top === e.bottom && e.left === e.right && e.top === e.left) return `${e.top} ${unit}`; return `top ${e.top}, right ${e.right}, bottom ${e.bottom}, left ${e.left} ${unit}`; };

/** A to-scale outline: bleed (dashed), trim (solid), safe area (dotted), with a legend in words. */
export function format(d, cols, p, { unicode = true } = {}) {
  const e = d.entry;
  const out = [`${p.bold(e.name)}  ${p.dim(`[${e.id}] · ${e.group}`)}`, ''];
  if (!(e.width > 0 && e.height > 0)) {
    out.push(`  ${e.width} ${e.unit} wide, fluid height`);
    return out;
  }
  const bleed = edge(e.bleed), safe = edge(e.safe);
  const legendW = cols >= 90 ? 34 : 0;
  const maxW = Math.max(16, Math.min(cols - 6 - legendW, 60));
  const maxH = 14;
  const totalW = e.width + 2 * bleed, totalH = e.height + 2 * bleed;
  // A character cell is about twice as tall as it is wide.
  const s = Math.min(maxW / totalW, (maxH * 2) / totalH);
  const W = Math.max(8, Math.round(totalW * s)), H = Math.max(4, Math.round((totalH * s) / 2));
  const bx = bleed ? Math.max(1, Math.round(bleed * s)) : 0, by = bleed ? Math.max(1, Math.round((bleed * s) / 2)) : 0;
  const sf = sides(e.safe) || { top: 0, right: 0, bottom: 0, left: 0 };
  const inset = (v, k) => (v ? Math.max(1, Math.round(v * s * k)) : 0);
  const sl = inset(sf.left, 1), sr = inset(sf.right, 1), st = inset(sf.top, 0.5), sb = inset(sf.bottom, 0.5);
  const grid = Array.from({ length: H }, () => Array(W).fill(' '));
  const paint = Array.from({ length: H }, () => Array(W).fill(null));
  const rect = (x0, y0, x1, y1, set, tone) => {
    if (x1 - x0 < 1 || y1 - y0 < 1) return;
    for (let x = x0; x <= x1; x++) { grid[y0][x] = set.h; grid[y1][x] = set.h; paint[y0][x] = tone; paint[y1][x] = tone; }
    for (let y = y0; y <= y1; y++) { grid[y][x0] = set.v; grid[y][x1] = set.v; paint[y][x0] = tone; paint[y][x1] = tone; }
    grid[y0][x0] = set.tl; grid[y0][x1] = set.tr; grid[y1][x0] = set.bl; grid[y1][x1] = set.br;
  };
  const U = unicode
    ? { solid: { tl: '┌', tr: '┐', bl: '└', br: '┘', h: '─', v: '│' }, dash: { tl: '┌', tr: '┐', bl: '└', br: '┘', h: '┄', v: '┆' }, dot: { tl: '·', tr: '·', bl: '·', br: '·', h: '·', v: '·' } }
    : { solid: { tl: '+', tr: '+', bl: '+', br: '+', h: '-', v: '|' }, dash: { tl: '+', tr: '+', bl: '+', br: '+', h: '-', v: ':' }, dot: { tl: '.', tr: '.', bl: '.', br: '.', h: '.', v: '.' } };
  if (bleed) rect(0, 0, W - 1, H - 1, U.dash, 'bleed');
  rect(bx, by, W - 1 - bx, H - 1 - by, U.solid, 'trim');
  if (safe) rect(bx + sl, by + st, W - 1 - bx - sr, H - 1 - by - sb, U.dot, 'safe');
  const label = `${+e.width} × ${+e.height} ${e.unit}`;
  const cy = Math.floor(H / 2), cx = Math.max(0, Math.floor((W - label.length) / 2));
  if (label.length < W - 2 * (bx + 1)) [...label].forEach((ch, i) => { grid[cy][cx + i] = ch; paint[cy][cx + i] = 'label'; });
  const tones = { bleed: (c) => p.red(c), trim: (c) => p.bold(c), safe: (c) => p.cyan(c), label: (c) => p.bold(c) };
  const drawn = grid.map((row, y) => row.map((ch, x) => (paint[y][x] ? tones[paint[y][x]](ch) : ch)).join(''));
  const legend = [
    `${p.bold(unicode ? '─' : '-')} trim   ${+e.width} × ${+e.height} ${e.unit}`,
    bleed ? `${p.red(unicode ? '┄' : ':')} bleed  ${bleed} ${e.unit} each side` : `  bleed  none`,
    safe ? `${p.cyan('·')} safe   ${sideWords(e.safe, e.unit)} inside the trim` : '  safe   not specified',
    e.dpi || e.ppi ? `  ${e.dpi ? `${e.dpi} dpi` : `${e.ppi} ppi`}${e.colour ? ` · ${e.colour}` : ''}` : e.colour ? `  ${e.colour}` : '',
    `  ${p.dim(`${e.status} · ${e.source}`)}`,
    p.dim('  (bleed and safe drawn at least one cell)'),
  ].filter(Boolean);
  if (legendW) drawn.forEach((row, i) => out.push(`  ${padTo(row, W)}    ${legend[i] ?? ''}`));
  else out.push(...drawn.map((r) => `  ${r}`), '', ...legend.map((l) => `  ${l}`));
  if (legendW && legend.length > drawn.length) out.push(...legend.slice(drawn.length).map((l) => `  ${' '.repeat(W)}    ${l}`));
  if (d.others?.length) out.push('', p.dim(`  also: ${d.others.slice(0, 6).map((x) => x.id ?? x).join(', ')}`));
  out.push(p.dim(`  /canvas ${e.id} --svg --guides for the canvas`));
  return out.map((l) => fit(l, cols));
}

/* ── findings (audit and improve) ────────────────────────────────────── */
export function findings(d, cols, p) {
  const list = d.findings || [];
  const counts = d.counts || (d.summary && { trust: d.summary.trust, cheap: d.summary.cheap, polish: d.summary.polish, generic: d.summary.generic ?? 0 }) || {};
  const out = [];
  const head = d.score !== undefined ? `${p.bold(`score ${d.score}`)} ${p.dim('/ 100')}   ` : '';
  const short = cols < 96;
  out.push(`${head}${SEVERITY.map(([k, label, tone]) => `${p.badge(tone).replace(/pass|note|FAIL|fail/i, String(counts[k] ?? 0))} ${short ? k : label}`).join(short ? '  ' : '   ')}`);
  if (!list.length) {
    out.push('', '  Nothing a machine can find. That is the floor, not the review: feel, hierarchy and taste still need eyes and hands.');
    return out.flatMap((l) => (visible(l) > cols ? wrap(l, cols, '  ') : [l])).map((l) => fit(l, cols));
  }
  const ordered = [...list].sort((a, b) => SEVERITY.findIndex(([k]) => k === a.severity) - SEVERITY.findIndex(([k]) => k === b.severity));
  for (const f of ordered.slice(0, 3)) {
    const sev = SEVERITY.find(([k]) => k === f.severity) || SEVERITY[2];
    const fix = typeof f.fix === 'string' ? f.fix : f.fix?.description || f.suggestion || '';
    out.push('', `${p.badge(sev[2])} ${p.bold(f.title || f.rule)}  ${p.dim(f.line ? `${f.file}:${f.line}` : f.file || f.path || '')}`);
    if (f.detail) out.push(...wrap(f.detail, cols, '    '));
    if (f.why) out.push(...wrap(f.why, cols, '    '));
    if (fix) out.push(...wrap(`fix: ${fix}${f.fix?.auto ? ' (applied by --write)' : ''}`, cols, '    ').map((l) => p.dim(l)));
  }
  if (ordered.length > 3) out.push('', p.dim(`  and ${ordered.length - 3} more · add --json, or run sn in a plain terminal for the full list`));
  return out.map((l) => fit(l, cols));
}

/* ── library and principles ──────────────────────────────────────────── */
export function library(d, cols, p) {
  if (!d.results?.length) return [`Nothing in the library matches "${d.query}". Try fewer or plainer words.`];
  const out = [p.dim(`best ${d.results.length} for "${d.query}"`), ''];
  d.results.forEach((r, i) => {
    out.push(`${p.dim(String(i + 1).padStart(2))}  ${p.bold(r.title || r.path)}  ${p.cyan(r.path)}`);
    out.push(...wrap(r.purpose, cols, '    '));
    if (r.sections?.length) out.push(p.dim(fit(`    see: ${r.sections.join(' · ')}`, cols)));
  });
  out.push('', p.dim('/library --read <path> opens one file'));
  return out.map((l) => fit(l, cols));
}

export function principle(d, cols, p) {
  const grades = { A: 'measured and replicated', B: 'measured but narrow or contested', C: 'a maxim from practice', D: 'folklore or disproved' };
  const out = [`${p.bold(d.name)}  ${d.grade ? `${p.badge(d.grade)} ${p.dim(grades[d.grade])}` : ''}`, ''];
  for (const [label, key] of [['In a line', 'inOneLine'], ['Use it to', 'useItTo'], ['Misuse', 'misuse'], ['Evidence', 'evidence'], ['Origin', 'origin']]) {
    if (!d[key]) continue;
    const lines = wrap(d[key].replace(/\[([^\]]+)\]\([^)]+\)/g, '$1'), cols - 12);
    out.push(`  ${p.dim(label.padEnd(10))}${lines[0]}`, ...lines.slice(1).map((l) => `  ${' '.repeat(10)}${l}`));
  }
  if (d.alternatives?.length) out.push('', p.dim(`  also: ${d.alternatives.join(', ')}`));
  return out.map((l) => fit(l, cols));
}

/** Which commands have a view, and whether they need --json data to draw it. */
export const VIEWS = { palette, contrast, spring, format, audit: findings, improve: findings, 'figma-audit': findings, library, principle };

/** Whether a parsed command line should be drawn by a view (some options produce text instead). */
export function wantsView(name, opts) {
  if (!VIEWS[name]) return false;
  if (name === 'palette' && (opts.css || opts.scheme)) return false;
  if (name === 'spring' && opts.tokens) return false;
  if (name === 'format' && (opts.list || opts.convert)) return false;
  if (name === 'library' && opts.read) return false;
  if (name === 'principle' && opts.list) return false;
  if (name === 'improve' && (opts.diff || opts.rules)) return false;
  return true;
}
