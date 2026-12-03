/**
 * second-nature · improve/engine.mjs
 *
 * Read → run the rules → apply the safe edits → read again and prove nothing else moved → repeat
 * until no rule has an edit left (at most four passes). The result is idempotent by construction:
 * running it on its own output finds nothing more to change. Pure: no file system, so it runs in a
 * browser as well as under Node.
 */
import { read } from './readers.mjs';
import { structure } from './ir.mjs';
import { RULES, SEVERITY } from './rules.mjs';
import { readColor, readLength } from './values.mjs';
import { unifiedDiff } from './diff.mjs';

export const SCHEMA_VERSION = 1;
const MAX_PASSES = 4;

const ROOT = /^(html|body|:root)$/i;

/**
 * What the rules need to know about the whole project: its custom properties and which of them are
 * tokens, the page background, the root font size, and whether reduced motion is handled anywhere.
 * @param {import('./ir.mjs').Doc[]} docs
 */
export function buildContext(docs) {
  const custom = new Map();
  let pageBg = null;
  let rootFontPx = 16;
  let reducedMotion = false;
  for (const doc of docs) {
    for (const p of doc.customProps) if (!custom.has(p.name)) custom.set(p.name, p.value);
    if (doc.signals.has('reduced-motion') || doc.blocks.some((b) => b.media.some((m) => /prefers-reduced-motion/.test(m)))) reducedMotion = true;
    for (const b of doc.blocks) {
      if (!b.selector || !b.selector.split(',').every((s) => ROOT.test(s.trim())) || b.media.length) continue;
      for (const d of b.decls) {
        if (/^background(-color)?$/.test(d.prop)) {
          const c = readColor(d.value);
          if (c && c.alpha === 1) pageBg = { ...c, text: d.value };
        }
        if (d.prop === 'font-size' && /html|:root/.test(b.selector)) {
          const len = readLength(d.value);
          if (len?.unit === '%') rootFontPx = (16 * len.n) / 100;
          else if (len?.unit === 'px') rootFontPx = len.n;
        }
      }
    }
  }
  const colorTokens = new Map();
  const spaceTokens = new Map();
  const radiusTokens = new Map();
  for (const [name, value] of custom) {
    // Only scale-like names count as tokens to substitute: --space-4, --spacing-md, --radius-sm. A one-off
    // variable that happens to hold the same value (--deck-gap: 32px) means something else.
    const c = readColor(value);
    if (c && c.alpha === 1 && c.hex !== '#ffffff' && c.hex !== '#000000' && !colorTokens.has(c.hex)) colorTokens.set(c.hex, name);
    const len = readLength(value);
    if (len?.unit === 'px' && len.n > 0) {
      if (/^--([\w-]+-)?(space|spacing|spacer)-[\w-]+$/.test(name) && (!spaceTokens.has(len.n) || /^--sn-space-/.test(name))) spaceTokens.set(len.n, name);
      if (/^--([\w-]+-)?(radius|rounded|corner)-[\w-]+$/.test(name) && len.n < 999 && !radiusTokens.has(len.n)) radiusTokens.set(len.n, name);
    }
  }
  return { custom, colorTokens, spaceTokens, radiusTokens, pageBg, rootFontPx, reducedMotion, accentToken: custom.has('--sn-accent') };
}

/** Choose rules by id. Unknown ids throw, so a typo is a usage error, not a silent no-op. */
export function selectRules({ only = [], skip = [] } = {}) {
  const ids = new Set(RULES.map((r) => r.id));
  for (const id of [...only, ...skip]) if (!ids.has(id) && !id.startsWith('audit')) throw new Error(`Unknown rule "${id}". Run --rules for the list.`);
  return RULES.filter((r) => (!only.length || only.includes(r.id)) && !skip.includes(r.id));
}

/** Run rules over one doc. */
export function runRules(doc, ctx, rules = RULES) {
  const listsByElement = new Map();
  for (const l of doc.classLists) if (l.element !== null) listsByElement.set(l.element, [...(listsByElement.get(l.element) || []), l]);
  const local = buildContext([doc]);
  // A token defined in another file may only be written into this one when this file already
  // reads that token family: a self-contained page that never loads the tokens would break.
  const reads = (name) => local.custom.has(name) || doc.source.includes(`var(${name}`) || (name.startsWith('--sn-') && doc.source.includes('var(--sn-'));
  const usable = (map) => new Map([...map].filter(([, name]) => reads(name)));
  const c = {
    ...ctx,
    custom: new Map([...ctx.custom, ...local.custom]),
    colorTokens: new Map([...usable(ctx.colorTokens), ...local.colorTokens]),
    spaceTokens: new Map([...usable(ctx.spaceTokens), ...local.spaceTokens]),
    radiusTokens: new Map([...usable(ctx.radiusTokens), ...local.radiusTokens]),
    measureToken: reads('--sn-measure') && (ctx.custom.has('--sn-measure') || local.custom.has('--sn-measure')),
    pageBg: local.pageBg ?? ctx.pageBg,
    rootFontPx: local.rootFontPx !== 16 ? local.rootFontPx : ctx.rootFontPx,
    accentToken: (ctx.accentToken || local.accentToken) && reads('--sn-accent'),
    listsByElement,
  };
  const lines = doc.source.split('\n');
  const findings = [];
  for (const rule of rules) {
    rule.check(doc, c, (f) => {
      const line = f.line || 1;
      findings.push({
        rule: rule.id,
        severity: f.severity || rule.severity,
        file: doc.file,
        line,
        excerpt: (lines[line - 1] || '').trim().replace(/\s+/g, ' ').slice(0, 140),
        message: f.message,
        edits: f.edits && f.edits.length ? f.edits : null,
        fix: f.edits && f.edits.length ? f.fix || 'automatic' : null,
        suggestion: f.suggestion || null,
        ref: f.ref || rule.ref,
        source: 'improve',
      });
    });
  }
  return findings;
}

/** Non-overlapping edits, finding by finding: a finding's edits are taken together or not at all. */
function chooseEdits(findings) {
  const taken = [];
  const overlaps = (a, b) => a.start < b.end && b.start < a.end;
  for (const f of findings) {
    if (!f.edits) continue;
    if (f.edits.some((e) => taken.some((t) => overlaps(e, t)))) continue;
    taken.push(...f.edits);
  }
  return taken;
}

/** Apply edits to a text (offsets into the text as it is). */
export function applyEdits(text, edits) {
  const order = edits.map((e, i) => ({ ...e, i })).sort((a, b) => b.start - a.start || b.i - a.i);
  let out = text;
  for (const e of order) out = out.slice(0, e.start) + e.text + out.slice(e.end);
  return out;
}

function sameShape(a, b) {
  if (b.elements !== a.elements) return 'the number of elements changed';
  if (b.classLists !== a.classLists) return 'the number of class lists changed';
  if (b.unparsed > a.unparsed) return 'part of the file stopped parsing';
  if (b.locked > a.locked) return 'a stylesheet stopped parsing';
  if (b.sheets !== a.sheets) return 'the number of stylesheets changed';
  if (b.blocks < a.blocks) return 'style blocks disappeared';
  return null;
}

/**
 * Improve one source text.
 * @param {string} source
 * @param {object} o
 * @param {string} [o.file]     file name: picks the reader by extension
 * @param {string} [o.reader]   reader id, to override the extension
 * @param {object} [o.context]  buildContext() over the whole project (default: this file alone)
 * @param {object[]} [o.rules]  selectRules() result
 * @returns {{ file: string, reader: string, findings: object[], remaining: object[], notes: object[], output: string, changed: boolean, passes: number, rejected: string|null, settled: boolean }}
 */
export function improveSource(source, o = {}) {
  const file = o.file || 'input.css';
  const rules = o.rules || RULES;
  let text = source;
  let doc = read(text, file, o.reader);
  const context = o.context || buildContext([doc]);
  const notes = doc.unparsed.map((u) => ({ file, line: u.line, message: u.message }));
  const findings = runRules(doc, context, rules);
  let current = findings;
  let rejected = null;
  let passes = 0;
  let settled = true;
  // Inserted lines follow the file's own line endings.
  const crlf = (source.match(/\r\n/g) || []).length > (source.match(/(?<!\r)\n/g) || []).length;
  for (;;) {
    let edits = chooseEdits(current);
    if (crlf) edits = edits.map((e) => ({ ...e, text: e.text.replace(/\r?\n/g, '\r\n') }));
    if (!edits.length) break;
    if (passes === MAX_PASSES) { settled = false; break; }
    const next = applyEdits(text, edits);
    const nextDoc = read(next, file, o.reader);
    const why = sameShape(structure(doc), structure(nextDoc));
    if (why) {
      rejected = `Fixes withheld: after editing, ${why}. Nothing was changed in this file.`;
      text = source;
      break;
    }
    text = next;
    doc = nextDoc;
    passes++;
    current = runRules(doc, context, rules);
  }
  if (rejected) notes.push({ file, line: 0, message: rejected });
  if (!settled) notes.push({ file, line: 0, message: 'Fixes did not settle after four passes; review the diff by hand.' });
  const remaining = text === source ? findings : current;
  return { file, reader: doc.reader, findings, remaining, notes, output: text, changed: text !== source, passes, rejected, settled };
}

/** 0–100. Each rule costs its severity weight per finding, counted up to three times (estimate). */
export function score(findings) {
  const per = new Map();
  for (const f of findings) {
    const key = `${f.rule}`;
    const w = SEVERITY[f.severity]?.weight ?? 1;
    const cur = per.get(key) || { w, n: 0 };
    cur.n++;
    per.set(key, cur);
  }
  let lost = 0;
  for (const { w, n } of per.values()) lost += w * Math.min(n, 3);
  return Math.max(0, 100 - lost);
}

/**
 * The whole engine on one text, for a browser or a test: findings, the fixed text, its diff and a score.
 * @param {string} source
 * @param {{ file?: string, reader?: string, only?: string[], skip?: string[] }} [o]
 */
export function improve(source, o = {}) {
  const rules = selectRules(o);
  const r = improveSource(source, { file: o.file, reader: o.reader, rules });
  return { ...r, diff: unifiedDiff(source, r.output, r.file), score: score(r.findings) };
}
