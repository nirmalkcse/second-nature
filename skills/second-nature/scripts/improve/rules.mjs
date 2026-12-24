/**
 * second-nature · improve/rules.mjs
 *
 * The rules. Each reads the intermediate form (ir.mjs), so it runs the same on CSS, SCSS, Less,
 * inline styles, JS style objects, styled-components and Tailwind class lists. On native docs
 * (doc.platform set) the web-only rules step aside and native-rules.mjs adds the platform's own. A rule emits findings;
 * a finding carries `edits` only when the change is a safe in-place substitution or insertion, and a
 * `suggestion` otherwise. Every rule names the library file and section that justifies it.
 *
 *   rule = { id, severity, title, why, ref: { file, section }, fixes: 'auto'|'some'|'none', check(doc, ctx, emit) }
 *   emit({ line, message, edits?: [{ start, end, text }], fix?: string, suggestion?: string, severity? })
 */
import { contrast, onColor, parse } from '../../assets/color.js';
import { readColor, colorsIn, writeColor, repairContrast, readLength, fontPx } from './values.mjs';
import { splitTop } from './css.mjs';
import { fitsQuote, writeValue } from './ir.mjs';
import { COLORS, STEPS, parseClass, utilityColor, utilityFontSize, utilitySpacing, spacingClass, utilitySize, utilityLeading, utilityMaxWidth } from './tailwind.mjs';
import { NATIVE_RULES, nativeColor } from './native-rules.mjs';

export const SEVERITY = {
  trust: { label: 'Breaks trust', order: 0, weight: 10 },
  cheap: { label: 'Feels cheap', order: 1, weight: 4 },
  polish: { label: 'Polish', order: 2, weight: 1 },
};

const A11Y = 'references/accessibility.md';
const ref = (file, section) => ({ file, section });

/* ── selector helpers ─────────────────────────────────────────────────── */

const compounds = (sel) => splitTop(sel).map((p) => p.trim().split(/\s*[\s>+~]\s*/).pop() || '');
const tagOf = (compound) => (compound.match(/^([a-z][\w-]*)/i)?.[1] || '').toLowerCase();
const PROSE_TAG = new Set(['p', 'body', 'html', 'li', 'dd', 'blockquote', 'article', 'main', 'figcaption', 'td']);
const PROSE_CLASS = /\.(prose|content|text|copy|body|lead|description|desc|article|post|entry|summary|excerpt|intro|bio|paragraph|markdown|rich-text)(?![\w-])/i;
const TEXT_TAG = new Set(['p', 'blockquote', 'li', 'dd', 'figcaption']);
const TEXT_CLASS = /\.(prose|lead|copy|text|description|desc|intro|excerpt|summary|paragraph)(?![\w-])/i;
const HEADING = /^h[1-6]$|(?:^|\.)[\w-]*(title|heading|headline|display|hero)[\w-]*/i;
const INTERACTIVE_TAG = new Set(['button', 'a', 'input', 'select', 'summary']);
const INTERACTIVE_CLASS = /\.(?:[\w-]*-)?(btn|button|icon-?btn|icon-?button|chip|close|toggle|tab|nav-link|pill)(?![\w])/i;

const clean = (c) => c.replace(/::?[\w-]+(\([^)]*\))?/g, '');
const isHeading = (sel) => compounds(sel).some((c) => HEADING.test(tagOf(c)) || HEADING.test(clean(c)));
const isInteractive = (sel) => compounds(sel).some((c) => INTERACTIVE_TAG.has(tagOf(c)) || INTERACTIVE_CLASS.test(clean(c)) || /\[role=["']?(button|link|tab|checkbox|switch|menuitem|option)/.test(c));
const isProse = (sel) => !isHeading(sel) && !isInteractive(sel) && compounds(sel).some((c) => PROSE_TAG.has(tagOf(c)) || PROSE_CLASS.test(clean(c)));
const isTextOnly = (sel) => !isHeading(sel) && !isInteractive(sel) && compounds(sel).every((c) => TEXT_TAG.has(tagOf(c)) || TEXT_CLASS.test(clean(c)));
const isRoot = (sel) => sel !== '' && splitTop(sel).every((p) => /^(html|body|:root)$/i.test(p.trim()));
const STATE = /(?::(?:hover|focus|focus-visible|focus-within|active|visited|checked)|\.(?:is-[\w-]+|active|open|selected|show|expanded)|\[(?:aria|data)-[^\]]+\])+$/;
const stateBase = (sel) => (splitTop(sel).length === 1 ? sel.replace(STATE, '').trim() : sel);

const last = (decls, re) => {
  for (let i = decls.length - 1; i >= 0; i--) if (re.test(decls[i].prop)) return decls[i];
  return null;
};
const edit = (start, end, text) => ({ start, end, text });
const camel = (prop) => prop.replace(/-(\w)/g, (x, c) => c.toUpperCase()); // padding-top → paddingTop, as React Native writes it
const short = (v) => (v.length > 60 ? `${v.slice(0, 57)}…` : v);
const fmt = (r) => `${(Math.floor(r * 100) / 100).toFixed(2)}:1`;

/** An edit replacing a whole declaration value, or null when it is not safe. */
function replaceValue(decl, css) {
  if (!decl.editable || decl.start < 0) return null;
  const text = writeValue(decl, css);
  if (!fitsQuote(text, decl.quote)) return null;
  return edit(decl.start, decl.end, text);
}
/** An edit replacing part of a declaration value (offsets relative to the value). */
function replacePart(decl, from, to, css) {
  if (!decl.editable || decl.start < 0) return null;
  if (decl.syntax === 'js-number') return replaceValue(decl, css);
  if (!fitsQuote(css, decl.quote)) return null;
  return edit(decl.start + from, decl.start + to, css);
}

/* ── colour helpers ───────────────────────────────────────────────────── */

/** The colour a background declaration paints, with where it sits in the value. */
function backgroundColor(decl) {
  if (!decl) return null;
  if (/gradient\(|url\(|var\(|image-set\(/i.test(decl.value)) return null;
  if (decl.prop === 'background-color') {
    const c = readColor(decl.value);
    return c ? { ...c, index: 0, text: decl.value } : null;
  }
  const cs = colorsIn(decl.value);
  return cs.length === 1 ? cs[0] : null;
}

/** A colour value, resolving one level of var(--x) through the project's custom properties. */
function resolveColor(value, ctx) {
  const direct = readColor(value);
  if (direct) return { color: direct, viaVar: null };
  const m = String(value).trim().match(/^var\(\s*(--[\w-]+)\s*(?:,\s*([^)]+))?\)$/);
  if (!m) return null;
  const v = ctx.custom.get(m[1]) ?? m[2];
  const c = v ? readColor(v) : null;
  return c ? { color: c, viaVar: m[1] } : null;
}

const over = (fg, bg) => {
  const ch = (h, i) => parseInt(h.slice(i, i + 2), 16);
  const mix = [1, 3, 5].map((i) => Math.round(ch(fg.hex, i) * fg.alpha + ch(bg.hex, i) * (1 - fg.alpha)));
  return { ...fg, hex: `#${mix.map((v) => v.toString(16).padStart(2, '0')).join('')}`, alpha: 1 };
};

function largeText(block, sizeDecl) {
  const px = sizeDecl ? fontPx(sizeDecl.value) : null;
  const weight = last(block.decls, /^font-weight$/);
  const bold = weight && (/bold|bolder/.test(weight.value) || Number(weight.value) >= 700);
  if (px !== null) return px >= 24 || (bold && px >= 18.66);
  return /^h[12]$/.test(tagOf(compounds(block.selector)[0] || ''));
}

/** Tailwind: the background a class list sits on (own list first, then ancestors). */
function twBackground(doc, ctx, list) {
  const own = list.tokens.map((t) => ({ t, p: parseClass(t.name) })).find(({ p }) => !p.variants.length && utilityColor(p.base, 'bg'));
  if (own) return { ...utilityColor(own.p.base, 'bg'), token: own.t, list, own: true };
  if (list.block) {
    const bgDecl = last(list.block.decls, /^background(-color)?$/);
    const c = backgroundColor(bgDecl);
    if (c) return { hex: c.hex, opacity: c.alpha < 1, own: false };
  }
  for (let e = list.element === null ? null : doc.elements[list.element]?.parent; e !== null && e !== undefined; e = doc.elements[e]?.parent) {
    for (const l of ctx.listsByElement.get(e) || []) {
      for (const t of l.tokens) {
        const p = parseClass(t.name);
        const c = !p.variants.length && utilityColor(p.base, 'bg');
        if (c) return { ...c, own: false };
      }
    }
  }
  return null;
}

/** Walk a Tailwind family's steps away from the background until the pair passes. */
function twStepFix(family, step, against, need) {
  if (!COLORS[family]) return null;
  const i = STEPS.indexOf(step);
  const dir = contrast(against, '#000000') >= contrast(against, '#ffffff') ? 1 : -1; // light surface: darker steps
  for (let k = i + dir; k >= 0 && k < STEPS.length; k += dir) {
    const hex = COLORS[family][STEPS[k]];
    if (contrast(hex, against) >= need) return { step: STEPS[k], hex, ratio: contrast(hex, against) };
  }
  return null;
}

/* ── the rules ────────────────────────────────────────────────────────── */

const SPACING = /^(margin|padding|gap|row-gap|column-gap|grid-gap|grid-row-gap|grid-column-gap)(-(top|right|bottom|left|block|inline|block-start|block-end|inline-start|inline-end))?$/;
const LAYOUT = /^(width|height|max-height|max-width|min-height|min-width|top|left|right|bottom|inset|margin(-[\w-]+)?|padding(-[\w-]+)?|font-size|gap)$/;
const MOTION = /^(transition|transition-property|animation|animation-name)$/;
const tolerance = (v) => Math.max(1, v * 0.06);

/** Transition layers: [{ text, prop, from, to }] with offsets inside the value. */
function layers(value) {
  const out = [];
  let from = 0;
  for (const part of splitTop(value)) {
    const words = part.trim().split(/\s+/);
    const prop = words.find((w) => !/^-?\d*\.?\d+m?s$/.test(w) && !/^(ease|ease-in|ease-out|ease-in-out|linear|step-start|step-end|cubic-bezier\(|steps\(|linear\()/.test(w) && w !== 'allow-discrete') || 'all';
    out.push({ text: part, prop, from, to: from + part.length });
    from += part.length + 1;
  }
  return out;
}

/** Find the blocks that are states of `block` (its :hover, :focus, .is-open …) and the props they change. */
function changedProps(doc, block) {
  const props = new Set();
  for (const b of doc.blocks) {
    if (b === block || b.element !== block.element) continue;
    if (stateBase(b.selector) === block.selector && b.selector !== block.selector) {
      for (const d of b.decls) if (!/^(transition|animation|cursor|content|will-change|pointer-events|outline)/.test(d.prop)) props.add(d.prop);
    }
  }
  return [...props];
}

export const RULES = [
  {
    id: 'contrast',
    severity: 'trust',
    title: 'Text contrast below the WCAG minimum',
    why: 'Text under 4.5:1 (3:1 for large text) is hard or impossible to read for many people, and in sunlight for everyone (WCAG 2.2, SC 1.4.3).',
    ref: ref(A11Y, '9. Visual: contrast, spacing, zoom, modes'),
    fixes: 'some',
    check(doc, ctx, emit) {
      const byTriple = new Map();
      for (const b of doc.blocks) if (!b.keyframes) byTriple.set(b.selector, b);
      for (const block of doc.blocks) {
        if (block.keyframes) continue;
        let fgDecl = last(block.decls, /^color$/);
        let bgDecl = last(block.decls, /^background(-color)?$/);
        const base = stateBase(block.selector) !== block.selector ? byTriple.get(stateBase(block.selector)) : null;
        if (!fgDecl && !bgDecl) continue;
        if (!fgDecl && base && bgDecl) fgDecl = last(base.decls, /^color$/);
        if (!bgDecl && base && fgDecl) bgDecl = last(base.decls, /^background(-color)?$/);
        if (!fgDecl) continue;
        const fgR = resolveColor(fgDecl.value, ctx);
        if (!fgR) continue;
        let bg = backgroundColor(bgDecl);
        if (bgDecl && !bg) continue; // gradient, image or variable: measure it in the browser
        let assumed = false;
        if (!bg) {
          if (block.element !== null && block.element !== undefined) continue;
          if (doc.platform) continue; // a native screen's background is not in this file
          // Text for another appearance or medium sits on a page this file does not describe.
          if (block.media.some((m) => /color-scheme|forced-colors|prefers-contrast|print/.test(m)) || /\.dark\b|\[data-(theme|mode|color-scheme)|\.theme-|:host-context/.test(block.selector)) continue;
          bg = ctx.pageBg ? { ...ctx.pageBg } : readColor('#ffffff');
          assumed = true;
        }
        if (bg.alpha < 1) continue;
        let fg = fgR.color;
        const translucent = fg.alpha < 1;
        if (translucent) fg = over(fg, bg);
        const large = largeText(block, last(block.decls, /^font-size$/) || (base && last(base.decls, /^font-size$/)));
        const need = large ? 3 : 4.5;
        const ratio = contrast(fg.hex, bg.hex);
        if (ratio >= need) continue;
        if (assumed && ratio < 2) continue; // words that would vanish on the page were made for something darker or lighter than the page: only a browser can tell (sn gate)
        const what = `${short(fgDecl.value)} on ${bg.text ?? bg.hex}${assumed ? ' (the page background; this text may sit on another surface)' : ''}`;
        const message = `${block.selector || 'inline style'}: ${what} measures ${fmt(ratio)}, needs ${need}:1${large ? ' (large text)' : ''}`;
        const fgHere = block.decls.includes(fgDecl) && fgDecl.editable && !fgR.viaVar && !translucent;
        const bgHere = bgDecl && block.decls.includes(bgDecl) && bgDecl.editable;
        if (assumed || translucent || fgR.viaVar || (!fgHere && !bgHere)) {
          const r = repairContrast(fg, bg, need, { textOnly: true });
          emit({
            line: fgDecl.line,
            message,
            suggestion: fgR.viaVar
              ? `Change ${fgR.viaVar} (or use a stronger text token) so it reaches ${need}:1${r ? `, for example ${r.value} (${fmt(r.ratio)})` : ''}.`
              : translucent
                ? `Use an opaque colour instead of a translucent one${r ? `, for example ${r.value} (${fmt(r.ratio)})` : ''}, or raise the alpha.`
                : doc.platform
                  ? `Darken or lighten the text along its own hue${r ? `, for example ${nativeColor(doc.platform, readColor(r.value)?.hex ?? r.value)} (${fmt(r.ratio)})` : ''}, ideally as a theme or asset colour.`
                  : `Darken or lighten the text along its own hue${r ? `, for example ${r.value} (${fmt(r.ratio)})` : ''}, after checking which surface it sits on.`,
          });
          continue;
        }
        const pick = repairContrast(fg, bg, need, { textOnly: isRoot(block.selector) || !bgHere, backgroundOnly: !fgHere });
        if (!pick) {
          emit({ line: fgDecl.line, message, suggestion: 'No lightness change on either colour reaches the ratio while keeping its hue: choose a different pair.' });
          continue;
        }
        const e = pick.which === 'text' ? replaceValue(fgDecl, pick.value) : replacePart(bgDecl, bg.index, bg.index + bg.text.length, pick.value);
        emit({ line: fgDecl.line, message, edits: e ? [e] : null, fix: `${pick.which} ${pick.which === 'text' ? fgDecl.value : bg.text} → ${pick.value} (${fmt(pick.ratio)})${pick.flipped ? ', the other label colour, fill unchanged' : ', same hue'}`, suggestion: e ? null : `Set the ${pick.which} to ${pick.value} (${fmt(pick.ratio)}).` });
      }
      // Tailwind class lists
      for (const list of doc.classLists) {
        const parsed = list.tokens.map((t) => ({ t, p: parseClass(t.name) })).filter(({ p }) => !p.variants.length);
        const text = parsed.find(({ p }) => utilityColor(p.base, 'text'));
        if (!text) continue;
        const fg = utilityColor(text.p.base, 'text');
        if (fg.opacity) continue;
        const bgInfo = twBackground(doc, ctx, list);
        if (bgInfo?.opacity) continue;
        const bgHex = bgInfo?.hex ?? '#ffffff';
        const size = parsed.map(({ p }) => utilityFontSize(p.base)).find(Boolean);
        const bold = parsed.some(({ p }) => /^font-(bold|extrabold|black)$/.test(p.base));
        const tag = list.element !== null ? doc.elements[list.element]?.tag : '';
        const large = size ? size.px >= 24 || (bold && size.px >= 18.66) : /^h[12]$/.test(tag || '');
        const need = large ? 3 : 4.5;
        const ratio = contrast(fg.hex, bgHex);
        if (ratio >= need) continue;
        const message = `${text.t.name} on ${bgInfo?.token?.name ?? (bgInfo ? 'its container' : 'a white page (assumed)')} measures ${fmt(ratio)}, needs ${need}:1 (Tailwind v3 palette)`;
        const prefix = text.t.name.slice(0, text.t.name.length - text.p.base.length - (text.p.negative ? 1 : 0));
        let fix = null;
        if (fg.family && fg.step) {
          const s = twStepFix(fg.family, fg.step, bgHex, need);
          if (s) fix = { name: `${prefix}text-${fg.family}-${s.step}`, ratio: s.ratio };
        } else if (fg.arbitrary) {
          const r = repairContrast(fg.parsed, readColor(bgHex), need, { textOnly: true });
          if (r) fix = { name: `${prefix}text-[${r.value.replace(/\s+/g, '_')}]`, ratio: r.ratio };
        }
        const safe = bgInfo && list.editable && fix && fitsQuote(fix.name, list.quote);
        emit({
          line: list.line,
          message,
          edits: safe ? [edit(text.t.start, text.t.end, fix.name)] : null,
          fix: safe ? `${text.t.name} → ${fix.name} (${fmt(fix.ratio)})` : null,
          suggestion: safe ? null : fix ? `Use ${fix.name} (${fmt(fix.ratio)}) once you have checked the surface behind it.` : 'Pick a darker (or lighter) step of the text colour, or change the surface.',
        });
      }
    },
  },
  {
    id: 'focus-removed',
    severity: 'trust',
    title: 'Focus outline removed with nothing in its place',
    why: 'People using a keyboard cannot see where they are (WCAG 2.2, SC 2.4.7).',
    ref: ref(A11Y, '7. Keyboard and focus'),
    fixes: 'some',
    check(doc, ctx, emit) {
      const replaced = doc.blocks.some((b) => /:focus-visible/.test(b.selector) && b.decls.some((d) => /^(outline|box-shadow|border)/.test(d.prop) && !(d.prop === 'box-shadow' ? /^none$/i : /^(none|0)(\s|$)/i).test(d.value.trim())));
      if (!replaced) {
        for (const block of doc.blocks) {
          const d = block.decls.find((x) => (x.prop === 'outline' || x.prop === 'outline-style') && /^(none|0)(\s|$)/.test(x.value.trim()));
          if (!d || /:focus-visible/.test(block.selector)) continue;
          if (/:focus\b/.test(block.selector) && block.decls.some((x) => /^(box-shadow|border(-color)?)$/.test(x.prop) && !/^none/.test(x.value))) continue;
          const ring = ctx.accentToken ? 'var(--sn-accent)' : onColor(ctx.pageBg?.hex ?? '#ffffff');
          const canInsert = block.close >= 0 && block.sheet && block.sheet.editable && d.editable && block.header;
          let edits = null;
          let sel = '';
          if (canInsert) {
            sel = splitTop(block.header).map((p) => (/:focus(?![-\w])/.test(p) ? p.replace(/:focus(?![-\w])/g, ':focus-visible') : `${p.trim()}:focus-visible`)).map((s) => s.trim()).join(', ');
            const i = block.indent;
            edits = [edit(block.close + 1, block.close + 1, `\n${i}${sel} {\n${i}  outline: 2px solid ${ring};\n${i}  outline-offset: 2px;\n${i}}`)];
          }
          emit({ line: d.line, message: `${block.selector || 'inline style'} removes the outline and no :focus-visible style replaces it`, edits, fix: edits ? `add ${sel} { outline: 2px solid ${ring}; outline-offset: 2px }` : null, suggestion: edits ? null : 'Remove the reset, or add a :focus-visible rule with a 2px outline and 2px offset.' });
        }
      }
      for (const list of doc.classLists) {
        const tok = list.tokens.find((t) => parseClass(t.name).base === 'outline-none' && parseClass(t.name).variants.every((v) => v === 'focus'));
        if (!tok) continue;
        const has = list.tokens.some((t) => {
          const p = parseClass(t.name);
          return p.variants.some((v) => v === 'focus-visible' || v === 'focus') && /^(ring|outline(?!-none)|shadow|border)/.test(p.base);
        });
        if (has) continue;
        const bg = list.element === null ? null : twBackground(doc, ctx, { ...list, tokens: [], element: list.element });
        const colour = onColor(bg?.hex ?? '#ffffff') === '#ffffff' ? 'white' : 'black';
        const add = ` focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${colour}`;
        const ok = list.editable && fitsQuote(add, list.quote);
        emit({ line: list.line, message: `${tok.name} with no focus-visible: ring or outline in the same class list`, edits: ok ? [edit(tok.end, tok.end, add)] : null, fix: ok ? `add${add}` : null, suggestion: ok ? null : `Add${add}.` });
      }
    },
  },
  {
    id: 'reduced-motion',
    severity: 'trust',
    title: 'Motion without a prefers-reduced-motion guard',
    why: 'Interface motion can make some people dizzy or nauseous; the system setting exists so software can respect it (WCAG 2.2, SC 2.3.3).',
    ref: ref('references/motion.md', '10. Reduced motion'),
    fixes: 'some',
    check(doc, ctx, emit) {
      if (doc.platform) return; // native-reduced-motion
      if (ctx.reducedMotion || doc.signals.has('reduced-motion') || doc.blocks.some((b) => b.media.some((m) => /prefers-reduced-motion/.test(m)))) return;
      const moving = doc.blocks.flatMap((b) => b.decls.filter((d) => (MOTION.test(d.prop) && !/^(none|0s?)$/.test(d.value.trim())) || (d.prop === 'scroll-behavior' && d.value.trim() === 'smooth')));
      if (moving.length) {
        const sheet = [...doc.sheets].reverse().find((s) => s.editable);
        let edits = null;
        if (sheet) {
          let at = sheet.end;
          while (at > sheet.start && /\s/.test(doc.source[at - 1])) at--;
          const i = sheet.indent;
          const guard = [
            '@media (prefers-reduced-motion: reduce) {',
            '  *,',
            '  *::before,',
            '  *::after {',
            '    animation-duration: 0.01ms !important;',
            '    animation-iteration-count: 1 !important;',
            '    transition-duration: 0.01ms !important;',
            '    scroll-behavior: auto !important;',
            '  }',
            '}',
          ].map((l) => i + l).join('\n');
          edits = [edit(at, at, `${at > sheet.start ? '\n\n' : ''}${guard}`)];
        }
        emit({ line: moving[0].line, message: `${moving.length} transition or animation declaration${moving.length === 1 ? '' : 's'}, and no reduced-motion query`, edits, fix: edits ? 'append a prefers-reduced-motion: reduce block that stops animation and transition time' : null, suggestion: edits ? null : 'Add @media (prefers-reduced-motion: reduce) and keep fades, drop travel, scale and bounce; in React use a reduced-motion hook.' });
      }
      for (const list of doc.classLists) {
        for (const t of list.tokens) {
          const p = parseClass(t.name);
          if (p.variants.some((v) => /^motion-/.test(v))) continue;
          if (/^animate-(bounce|ping|pulse|\[.+\])$/.test(p.base)) {
            const name = `motion-safe:${t.name}`;
            const ok = list.editable;
            emit({ line: list.line, message: `${t.name} runs for everyone, including people who asked for less motion`, edits: ok ? [edit(t.start, t.end, name)] : null, fix: ok ? `${t.name} → ${name}` : null, suggestion: ok ? null : `Use ${name}.` });
          } else if (/^animate-spin$/.test(p.base)) {
            emit({ line: list.line, message: `${t.name} without a motion-reduce: alternative`, suggestion: 'A busy indicator may keep turning, but slow it (motion-reduce:animate-[spin_1.5s_linear_infinite]) or swap it for a static label.' });
          } else if (p.variants.some((v) => /hover|focus|group-hover/.test(v)) && /^(scale|translate|rotate|-?translate)-/.test(p.base)) {
            emit({ line: list.line, message: `${t.name} moves on hover for everyone`, suggestion: `Prefix with motion-safe: (motion-safe:${t.name}) so people who reduce motion get a colour or shadow change instead.` });
          }
        }
      }
    },
  },
  {
    id: 'transition-all',
    severity: 'cheap',
    title: 'transition: all',
    why: 'It animates whatever changes next, including layout properties nobody meant to animate, and stutters.',
    ref: ref('references/performance.md', '3. Where the animation runs'),
    fixes: 'some',
    check(doc, ctx, emit) {
      for (const block of doc.blocks) {
        for (const d of block.decls) {
          if (d.prop !== 'transition' && d.prop !== 'transition-property') continue;
          const ls = layers(d.value);
          const allIdx = ls.findIndex((l) => l.prop === 'all');
          if (allIdx < 0) continue;
          const props = changedProps(doc, block);
          let edits = null;
          let value = '';
          if (props.length && ls.length === 1) {
            value = d.prop === 'transition-property' ? props.join(', ') : props.map((p) => ls[0].text.trim().replace(/(^|\s)all(\s|$)/, `$1${p}$2`)).join(', ');
            const e = replaceValue(d, value);
            edits = e ? [e] : null;
          }
          emit({ line: d.line, message: `${block.selector || 'inline style'} { ${d.prop}: ${short(d.value)} }`, edits, fix: edits ? `name what changes: ${value}` : null, suggestion: edits ? null : props.length ? `Use: ${d.prop}: ${props.join(', ')}` : 'Name the properties that change (opacity, transform, background-color), not all.' });
        }
      }
      for (const list of doc.classLists) {
        const t = list.tokens.find((x) => parseClass(x.name).base === 'transition-all');
        if (!t) continue;
        const layoutState = list.tokens.some((x) => {
          const p = parseClass(x.name);
          return p.variants.length && /^-?(w|h|min-w|min-h|max-w|max-h|p[xytrblse]?|m[xytrblse]?|top|left|right|bottom|inset|gap)-/.test(p.base);
        });
        const name = t.name.replace(/transition-all$/, 'transition');
        const ok = list.editable && !layoutState;
        emit({ line: list.line, message: `${t.name} animates every property that changes`, edits: ok ? [edit(t.start, t.end, name)] : null, fix: ok ? `${t.name} → ${name} (colours, opacity, shadow, transform)` : null, suggestion: ok ? null : 'Use transition (or transition-colors, transition-transform), and stop changing layout utilities on hover.' });
      }
    },
  },
  {
    id: 'layout-animation',
    severity: 'cheap',
    title: 'Animating a layout property',
    why: 'width, height, top, left, margin and padding force layout on every frame and move their neighbours.',
    ref: ref('references/performance.md', '3. Where the animation runs'),
    fixes: 'none',
    check(doc, ctx, emit) {
      for (const block of doc.blocks) {
        for (const d of block.decls) {
          if (block.keyframes && LAYOUT.test(d.prop) && !/^(font-size)$/.test(d.prop)) {
            emit({ line: d.line, message: `@keyframes step changes ${d.prop}`, suggestion: 'Animate transform (translate, scale) or opacity; for height: auto, animate grid-template-rows from 0fr to 1fr.' });
            break;
          }
          if (d.prop !== 'transition' && d.prop !== 'transition-property') continue;
          const bad = layers(d.value).map((l) => l.prop).filter((p) => LAYOUT.test(p));
          if (bad.length) emit({ line: d.line, message: `${block.selector || 'inline style'} transitions ${bad.join(', ')}`, suggestion: 'Animate transform or opacity instead; for an expanding panel, animate grid-template-rows 0fr → 1fr.' });
        }
      }
      for (const list of doc.classLists) {
        const t = list.tokens.find((x) => /^transition-\[(width|height|max-height|top|left|margin|padding)/.test(parseClass(x.name).base));
        if (t) emit({ line: list.line, message: `${t.name} animates a layout property`, suggestion: 'Use transition-transform or transition-opacity with scale/translate utilities.' });
      }
    },
  },
  {
    id: 'small-text',
    severity: 'cheap',
    title: 'Text smaller than 12px',
    why: 'Below about 12px text stops being reliably legible on ordinary screens; body copy belongs at 16 to 17px.',
    ref: ref('references/typography.md', '6. Setting text: measure, leading, spacing, alignment'),
    fixes: 'none',
    check(doc, ctx, emit) {
      if (doc.platform) {
        // Native sizes are pt, dp or sp: Apple's minimum is 11 pt (Apple HIG, Accessibility) and Material's smallest step 11 sp.
        const unit = doc.platform === 'swiftui' ? 'pt' : doc.platform === 'compose' ? 'sp' : doc.platform === 'flutter' ? 'logical px' : 'dp';
        for (const block of doc.blocks) for (const d of block.decls) {
          const len = d.prop === 'font-size' ? readLength(d.value) : null;
          if (len && len.n < 11) emit({ line: d.line, message: `${block.selector || 'Text'} font size ${len.n} ${unit} is under 11`, suggestion: doc.platform === 'swiftui' ? 'Use .caption2 (11 pt) at the very least, and .body (17 pt) for running text.' : 'Use 11 at the very least (Material labelSmall), and 14 to 16 (bodyMedium, bodyLarge) for running text.' });
        }
        return;
      }
      for (const block of doc.blocks) {
        if (block.keyframes) continue;
        for (const d of block.decls) {
          if (d.prop !== 'font-size') continue;
          const px = fontPx(d.value);
          if (px !== null && px < 12) emit({ line: d.line, message: `${block.selector || 'inline style'} { font-size: ${d.value} } is ${Math.round(px * 10) / 10}px`, suggestion: `Use 0.75rem (12px) at the very least for captions, ${isProse(block.selector) ? 'and 1rem (16px) or more for body copy' : 'and keep body copy at 1rem (16px) or more'}.` });
        }
      }
      for (const list of doc.classLists) {
        for (const t of list.tokens) {
          const s = utilityFontSize(parseClass(t.name).base);
          if (s && s.px < 12) emit({ line: list.line, message: `${t.name} is ${s.px}px`, suggestion: 'Use text-xs (12px) at the very least; body copy at text-base (16px).' });
        }
      }
    },
  },
  {
    id: 'px-font-size',
    severity: 'polish',
    title: 'Font size in px',
    why: 'Pixel font sizes ignore the reader\'s own default text size; rem follows it (WCAG 2.2, SC 1.4.4 asks text to scale to 200%).',
    ref: ref(A11Y, '9. Visual: contrast, spacing, zoom, modes'),
    fixes: 'none',
    check(doc, ctx, emit) {
      if (doc.platform) return; // rem has no native equivalent; native-text-scaling covers it
      for (const block of doc.blocks) {
        if (block.keyframes || isRoot(block.selector)) continue;
        for (const d of block.decls) {
          if (d.prop !== 'font-size') continue;
          const len = readLength(d.value);
          if (!len || len.unit !== 'px' || len.n < 12) continue;
          const rem = `${Number((len.n / ctx.rootFontPx).toFixed(4))}rem`;
          emit({ line: d.line, message: `${block.selector || 'inline style'} { font-size: ${d.value} }`, suggestion: `font-size: ${rem}${ctx.rootFontPx !== 16 ? ` (the root is ${ctx.rootFontPx}px here)` : ''}, ideally a step of the type scale (--sn-text-*).` });
        }
      }
      for (const list of doc.classLists) {
        for (const t of list.tokens) {
          const s = utilityFontSize(parseClass(t.name).base);
          if (!s || !s.arbitrary || s.unit !== 'px' || s.px < 12) continue;
          const named = Object.entries({ xs: 12, sm: 14, base: 16, lg: 18, xl: 20, '2xl': 24, '3xl': 30, '4xl': 36, '5xl': 48 }).sort((a, b) => Math.abs(a[1] - s.px) - Math.abs(b[1] - s.px))[0];
          emit({ line: list.line, message: `${t.name} is a fixed pixel size`, suggestion: `Use the type scale: text-${named[0]} (${named[1]}px, in rem).` });
        }
      }
    },
  },
  {
    id: 'tight-leading',
    severity: 'cheap',
    title: 'Line height below 1.4 on body text',
    why: 'Tight leading makes lines of running text hard to track from one to the next (WCAG 2.2, SC 1.4.12 tests at 1.5).',
    ref: ref('references/typography.md', '6. Setting text: measure, leading, spacing, alignment'),
    fixes: 'some',
    check(doc, ctx, emit) {
      for (const block of doc.blocks) {
        if (block.keyframes || !isProse(block.selector)) continue;
        const sizeDecl = last(block.decls, /^(font-size|font)$/);
        const size = sizeDecl ? (sizeDecl.prop === 'font-size' ? fontPx(sizeDecl.value) : null) : 16;
        if (size === null || size >= 24) continue; // a size set by a token or clamp(): display text may be tight on purpose
        for (const d of block.decls) {
          if (d.prop !== 'line-height') continue;
          const len = readLength(d.value);
          if (!len) continue;
          const ratio = len.unit === '' ? len.n : len.unit === '%' ? len.n / 100 : len.unit === 'px' ? len.n / size : len.unit === 'em' ? len.n : null;
          if (ratio === null || ratio >= 1.4) continue;
          const safe = isTextOnly(block.selector) || /^(body|html)$/.test(block.selector.trim());
          const e = safe && (len.unit === '' || len.unit === '%') ? replaceValue(d, '1.5') : null;
          emit({ line: d.line, message: `${block.selector} { line-height: ${d.value} }`, edits: e ? [e] : null, fix: e ? `line-height: ${d.value} → 1.5` : null, suggestion: e ? null : 'line-height: 1.5 for running text (1.4 to 1.6).' });
        }
      }
      for (const list of doc.classLists) {
        const tag = list.element !== null ? doc.elements[list.element]?.tag : null;
        if (!tag || !TEXT_TAG.has(tag)) continue;
        const ps = list.tokens.map((t) => ({ t, p: parseClass(t.name) })).filter(({ p }) => !p.variants.length);
        const size = ps.map(({ p }) => utilityFontSize(p.base)).find(Boolean)?.px ?? 16;
        if (size >= 24) continue;
        const lead = ps.find(({ p }) => utilityLeading(p.base, size) !== null);
        if (!lead || utilityLeading(lead.p.base, size) >= 1.4) continue;
        const ok = list.editable;
        emit({ line: list.line, message: `<${tag}> with ${lead.t.name}`, edits: ok ? [edit(lead.t.start, lead.t.end, 'leading-normal')] : null, fix: ok ? `${lead.t.name} → leading-normal (1.5)` : null, suggestion: ok ? null : 'Use leading-normal or leading-relaxed.' });
      }
    },
  },
  {
    id: 'long-measure',
    severity: 'polish',
    title: 'Lines longer than about 75 characters',
    why: 'Long lines make the eye lose its place on the way back to the next line; 45 to 75 characters reads best.',
    ref: ref('references/typography.md', '6. Setting text: measure, leading, spacing, alignment'),
    fixes: 'some',
    check(doc, ctx, emit) {
      const measure = ctx.measureToken ? 'var(--sn-measure)' : '30em';
      for (const block of doc.blocks) {
        if (block.keyframes || !isProse(block.selector)) continue;
        const size = fontPx(last(block.decls, /^font-size$/)?.value ?? '') ?? 16;
        for (const d of block.decls) {
          if (d.prop !== 'max-width' && d.prop !== 'width') continue;
          const len = readLength(d.value);
          if (!len) continue;
          // ch is the width of the zero: a line of N ch holds about 1.2 N characters of text
          const chars = len.unit === 'ch' ? len.n * 1.2 : len.unit === 'px' ? len.n / (size * 0.45) : len.unit === 'rem' ? (len.n * 16) / (size * 0.45) : len.unit === 'em' ? len.n / 0.45 : null;
          if (chars === null || chars <= 80) continue;
          const e = isTextOnly(block.selector) && d.prop === 'max-width' ? replaceValue(d, measure) : null;
          emit({ line: d.line, message: `${block.selector} { ${d.prop}: ${d.value} } allows about ${Math.round(chars)} characters a line (estimate, at 0.45em a character)`, edits: e ? [e] : null, fix: e ? `max-width: ${d.value} → ${measure}` : null, suggestion: e ? null : `Keep the container, and give its running text max-width: ${measure}.` });
        }
      }
      for (const list of doc.classLists) {
        const tag = list.element !== null ? doc.elements[list.element]?.tag : null;
        if (!tag || !TEXT_TAG.has(tag)) continue;
        const t = list.tokens.find((x) => !parseClass(x.name).variants.length && utilityMaxWidth(parseClass(x.name).base));
        if (!t) continue;
        const w = utilityMaxWidth(parseClass(t.name).base);
        const chars = w.ch ?? w.px / 8;
        if (chars <= 80) continue;
        const ok = list.editable && Number.isFinite(chars);
        emit({ line: list.line, message: `<${tag}> with ${t.name} allows about ${Number.isFinite(chars) ? Math.round(chars) : 'unlimited'} characters a line`, edits: ok ? [edit(t.start, t.end, 'max-w-prose')] : null, fix: ok ? `${t.name} → max-w-prose (65ch)` : null, suggestion: ok ? null : 'Use max-w-prose (65ch) on running text.' });
      }
    },
  },
  {
    id: 'off-scale-spacing',
    severity: 'polish',
    title: 'Spacing off the 4-point scale',
    why: 'Gaps that are almost equal read as mistakes, and grouping only works when the steps are clearly different.',
    ref: ref('references/layout.md', '1. Spacing: the system'),
    fixes: 'some',
    check(doc, ctx, emit) {
      const tokens = [...ctx.spaceTokens.entries()].sort((a, b) => a[0] - b[0]);
      for (const block of doc.blocks) {
        if (block.keyframes) continue;
        for (const d of block.decls) {
          if (!SPACING.test(d.prop)) continue;
          const parts = [...d.value.matchAll(/\S+/g)];
          if (!parts.length || parts.some((m) => !/^(-?\d*\.?\d+(px|rem|em|%)?|auto|inherit|initial)$/.test(m[0]))) continue;
          const edits = [];
          const notes = [];
          for (const m of parts) {
            const len = readLength(m[0]);
            if (!len || len.unit !== 'px') continue;
            const v = len.n;
            if (v <= 2) continue; // hairlines, and negative values, which are optical nudges by intent
            const onScale = tokens.length ? ctx.spaceTokens.has(v) : v % 4 === 0;
            if (onScale) continue;
            const nearest = tokens.length ? tokens.reduce((best, [px]) => (Math.abs(px - v) < Math.abs(best - v) ? px : best), tokens[0][0]) : Math.round(v / 4) * 4;
            if (Math.abs(nearest - v) > tolerance(v) || nearest === 0) {
              const lo = Math.floor(v / 4) * 4;
              notes.push(doc.platform ? `${v} (between ${lo} and ${lo + 4}: choose by grouping)` : `${m[0]} (between ${lo}px and ${lo + 4}px: choose by grouping)`);
              continue;
            }
            const token = tokens.length ? `var(${ctx.spaceTokens.get(nearest)})` : `${nearest}px`;
            const e = replacePart(d, m.index, m.index + m[0].length, token);
            if (e) edits.push(e);
            else notes.push(doc.platform ? `${camel(d.prop)}: ${v} → ${nearest}` : `${m[0]} → ${token}`);
          }
          if (!edits.length && !notes.length) continue;
          emit({
            line: d.line,
            message: doc.platform ? `${block.selector || 'style'} { ${camel(d.prop)}: ${d.value.replace(/px\b/g, '')} }` : `${block.selector || 'inline style'} { ${d.prop}: ${d.value} }`,
            edits: edits.length ? edits : null,
            fix: edits.length ? `snap to the scale: ${edits.map((e) => e.text).join(' ')}` : null,
            suggestion: notes.length ? `Off the scale: ${notes.join('; ')}.` : null,
          });
        }
      }
      for (const list of doc.classLists) {
        for (const t of list.tokens) {
          const p = parseClass(t.name);
          const s = utilitySpacing(p.base);
          if (!s || !s.arbitrary || p.negative || s.px % 4 === 0 || s.px <= 2) continue;
          const nearest = Math.round(s.px / 4) * 4;
          const cls = Math.abs(nearest - s.px) <= tolerance(s.px) ? spacingClass(s.prefix, nearest) : null;
          const name = cls ? `${t.name.slice(0, t.name.length - p.base.length - (p.negative ? 1 : 0))}${p.negative ? '-' : ''}${cls}` : null;
          const ok = name && list.editable;
          emit({ line: list.line, message: `${t.name} is off the 4-point scale`, edits: ok ? [edit(t.start, t.end, name)] : null, fix: ok ? `${t.name} → ${name}` : null, suggestion: ok ? null : `Use a scale step (${s.prefix}-${Math.floor(s.px / 4)} or ${s.prefix}-${Math.ceil(s.px / 4)}), chosen by grouping.` });
        }
      }
    },
  },
  {
    id: 'hardcoded-token',
    severity: 'polish',
    title: 'A literal value where a token exists',
    why: 'A copied value drifts the first time the token changes; a token keeps light, dark and high contrast in step.',
    ref: ref('references/systems.md', '2. Token tiers and a naming model'),
    fixes: 'auto',
    check(doc, ctx, emit) {
      for (const block of doc.blocks) {
        if (block.keyframes) continue;
        for (const d of block.decls) {
          if (/^(color|background|background-color|border(-[\w-]+)?-color|border(-(top|right|bottom|left))?|outline(-color)?|fill|stroke|caret-color|accent-color|text-decoration-color)$/.test(d.prop)) {
            for (const c of colorsIn(d.value)) {
              const name = c.alpha === 1 ? ctx.colorTokens.get(c.hex) : null;
              if (!name) continue;
              const e = replacePart(d, c.index, c.index + c.text.length, `var(${name})`);
              emit({ line: d.line, message: `${block.selector || 'inline style'} { ${d.prop}: ${short(d.value)} } repeats ${name}`, edits: e ? [e] : null, fix: e ? `${c.text} → var(${name})` : null, suggestion: e ? null : `Use var(${name}).` });
            }
          }
          if (SPACING.test(d.prop) && ctx.spaceTokens.size) {
            const parts = [...d.value.matchAll(/\S+/g)];
            if (parts.some((m) => !/^(-?\d*\.?\d+(px|rem|em|%)?|auto|inherit|initial)$/.test(m[0]))) continue;
            const edits = [];
            for (const m of parts) {
              const len = readLength(m[0]);
              if (!len || len.unit !== 'px' || len.n <= 0 || !ctx.spaceTokens.has(len.n)) continue;
              const e = replacePart(d, m.index, m.index + m[0].length, `var(${ctx.spaceTokens.get(len.n)})`);
              if (e) edits.push(e);
            }
            if (edits.length) emit({ line: d.line, message: `${block.selector || 'inline style'} { ${d.prop}: ${d.value} } repeats the spacing tokens`, edits, fix: edits.map((e) => e.text).join(' ') });
          }
          if (/^border(-[\w-]+)?-radius$/.test(d.prop) && ctx.radiusTokens.size) {
            const len = readLength(d.value);
            if (len && len.unit === 'px' && ctx.radiusTokens.has(len.n)) {
              const e = replaceValue(d, `var(${ctx.radiusTokens.get(len.n)})`);
              emit({ line: d.line, message: `${block.selector || 'inline style'} { ${d.prop}: ${d.value} } repeats ${ctx.radiusTokens.get(len.n)}`, edits: e ? [e] : null, fix: e ? e.text : null, suggestion: e ? null : `Use var(${ctx.radiusTokens.get(len.n)}).` });
            }
          }
        }
      }
      for (const list of doc.classLists) {
        for (const t of list.tokens) {
          const p = parseClass(t.name);
          const s = utilitySpacing(p.base);
          if (!s || !s.arbitrary || s.px % 4 !== 0) continue;
          const cls = spacingClass(s.prefix, s.px);
          if (!cls) continue;
          const name = `${t.name.slice(0, t.name.length - p.base.length - (p.negative ? 1 : 0))}${p.negative ? '-' : ''}${cls}`;
          const ok = list.editable;
          emit({ line: list.line, message: `${t.name} is an arbitrary value for a step the scale has`, edits: ok ? [edit(t.start, t.end, name)] : null, fix: ok ? `${t.name} → ${name}` : null, suggestion: ok ? null : `Use ${name}.` });
        }
      }
    },
  },
  {
    id: 'scatter',
    severity: 'polish',
    title: 'Near-duplicate radii, colours or shadows',
    why: 'Values that are almost the same read as accidents and multiply with every change; one scale each keeps the product coherent.',
    ref: ref('references/consistency.md', '2. Tokens: one scale for each thing'),
    fixes: 'none',
    check(doc, ctx, emit) {
      const radii = new Map();
      const colours = new Map();
      const shadows = new Map();
      for (const block of doc.blocks) {
        if (block.keyframes) continue;
        for (const d of block.decls) {
          if (d.prop === 'border-radius') {
            const len = readLength(d.value);
            if (len && len.unit === 'px' && len.n > 0 && len.n < 999) if (!radii.has(len.n)) radii.set(len.n, d.line);
          } else if (d.prop === 'box-shadow' && !/^(none|var\()/.test(d.value.trim())) {
            if (!shadows.has(d.value.trim())) shadows.set(d.value.trim(), d.line);
          } else if (/color$|^background$|^border$|^fill$|^stroke$/.test(d.prop)) {
            for (const c of colorsIn(d.value)) if (c.alpha === 1 && !colours.has(c.hex)) colours.set(c.hex, d.line);
          }
        }
      }
      for (const list of doc.classLists) {
        for (const t of list.tokens) {
          const p = parseClass(t.name);
          const r = p.base.match(/^rounded(?:-[trbl]{1,2})?-\[(\d+)px\]$/);
          if (r && !radii.has(Number(r[1]))) radii.set(Number(r[1]), list.line);
          for (const kind of ['text', 'bg', 'border']) {
            const c = utilityColor(p.base, kind);
            if (c?.arbitrary && !colours.has(c.hex)) colours.set(c.hex, list.line);
          }
        }
      }
      if (radii.size >= 4) {
        const sorted = [...radii.keys()].sort((a, b) => a - b);
        const groups = [];
        for (const v of sorted) {
          const g = groups[groups.length - 1];
          if (g && v - g[0] <= Math.max(2, g[0] * 0.25)) g.push(v);
          else groups.push([v]);
        }
        if (groups.some((g) => g.length > 1)) {
          const names = ['xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl'];
          const scale = groups.slice(0, 7).map((g, i) => `--radius-${names[i]}: ${g[Math.floor((g.length - 1) / 2)]}px;`).join(' ');
          emit({ line: radii.get(sorted[0]), message: `${radii.size} different corner radii: ${sorted.map((v) => `${v}px`).join(', ')}`, suggestion: `Cluster them into one scale and use the tokens: ${scale}` });
        }
      }
      const hexes = [...colours.keys()];
      const lab = (h) => { const o = parse(h); const r = (o.h * Math.PI) / 180; return [o.l, o.c * Math.cos(r), o.c * Math.sin(r)]; };
      const seen = new Set();
      for (const h of hexes) {
        if (seen.has(h)) continue;
        const a = lab(h);
        const near = hexes.filter((x) => x !== h && !seen.has(x) && Math.hypot(...lab(x).map((v, i) => v - a[i])) < 0.01);
        if (!near.length) continue;
        [h, ...near].forEach((x) => seen.add(x));
        emit({ line: colours.get(h), message: `${[h, ...near].join(', ')} are near-identical colours`, suggestion: `Choose one, give it a role token (for example --color-text-secondary) and use it everywhere.` });
      }
      if (shadows.size >= 4) emit({ line: [...shadows.values()][0], message: `${shadows.size} different box-shadow values`, suggestion: 'Define three or four elevation tokens (assets/tokens.css has --sn-shadow-1 to --sn-shadow-4: a tight contact shadow plus a wide ambient one) and use only those.' });
    },
  },
  {
    id: 'tap-target-min',
    severity: 'trust',
    title: 'Target smaller than 24 × 24 CSS px',
    why: 'Small targets are missed and mis-tapped, worst for people with tremor or on the move (WCAG 2.2, SC 2.5.8, unless spaced or inline).',
    ref: ref(A11Y, '11. Touch and pointer'),
    fixes: 'none',
    check(doc, ctx, emit) {
      targets(doc, (where, size, line) => {
        if (size < 24) emit({ line, message: `${where} is ${size}px in one dimension`, suggestion: 'Give it min-height and min-width of 24px at the very least (44px recommended), or grow the hit area with padding or a pseudo-element.' });
      });
    },
  },
  {
    id: 'tap-target',
    severity: 'polish',
    title: 'Target smaller than the recommended 44 × 44',
    why: 'Apple recommends 44 × 44 pt and Material 48 × 48 dp; at that size a thumb hits first time.',
    ref: ref(A11Y, '11. Touch and pointer'),
    fixes: 'none',
    check(doc, ctx, emit) {
      targets(doc, (where, size, line) => {
        if (size >= 24 && size < 44) emit({ line, message: `${where} is ${size}px in one dimension`, suggestion: 'On touch layouts, make the hit area 44px (the visible shape may stay smaller).' });
      });
    },
  },
  {
    id: 'zoom-disabled',
    severity: 'trust',
    title: 'Pinch-zoom is disabled',
    why: 'People who need larger text cannot read the page (WCAG 2.2, SC 1.4.4).',
    ref: ref(A11Y, '9. Visual: contrast, spacing, zoom, modes'),
    fixes: 'auto',
    check(doc, ctx, emit) {
      for (const el of doc.elements) {
        if (el.tag !== 'meta') continue;
        const name = el.attrs.find((a) => a.name === 'name');
        const content = el.attrs.find((a) => a.name === 'content');
        if (!name || !/^viewport$/i.test(name.value || '') || !content?.value) continue;
        const parts = content.value.split(',');
        const keep = parts.filter((p) => !/^\s*user-scalable\s*=\s*(no|0)\s*$/i.test(p) && !(/^\s*maximum-scale\s*=/i.test(p) && Number(p.split('=')[1]) < 2));
        if (keep.length === parts.length) continue;
        const sep = /,\s/.test(content.value) ? ', ' : ',';
        const value = keep.map((p) => p.trim()).join(sep);
        const ok = content.start >= 0 && !content.dynamic && content.quote && fitsQuote(value, content.quote) && doc.source.slice(content.start, content.end) === content.value;
        emit({ line: el.line, message: `viewport content="${content.value}"`, edits: ok ? [edit(content.start, content.end, value)] : null, fix: ok ? `content="${value}"` : null, suggestion: ok ? null : 'Remove user-scalable=no and maximum-scale.' });
      }
    },
  },
  {
    id: 'img-alt',
    severity: 'trust',
    title: 'Image without alt text',
    why: 'A screen reader announces the file name or nothing; the image\'s meaning is lost (WCAG 2.2, SC 1.1.1).',
    ref: ref(A11Y, '3. Perceivable'),
    fixes: 'none',
    check(doc, ctx, emit) {
      for (const el of doc.elements) {
        if (el.tag !== 'img') continue;
        if (el.attrs.some((a) => /^(alt|:alt|v-bind:alt|\[alt\]|\[attr\.alt\]|\{…\})$/.test(a.name) || (a.name === 'aria-hidden' && a.value === 'true') || (a.name === 'role' && /presentation|none/.test(a.value || '')))) continue;
        emit({ line: el.line, message: '<img> has no alt attribute', suggestion: 'Describe what the image says in context (alt="…"), or alt="" if it is decorative. Only a person who knows why the image is there can write it.' });
      }
    },
  },
  {
    id: 'unlabelled-control',
    severity: 'trust',
    title: 'Form control without a label',
    why: 'Without a programmatic label a screen reader announces only "edit text", and a placeholder disappears as soon as people type (WCAG 2.2, SC 1.3.1, 4.1.2).',
    ref: ref(A11Y, '6. Robust: semantics and ARIA'),
    fixes: 'none',
    check(doc, ctx, emit) {
      const fors = new Set();
      for (const el of doc.elements) {
        if (el.tag !== 'label') continue;
        for (const a of el.attrs) if ((a.name === 'for' || a.name === 'htmlFor') && a.value) fors.add(a.value);
      }
      for (const el of doc.elements) {
        if (!/^(input|select|textarea)$/.test(el.tag)) continue;
        const attr = (n) => el.attrs.find((a) => a.name === n);
        const type = (attr('type')?.value || 'text').toLowerCase();
        if (/^(hidden|submit|button|reset|image)$/.test(type)) continue;
        if (el.attrs.some((a) => /aria-label|aria-labelledby|^title$|^\{…\}$|^\[attr\.aria-label|^:aria-label/.test(a.name))) continue;
        const id = attr('id')?.value;
        if (id && fors.has(id)) continue;
        let p = el.parent;
        let wrapped = false;
        while (p !== null && p !== undefined) {
          if (doc.elements[p].tag === 'label') { wrapped = true; break; }
          p = doc.elements[p].parent;
        }
        if (wrapped) continue;
        const ph = attr('placeholder')?.value;
        emit({ line: el.line, message: `<${el.tag}${id ? ` id="${id}"` : ''}> has no label${ph ? ` (placeholder "${short(ph)}" is not one)` : ''}`, suggestion: `Add a visible <label for="${id || 'field-id'}">…</label>; use aria-label only when the purpose is shown another way.` });
      }
    },
  },
  {
    id: 'clickable-div',
    severity: 'trust',
    title: 'Click handler on a non-interactive element',
    why: 'It cannot be reached or activated from the keyboard and is invisible to assistive technology (WCAG 2.2, SC 2.1.1).',
    ref: ref(A11Y, '6. Robust: semantics and ARIA'),
    fixes: 'none',
    check(doc, ctx, emit) {
      for (const el of doc.elements) {
        if (!/^(div|span|li|p|img|td|tr|section|article|label)$/.test(el.tag)) continue;
        const click = el.attrs.find((a) => /^(onclick|onClick|on:click|\(click\))$|^(@click|v-on:click)(\.|$)/.test(a.name));
        if (!click) continue;
        const role = el.attrs.find((a) => a.name === 'role');
        const tab = el.attrs.some((a) => /^(tabindex|tabIndex|:tabindex)$/.test(a.name));
        if (role && tab) continue;
        emit({ line: el.line, message: `<${el.tag} ${click.name}=…> without a role and tabindex`, suggestion: 'Use <button type="button"> (or <a href> for navigation): focus, Enter and Space, and the role come with it. Reset its styles with appearance: none if needed.' });
      }
    },
  },
  {
    id: 'heading-skip',
    severity: 'cheap',
    title: 'Heading levels skip',
    why: 'Screen-reader users move by headings; a jump from h1 to h3 suggests a missing section and breaks the outline.',
    ref: ref(A11Y, '8. Screen readers'),
    fixes: 'none',
    check(doc, ctx, emit) {
      let prev = 0;
      for (const el of doc.elements) {
        const m = /^h([1-6])$/.exec(el.tag);
        if (!m) continue;
        const level = Number(m[1]);
        if (prev && level > prev + 1) emit({ line: el.line, message: `<h${level}> follows <h${prev}>`, suggestion: `Use <h${prev + 1}> and style it to look as it should; the level is structure, the size is CSS.` });
        prev = level;
      }
    },
  },
  {
    id: 'missing-lang',
    severity: 'trust',
    title: 'Page language not declared',
    why: 'Screen readers pick pronunciation from lang; without it a page is read in the wrong voice (WCAG 2.2, SC 3.1.1).',
    ref: ref(A11Y, '5. Understandable'),
    fixes: 'none',
    check(doc, ctx, emit) {
      for (const el of doc.elements) {
        if (el.tag !== 'html') continue;
        if (el.attrs.some((a) => /^(lang|:lang|\[lang\]|\[attr\.lang\]|xml:lang|\{…\})$/.test(a.name) && (a.dynamic || a.value))) continue;
        emit({ line: el.line, message: '<html> has no lang attribute', suggestion: 'Add the page\'s language, for example <html lang="en-GB">. Only the author knows which it is.' });
      }
    },
  },
  {
    id: 'z-index-escalation',
    severity: 'polish',
    title: 'z-index escalation',
    why: 'Values like 9999 come from an arms race between layers nobody planned; the next overlay needs 99999.',
    ref: ref('references/systems.md', '6. Scales beyond colour'),
    fixes: 'none',
    check(doc, ctx, emit) {
      const values = [];
      for (const b of doc.blocks) for (const d of b.decls) if (d.prop === 'z-index' && /^-?\d+$/.test(d.value.trim())) values.push({ v: Number(d.value), line: d.line });
      for (const l of doc.classLists) for (const t of l.tokens) { const m = parseClass(t.name).base.match(/^z-(?:\[(\d+)\]|(\d+))$/); if (m) values.push({ v: Number(m[1] ?? m[2]), line: l.line }); }
      if (!values.length) return;
      const distinct = [...new Set(values.map((x) => x.v))].sort((a, b) => a - b);
      const max = values.reduce((a, b) => (b.v > a.v ? b : a));
      if (max.v < 100 && distinct.length < 6) return;
      emit({ line: max.line, message: `z-index values ${distinct.join(', ')}`, suggestion: 'Name the layers once and use only those: --z-raised: 1; --z-dropdown: 10; --z-sticky: 20; --z-overlay: 30; --z-modal: 40; --z-toast: 50 (convention).' });
    },
  },
  {
    id: 'important-density',
    severity: 'polish',
    title: 'Many !important declarations',
    why: 'Each !important wins a specificity fight by ending the cascade, so the next change needs another one.',
    ref: ref('references/systems.md', '17. Common failures'),
    fixes: 'none',
    check(doc, ctx, emit) {
      let total = 0;
      let important = 0;
      let line = 0;
      for (const b of doc.blocks) {
        if (b.media.some((m) => /prefers-reduced-motion|forced-colors|print/.test(m))) continue;
        for (const d of b.decls) {
          total++;
          if (d.important) { important++; line ||= d.line; }
        }
      }
      for (const l of doc.classLists) for (const t of l.tokens) { total++; if (parseClass(t.name).important) { important++; line ||= l.line; } }
      if (important >= 5 && important / Math.max(1, total) >= 0.1) emit({ line, message: `${important} of ${total} declarations are !important`, suggestion: 'Lower the specificity of the rules being fought (one class each, cascade layers with @layer) and remove the !important flags.' });
    },
  },
  ...NATIVE_RULES,
];

/** Interactive things with an explicit small size: calls back (where, px, line). */
function targets(doc, report) {
  if (doc.platform) return; // CSS px and selectors: native-touch-target measures pt and dp
  for (const block of doc.blocks) {
    if (block.keyframes || !isInteractive(block.selector) || /:(hover|focus|active)/.test(block.selector)) continue;
    const dims = ['height', 'min-height', 'width', 'min-width'].map((p) => [p, last(block.decls, new RegExp(`^${p}$`))]);
    const px = (d) => { const l = d && readLength(d.value); return l && l.unit === 'px' ? l.n : null; };
    const h = Math.max(px(dims[0][1]) ?? -1, px(dims[1][1]) ?? -1);
    const w = Math.max(px(dims[2][1]) ?? -1, px(dims[3][1]) ?? -1);
    const known = [h, w].filter((v) => v > 0);
    if (!known.length) continue;
    report(block.selector, Math.min(...known), (dims.find(([, d]) => d)?.[1] || block).line);
  }
  for (const list of doc.classLists) {
    const el = list.element !== null ? doc.elements[list.element] : null;
    if (!el) continue;
    const interactive = /^(button|a|summary)$/.test(el.tag) || el.attrs.some((a) => a.name === 'role' && /button|link|tab|checkbox|switch/.test(a.value || ''));
    if (!interactive) continue;
    const sizes = list.tokens.map((t) => parseClass(t.name)).filter((p) => !p.variants.length).map((p) => utilitySize(p.base)).filter(Boolean);
    if (!sizes.length) continue;
    const pick = (dims) => Math.max(-1, ...sizes.filter((s) => dims.includes(s.dim)).map((s) => s.px));
    const h = pick(['h', 'size', 'min-h']);
    const w = pick(['w', 'size', 'min-w']);
    const known = [h, w].filter((v) => v > 0);
    if (known.length) report(`<${el.tag}>`, Math.min(...known), list.line);
  }
}

export const RULE_IDS = RULES.map((r) => r.id);
