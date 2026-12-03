/**
 * second-nature · improve/markup.mjs
 *
 * A tolerant scanner for HTML and the template languages built on it: Vue single-file components,
 * Svelte, Angular templates. No DOM: it walks tags, attributes and raw-text elements, keeps a parent
 * stack, and hands <style> content to the CSS scanner, style="" to it as a declaration list,
 * class lists to the class-list reader, and bound expressions (:class, [ngClass], class={…}) to the
 * JS scanner for their string literals. Mustache and Svelte blocks in text are skipped whole.
 * A tag that never closes stops the scan: what came before is kept, the rest is reported.
 */
import { lineOf, unparsed } from './ir.mjs';
import { scanCSS } from './css.mjs';
import { literalsIn, styleObjectIn, scanJS } from './js.mjs';

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const RAW = new Set(['script', 'style', 'textarea', 'title']);

/** Skip a balanced {…} starting at i (strings respected). Returns the index after it, or -1. */
function braces(text, i) {
  let depth = 0;
  for (let k = i; k < text.length; k++) {
    const c = text[k];
    if (c === '"' || c === "'" || c === '`') {
      const e = text.indexOf(c, k + 1);
      if (e < 0) return -1;
      k = e;
    } else if (c === '{') depth++;
    else if (c === '}' && --depth === 0) return k + 1;
  }
  return -1;
}

/**
 * Record the class tokens in text[start, end) as a ClassList. Template expressions inside the value
 * ({…}, {{…}}, ${…}) are skipped: only literal class names become tokens.
 */
export function classListFrom(doc, text, base, start, end, element, quote, editable) {
  const tokens = [];
  let k = start;
  let ok = editable && !text.slice(start, end).includes('&');
  while (k < end) {
    const c = text[k];
    if (c === '{' || (c === '$' && text[k + 1] === '{')) {
      const e = braces(text, c === '$' ? k + 1 : k);
      if (e < 0 || e > end) { ok = false; break; }
      k = e;
      continue;
    }
    if (/\s/.test(c)) { k++; continue; }
    let e = k;
    while (e < end && !/\s/.test(text[e]) && text[e] !== '{' && !(text[e] === '$' && text[e + 1] === '{')) e++;
    // A token glued to an expression (btn-{size}) is not a class name we can reason about.
    const glued = (k > start && !/\s/.test(text[k - 1])) || (e < end && !/\s/.test(text[e]));
    if (!glued) tokens.push({ name: text.slice(k, e), start: base + k, end: base + e });
    k = e;
  }
  if (tokens.length) doc.classLists.push({ tokens, element, line: lineOf(doc, base + start), editable: ok, quote });
}

/**
 * Scan markup text into `doc`.
 * @param {import('./ir.mjs').Doc} doc
 * @param {string} text  region text (may be masked)
 * @param {number} base  offset of text[0] in doc.source
 * @param {{ framework?: string, quote?: string|null, parent?: number|null }} [o]
 */
export function scanMarkup(doc, text, base, o = {}) {
  const framework = o.framework || 'html';
  const n = text.length;
  const same = (a, b) => doc.source.slice(base + a, base + b) === text.slice(a, b);
  const stack = [];
  const top = () => (stack.length ? stack[stack.length - 1].idx : o.parent ?? null);
  let i = 0;

  while (i < n) {
    const c = text[i];
    if (c === '{' && framework === 'svelte') {
      const e = braces(text, i);
      if (e < 0) { unparsed(doc, base + i, base + n, 'Svelte block never closes; left untouched'); return false; }
      i = e;
      continue;
    }
    if (c === '{' && text[i + 1] === '{' && (framework === 'vue' || framework === 'angular')) {
      const e = text.indexOf('}}', i + 2);
      if (e < 0) { unparsed(doc, base + i, base + n, 'interpolation never closes; left untouched'); return false; }
      i = e + 2;
      continue;
    }
    if (c !== '<') { i++; continue; }
    if (text.startsWith('<!--', i)) {
      const e = text.indexOf('-->', i + 4);
      if (e < 0) { unparsed(doc, base + i, base + n, 'comment never closes; left untouched'); return false; }
      i = e + 3;
      continue;
    }
    if (text[i + 1] === '!' || text[i + 1] === '?') {
      const e = text.indexOf('>', i);
      if (e < 0) { unparsed(doc, base + i, base + n, 'declaration never closes'); return false; }
      i = e + 1;
      continue;
    }
    if (text[i + 1] === '/') {
      const m = /^<\/([A-Za-z][\w:.-]*)\s*>/.exec(text.slice(i, i + 120));
      if (!m) { i++; continue; }
      const name = framework === 'html' ? m[1].toLowerCase() : m[1];
      for (let k = stack.length - 1; k >= 0; k--) {
        if (stack[k].tag === name) { stack.length = k; break; }
      }
      i += m[0].length;
      continue;
    }
    const nm = /^<([A-Za-z][\w:.-]*)/.exec(text.slice(i, i + 120));
    if (!nm) { i++; continue; }

    // ── an opening tag ──
    const raw = nm[1];
    const tag = framework === 'html' || !/[A-Z]/.test(raw) ? raw.toLowerCase() : raw;
    let p = i + nm[0].length;
    const attrs = [];
    let selfClosing = false;
    let broken = false;
    for (;;) {
      while (p < n && /\s/.test(text[p])) p++;
      if (p >= n) { broken = true; break; }
      if (text[p] === '>') { p++; break; }
      if (text[p] === '/' && text[p + 1] === '>') { selfClosing = true; p += 2; break; }
      if (text[p] === '{') {
        const e = braces(text, p);
        if (e < 0) { broken = true; break; }
        attrs.push({ name: '{…}', value: null, start: -1, end: -1, quote: null, dynamic: true });
        p = e;
        continue;
      }
      let e = p;
      while (e < n && !/[\s=>]/.test(text[e]) && !(text[e] === '/' && text[e + 1] === '>')) e++;
      const name = text.slice(p, e);
      if (!name) { p++; continue; }
      p = e;
      while (p < n && /\s/.test(text[p])) p++;
      if (text[p] !== '=') {
        attrs.push({ name, value: '', start: -1, end: -1, quote: null, dynamic: false });
        continue;
      }
      p++;
      while (p < n && /\s/.test(text[p])) p++;
      const q = text[p];
      const bound = /^(:|v-bind:|v-on:|@|\[|\(|\*|#)/.test(name);
      if (q === '"' || q === "'") {
        const end = text.indexOf(q, p + 1);
        if (end < 0) { broken = true; break; }
        const value = text.slice(p + 1, end);
        attrs.push({ name, value, start: base + p + 1, end: base + end, quote: q, dynamic: bound || (framework === 'svelte' && value.includes('{')), s: p + 1, e: end });
        p = end + 1;
      } else if (q === '{') {
        const end = braces(text, p);
        if (end < 0) { broken = true; break; }
        attrs.push({ name, value: null, start: base + p + 1, end: base + end - 1, quote: null, dynamic: true, s: p + 1, e: end - 1 });
        p = end;
      } else {
        let end = p;
        while (end < n && !/[\s>]/.test(text[end])) end++;
        attrs.push({ name, value: text.slice(p, end), start: base + p, end: base + end, quote: null, dynamic: bound, s: p, e: end });
        p = end;
      }
    }
    if (broken) {
      unparsed(doc, base + i, base + n, `<${raw}> tag never closes; the rest of the file is left untouched`);
      return false;
    }

    const idx = doc.elements.length;
    doc.elements.push({ tag, attrs: attrs.map(({ s, e, ...a }) => a), start: base + i, line: lineOf(doc, base + i), parent: top(), framework });
    readAttributes(doc, text, base, attrs, idx, framework, same);

    if (RAW.has(tag) && !selfClosing) {
      const close = new RegExp(`</${tag}\\s*>`, 'i');
      const m = close.exec(text.slice(p));
      const cs = p;
      const ce = m ? p + m.index : n;
      if (!m && tag !== 'title') unparsed(doc, base + cs, base + n, `<${tag}> never closes; left untouched`);
      if (tag === 'style' && m) {
        const lang = (attrs.find((a) => a.name === 'lang')?.value || 'css').toLowerCase();
        if (lang === 'sass' || lang === 'stylus' || lang === 'styl') unparsed(doc, base + cs, base + ce, `<style lang="${lang}"> is an indented syntax this reader does not parse; left untouched`);
        else scanCSS(doc, text.slice(cs, ce), base + cs, { dialect: lang === 'scss' || lang === 'less' ? lang : 'css', sheet: true });
      } else if (tag === 'script' && m) {
        const type = (attrs.find((a) => a.name === 'type')?.value || '').toLowerCase();
        const lang = (attrs.find((a) => a.name === 'lang')?.value || '').toLowerCase();
        if (!type || /javascript|module|babel|jsx/.test(type)) scanJS(doc, text.slice(cs, ce), base + cs, { jsx: /jsx|tsx/.test(lang) || /babel|jsx/.test(type) });
      }
      i = m ? ce + m[0].length : n;
      continue;
    }
    if (tag === 'template' && /^(pug|jade|haml)$/i.test(attrs.find((a) => a.name === 'lang')?.value || '')) {
      const m = /<\/template\s*>/i.exec(text.slice(p));
      unparsed(doc, base + p, base + (m ? p + m.index : n), 'template language other than HTML; left untouched');
      i = m ? p + m.index + m[0].length : n;
      continue;
    }
    if (!selfClosing && !(VOID.has(tag.toLowerCase()) && tag === tag.toLowerCase())) stack.push({ tag, idx });
    i = p;
  }
  return true;
}

const CLASS_EXPR = /^(:class|v-bind:class|\[ngClass\]|\[class\]|class:list|className)$/;
const STYLE_EXPR = /^(:style|v-bind:style|\[ngStyle\]|\[style\])$/;

function readAttributes(doc, text, base, attrs, idx, framework, same) {
  for (const a of attrs) {
    if (a.s === undefined) continue;
    if (a.name === 'class' && !a.dynamic) {
      classListFrom(doc, text, base, a.s, a.e, idx, a.quote, same(a.s, a.e));
    } else if (a.name === 'class' && framework === 'svelte') {
      if (a.quote) classListFrom(doc, text, base, a.s, a.e, idx, a.quote, same(a.s, a.e));
      else for (const l of literalsIn(doc, text, base, a.s, a.e) || []) classListFrom(doc, text, base, l.start, l.end, idx, l.quote, same(l.start, l.end));
    } else if (CLASS_EXPR.test(a.name)) {
      const lits = literalsIn(doc, text, base, a.s, a.e) || [];
      // Inside an attribute, a literal's own quote and the attribute's quote are both off limits.
      for (const l of lits) classListFrom(doc, text, base, l.start, l.end, idx, a.quote || l.quote, same(l.start, l.end) && l.quote !== a.quote);
    } else if (a.name === 'style' && !a.dynamic) {
      const masked = text.slice(a.s, a.e).replace(/\{\{[\s\S]*?\}\}|\{[^{}]*\}/g, (m) => '_'.repeat(m.length));
      const value = text.slice(a.s, a.e);
      scanCSS(doc, masked, base + a.s, { inline: true, element: idx, quote: a.quote, editable: !value.includes('&') && !!a.quote });
    } else if (STYLE_EXPR.test(a.name) || (a.name === 'style' && a.dynamic)) {
      styleObjectIn(doc, text, base, a.s, a.e, idx);
    } else if (/^style:[\w-]+$/.test(a.name) && a.quote && !a.value.includes('{')) {
      const block = { selector: '', header: '', decls: [], line: lineOf(doc, base + a.s), media: [], keyframes: false, element: idx, close: -1, indent: '', sheet: null };
      block.decls.push({ prop: a.name.slice(6), value: a.value, line: block.line, start: base + a.s, end: base + a.e, important: false, editable: same(a.s, a.e), syntax: 'css', quote: a.quote, block });
      doc.blocks.push(block);
    }
  }
}
