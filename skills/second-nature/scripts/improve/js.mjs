/**
 * second-nature · improve/js.mjs
 *
 * A tolerant scanner for JavaScript and TypeScript, with or without JSX. It does not build a syntax
 * tree. It skips strings, comments, regular expressions and template literals exactly, follows JSX
 * elements (attributes, children, nested expressions), and records into the intermediate form:
 *
 *   JSX elements and their attributes           className / class string literals, also inside cn(), clsx()
 *   style={{ … }} objects (and nested '&:hover')  CSS template literals: styled.x``, styled(X)``, css``,
 *   keyframes``, createGlobalStyle``, lit css``    markup template literals: lit html``, Angular template: ``
 *   Angular styles: [``]                         twin.macro tw`` class lists
 *
 * When the scanner loses its place (an unterminated string, unbalanced brackets) it reports the region
 * and locks the whole file: findings are still reported, nothing is edited.
 */
import { lineOf, unparsed } from './ir.mjs';
import { scanCSS, resolveNested } from './css.mjs';
import { scanMarkup, classListFrom } from './markup.mjs';

const KEYWORDS = new Set(['return', 'typeof', 'instanceof', 'in', 'of', 'new', 'delete', 'void', 'throw', 'case', 'do', 'else', 'yield', 'await', 'export', 'default']);
const REGEX_AFTER = new Set(['', '(', ',', '=', ':', '[', '!', '&', '|', '?', '{', '}', ';', '+', '-', '*', '%', '<', '>', '~', '^', 'kw']);
const JSX_AFTER = new Set(['', '(', ',', '=', ':', '?', '!', '&', '|', ';', '>', '[', '{', 'kw']);
const UNITLESS = new Set(['line-height', 'opacity', 'z-index', 'font-weight', 'flex', 'flex-grow', 'flex-shrink', 'order', 'zoom', 'aspect-ratio', 'animation-iteration-count', 'column-count', 'tab-size', 'orphans', 'widows', 'scale']);

/** fontSize → font-size; WebkitTransition → -webkit-transition. */
export function kebab(key) {
  return key.replace(/^(Webkit|Moz|ms)(?=[A-Z])/, (m) => `-${m.toLowerCase()}`).replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
}

/**
 * A scanner over `text` (a copy of doc.source or a masked region of it) placed at `base`.
 * @param {import('./ir.mjs').Doc} doc
 */
export function makeScanner(doc, text, base, { jsx = true, angular = false } = {}) {
  const n = text.length;
  const same = (a, b) => doc.source.slice(base + a, base + b) === text.slice(a, b);
  let failure = null;
  let jsxParent = null;
  const fail = (at, message) => {
    if (!failure) failure = { at, message };
    return -1;
  };
  const ws = (p) => {
    while (p < n && /\s/.test(text[p])) p++;
    return p;
  };

  /** Past a quoted string; -1 if it runs off the line. */
  function str(i) {
    const q = text[i];
    let k = i + 1;
    while (k < n && text[k] !== q) {
      if (text[k] === '\\') k++;
      else if (text[k] === '\n') return -1;
      k++;
    }
    return k < n ? k + 1 : -1;
  }

  /** A template literal: its static parts and the ${…} expressions between them. */
  function tpl(i, collector) {
    let k = i + 1;
    let seg = k;
    const parts = [];
    const exprs = [];
    while (k < n) {
      const c = text[k];
      if (c === '\\') { k += 2; continue; }
      if (c === '`') { parts.push({ start: seg, end: k }); return { end: k + 1, parts, exprs }; }
      if (c === '$' && text[k + 1] === '{') {
        parts.push({ start: seg, end: k });
        const e = code(k + 2, '}', collector);
        if (e < 0) return null;
        exprs.push({ start: k, end: e + 1 });
        k = e + 1;
        seg = k;
        continue;
      }
      k++;
    }
    return null;
  }

  /** Past a regular-expression literal, or -1 if this slash is not one. */
  function regex(i) {
    let k = i + 1;
    let cls = false;
    while (k < n) {
      const c = text[k];
      if (c === '\n') return -1;
      if (c === '\\') { k += 2; continue; }
      if (c === '[') cls = true;
      else if (c === ']') cls = false;
      else if (c === '/' && !cls) break;
      k++;
    }
    if (k >= n) return -1;
    k++;
    while (k < n && /[a-z]/i.test(text[k])) k++;
    return k;
  }

  /** What a template literal's tag (the code just before the backtick) makes it. */
  function templateKind(i) {
    const before = text.slice(Math.max(0, i - 200), i);
    if (/\bstyled(?:\.[A-Za-z]\w*|\((?:[^()]|\([^()]*\))*\))(?:\.(?:attrs|withConfig)\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\))*(?:<(?:[^<>]|<(?:[^<>]|<[^<>]*>)*>)*>)?\s*$/.test(before)) return 'css-component';
    if (/(?:^|[^.\w$])(?:createGlobalStyle|injectGlobal|global)\s*$/.test(before)) return 'css-global';
    if (/(?:^|[^.\w$])keyframes\s*$/.test(before)) return 'keyframes';
    if (/(?:^|[^.\w$])css\s*$/.test(before)) return 'css-component';
    if (/\/\*\s*css\s*\*\/\s*$/.test(before)) return 'css-global';
    if (/\bstyles\s*:\s*\[?\s*$/.test(before) && angular) return 'css-global';
    if (/\btemplate\s*:\s*$/.test(before) && angular) return 'angular';
    if (/(?:^|[^.\w$])html\s*$/.test(before) || /\/\*\s*html\s*\*\/\s*$/.test(before)) return 'html';
    if (/(?:^|[^.\w$])tw(?:\.[a-z]\w*)?\s*$/.test(before)) return 'tw';
    return null;
  }

  /** The template's text with every ${…} replaced by underscores (newlines kept), so it parses as CSS or markup. */
  function masked(t, i) {
    let out = text.slice(i + 1, t.end - 1);
    for (const e of t.exprs) {
      const a = e.start - (i + 1);
      const b = e.end - (i + 1);
      out = out.slice(0, a) + out.slice(a, b).replace(/[^\n]/g, '_') + out.slice(b);
    }
    return out;
  }

  function handleTemplate(i, t, kind) {
    const inner = masked(t, i);
    const at = base + i + 1;
    if (kind === 'css-component' || kind === 'css-global' || kind === 'keyframes') {
      scanCSS(doc, inner, at, { dialect: 'scss', rootSelector: kind === 'css-component' ? '&' : '', keyframes: kind === 'keyframes', sheet: kind === 'css-global', quote: '`' });
      for (const s of doc.sheets) if (s.start === at) s.end = at + inner.length; // appended CSS stays inside the backticks
    } else if (kind === 'html' || kind === 'angular') {
      scanMarkup(doc, inner, at, { framework: kind === 'angular' ? 'angular' : 'html', quote: '`' });
    } else if (kind === 'tw') {
      for (const p of t.parts) classListFrom(doc, text, base, p.start, p.end, null, '`', same(p.start, p.end));
    }
  }

  /**
   * Scan code from i to the bracket that closes it (or to the end when close is null).
   * String literals and static template parts are pushed to `collector` when one is given.
   * Returns the index of the closing bracket, n at the end, or -1 on failure.
   */
  function code(i, close, collector) {
    let prev = '';
    let k = i;
    const depth = [];
    while (k < n) {
      const c = text[k];
      if (c === ' ' || c === '\n' || c === '\t' || c === '\r') { k++; continue; }
      if (c === '/' && text[k + 1] === '/') {
        const e = text.indexOf('\n', k);
        k = e < 0 ? n : e;
        continue;
      }
      if (c === '/' && text[k + 1] === '*') {
        const e = text.indexOf('*/', k + 2);
        if (e < 0) return fail(k, 'unterminated comment');
        k = e + 2;
        continue;
      }
      if (c === '"' || c === "'") {
        const e = str(k);
        if (e < 0) return fail(k, 'unterminated string');
        collector?.push({ start: k + 1, end: e - 1, quote: c });
        k = e;
        prev = 'v';
        continue;
      }
      if (c === '`') {
        const kind = templateKind(k);
        const t = tpl(k, kind ? null : collector);
        if (!t) return fail(k, 'unterminated template literal');
        if (kind) handleTemplate(k, t, kind);
        else if (collector) for (const p of t.parts) collector.push({ start: p.start, end: p.end, quote: '`' });
        k = t.end;
        prev = 'v';
        continue;
      }
      if (c === '/') {
        if (REGEX_AFTER.has(prev)) {
          const e = regex(k);
          if (e > 0) { k = e; prev = 'v'; continue; }
        }
        prev = '/';
        k++;
        continue;
      }
      if (c === '<' && jsx && JSX_AFTER.has(prev) && /[A-Za-z>]/.test(text[k + 1] ?? '')) {
        const e = element(k, jsxParent);
        if (e > 0) { k = e; prev = 'v'; continue; }
      }
      if (c === '(' || c === '[' || c === '{') {
        depth.push(c);
        prev = c;
        k++;
        continue;
      }
      if (c === ')' || c === ']' || c === '}') {
        if (!depth.length) {
          if (close === c) return k;
          return fail(k, `unexpected "${c}"`);
        }
        depth.pop();
        prev = c === '}' ? '}' : 'v';
        k++;
        continue;
      }
      if (/[\w$]/.test(c)) {
        let e = k;
        while (e < n && /[\w$]/.test(text[e])) e++;
        prev = KEYWORDS.has(text.slice(k, e)) ? 'kw' : 'v';
        k = e;
        continue;
      }
      prev = c;
      k++;
    }
    if (close) return fail(i, `"${close}" never closes`);
    return n;
  }

  /** A JSX element at k. Returns the index after it, or -1 (and undoes everything it recorded). */
  function element(k, parent) {
    const snap = [doc.elements.length, doc.classLists.length, doc.blocks.length, doc.sheets.length, doc.unparsed.length, doc.customProps.length];
    const savedFailure = failure;
    const r = elementInner(k, parent);
    if (r < 0) {
      doc.elements.length = snap[0];
      doc.classLists.length = snap[1];
      doc.blocks.length = snap[2];
      doc.sheets.length = snap[3];
      doc.unparsed.length = snap[4];
      doc.customProps.length = snap[5];
      failure = savedFailure;
    }
    return r;
  }

  function elementInner(k, parent) {
    let p = k + 1;
    if (text[p] === '>') return children(p + 1, parent, '');
    const m = /^[A-Za-z_$][\w$.:-]*/.exec(text.slice(p, p + 200));
    if (!m) return -1;
    const tag = m[0];
    p += tag.length;
    const attrs = [];
    let selfClosing = false;
    for (;;) {
      p = ws(p);
      if (p >= n) return -1;
      if (text[p] === '/' && text[p + 1] === '>') { selfClosing = true; p += 2; break; }
      if (text[p] === '>') { p++; break; }
      if (text[p] === '{') {
        const e = code(p + 1, '}', null);
        if (e < 0) return -1;
        attrs.push({ name: '{…}', value: null, start: -1, end: -1, quote: null, dynamic: true });
        p = e + 1;
        continue;
      }
      const an = /^[A-Za-z_$][\w$:.-]*/.exec(text.slice(p, p + 100));
      if (!an) return -1;
      const name = an[0];
      p = ws(p + name.length);
      if (text[p] !== '=') {
        attrs.push({ name, value: '', start: -1, end: -1, quote: null, dynamic: false });
        continue;
      }
      p = ws(p + 1);
      const q = text[p];
      if (q === '"' || q === "'") {
        const e = text.indexOf(q, p + 1);
        if (e < 0) return -1;
        attrs.push({ name, value: text.slice(p + 1, e), start: base + p + 1, end: base + e, quote: q, dynamic: false, s: p + 1, e });
        p = e + 1;
        continue;
      }
      if (q === '{') {
        const lits = [];
        const e = code(p + 1, '}', lits);
        if (e < 0) return -1;
        attrs.push({ name, value: null, start: base + p + 1, end: base + e, quote: null, dynamic: true, s: p + 1, e, lits });
        p = e + 1;
        continue;
      }
      if (q === '<') {
        const e = element(p, null);
        if (e < 0) return -1;
        attrs.push({ name, value: null, start: -1, end: -1, quote: null, dynamic: true });
        p = e;
        continue;
      }
      return -1;
    }
    const idx = doc.elements.length;
    doc.elements.push({ tag, attrs: attrs.map(({ s, e, lits, ...a }) => a), start: base + k, line: lineOf(doc, base + k), parent, framework: 'jsx' });
    for (const a of attrs) {
      if (a.name === 'className' || a.name === 'class' || a.name === 'tw') {
        if (!a.dynamic && a.quote) classListFrom(doc, text, base, a.s, a.e, idx, a.quote, same(a.s, a.e));
        else if (a.lits) for (const l of a.lits) classListFrom(doc, text, base, l.start, l.end, idx, l.quote, same(l.start, l.end));
      } else if (a.name === 'style' && a.dynamic && a.s !== undefined) {
        const o = ws(a.s);
        if (text[o] === '{') styleObject(o, idx, '', []);
      }
    }
    if (selfClosing) return p;
    return children(p, idx, tag);
  }

  function children(p, idx, tag) {
    while (p < n) {
      const c = text[p];
      if (c === '{') {
        const saved = jsxParent;
        jsxParent = idx;
        const e = code(p + 1, '}', null);
        jsxParent = saved;
        if (e < 0) return -1;
        p = e + 1;
        continue;
      }
      if (c === '<') {
        if (text[p + 1] === '/') {
          const e = text.indexOf('>', p);
          if (e < 0) return -1;
          return text.slice(p + 2, e).trim() === tag ? e + 1 : -1;
        }
        const e = element(p, idx);
        if (e < 0) return -1;
        p = e;
        continue;
      }
      p++;
    }
    return -1;
  }

  /** Index just past the value that starts at p, at object depth 0 (stops before , or }). */
  function skipValue(p) {
    const lits = [];
    let depth = 0;
    while (p < n) {
      const c = text[p];
      if (c === '"' || c === "'") { const e = str(p); if (e < 0) return -1; p = e; continue; }
      if (c === '`') { const t = tpl(p, lits); if (!t) return -1; p = t.end; continue; }
      if (c === '(' || c === '[' || c === '{') depth++;
      else if (c === ')' || c === ']' || c === '}') { if (depth === 0) return p; depth--; }
      else if (c === ',' && depth === 0) return p;
      p++;
    }
    return -1;
  }

  /** A style object literal at o (text[o] === '{'): one block, nested selectors and @media as their own blocks. */
  function styleObject(o, element, selector, media) {
    const block = { selector, header: selector, decls: [], line: lineOf(doc, base + o), media, keyframes: false, element, close: -1, indent: '', sheet: null };
    doc.blocks.push(block);
    let p = o + 1;
    for (;;) {
      p = ws(p);
      if (text.startsWith('//', p)) { const e = text.indexOf('\n', p); p = e < 0 ? n : e; continue; }
      if (text.startsWith('/*', p)) { const e = text.indexOf('*/', p); if (e < 0) return -1; p = e + 2; continue; }
      if (p >= n) return -1;
      if (text[p] === '}') return p + 1;
      if (text[p] === ',') { p++; continue; }
      let key = null;
      if (text[p] === '"' || text[p] === "'") {
        const e = str(p);
        if (e < 0) return -1;
        key = text.slice(p + 1, e - 1);
        p = e;
      } else {
        const m = /^[A-Za-z_$][\w$]*/.exec(text.slice(p, p + 80));
        if (!m) { const e = skipValue(p); if (e < 0) return -1; p = e; continue; } // spread, computed key
        key = m[0];
        p += key.length;
      }
      p = ws(p);
      if (text[p] !== ':') { const e = skipValue(p); if (e < 0) return -1; p = e; continue; } // shorthand or method
      p = ws(p + 1);
      const line = lineOf(doc, base + p);
      if (text[p] === '{' && /^[&:@.#[>~+*]|^[a-z]+[\s,.:[]/.test(key)) {
        const e = key.startsWith('@') ? styleObject(p, element, selector, [...media, key]) : styleObject(p, element, resolveNested(selector || '&', key), media);
        if (e < 0) return -1;
        p = e;
        continue;
      }
      const prop = kebab(key);
      if (text[p] === '"' || text[p] === "'") {
        const e = str(p);
        if (e < 0) return -1;
        const after = ws(e);
        if (text[after] === ',' || text[after] === '}') {
          block.decls.push({ prop, value: text.slice(p + 1, e - 1), line, start: base + p + 1, end: base + e - 1, important: false, editable: same(p + 1, e - 1), syntax: 'js-string', quote: text[p], block });
          p = after;
          continue;
        }
      }
      const num = /^-?\d*\.?\d+(?![\w.])/.exec(text.slice(p, p + 40));
      if (num) {
        const after = ws(p + num[0].length);
        if (text[after] === ',' || text[after] === '}') {
          const v = Number(num[0]);
          block.decls.push({ prop, value: `${num[0]}${UNITLESS.has(prop) || v === 0 ? '' : 'px'}`, line, start: base + p, end: base + p + num[0].length, important: false, editable: same(p, p + num[0].length), syntax: 'js-number', quote: null, block });
          p = after;
          continue;
        }
      }
      const e = skipValue(p);
      if (e < 0) return -1;
      p = e;
    }
  }

  return {
    code, element, styleObject,
    get failure() { return failure; },
  };
}

/**
 * Read a whole JS/TS file into `doc`.
 * @param {import('./ir.mjs').Doc} doc
 * @param {{ jsx?: boolean, angular?: boolean }} [o]
 */
export function scanJS(doc, text = doc.source, base = 0, o = {}) {
  const s = makeScanner(doc, text, base, o);
  const r = s.code(0, null, null);
  if (r < 0 || s.failure) {
    const at = s.failure ? s.failure.at : 0;
    unparsed(doc, base + at, base + text.length, `script not understood: ${s.failure ? s.failure.message : 'unknown'}; the file is reported but not edited`);
    for (const b of doc.blocks) for (const d of b.decls) d.editable = false;
    for (const l of doc.classLists) l.editable = false;
    for (const sh of doc.sheets) sh.editable = false;
    return false;
  }
  return true;
}

/** String literals inside a JS expression text[a, b): [{ start, end, quote }], offsets into text. */
export function literalsIn(doc, text, base, a, b) {
  const lits = [];
  const s = makeScanner(doc, text.slice(a, b), base + a, { jsx: false });
  if (s.code(0, null, lits) < 0) return null;
  return lits.map((l) => ({ ...l, start: l.start + a, end: l.end + a }));
}

/** A style object (`{ color: '#999' }`) inside text[a, b), as a block. */
export function styleObjectIn(doc, text, base, a, b, element) {
  const s = makeScanner(doc, text.slice(a, b), base + a, { jsx: false });
  let o = 0;
  const t = text.slice(a, b);
  while (o < t.length && /\s/.test(t[o])) o++;
  if (t[o] !== '{') return false;
  return s.styleObject(o, element, '', []) > 0;
}
