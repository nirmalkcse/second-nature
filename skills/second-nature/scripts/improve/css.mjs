/**
 * second-nature · improve/css.mjs
 *
 * A tolerant scanner for CSS, SCSS and Less that fills the intermediate form (see ir.mjs). It is not
 * a validating parser. It tracks strings, comments, url(), parentheses and nesting, resolves nested
 * selectors (& and descendant nesting), and records every declaration with exact offsets. Variables,
 * mixins, interpolation and functions it does not model are left as they are: a value that holds any
 * of them is marked not editable. Unbalanced braces, an unterminated string or comment lock the whole
 * region: it is reported and nothing in it is edited.
 */
import { lineOf, indentAt, unparsed } from './ir.mjs';

/** Split on commas that are not inside parentheses or brackets. */
export function splitTop(text, sep = ',') {
  const out = [];
  let depth = 0;
  let from = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '(' || ch === '[') depth++;
    else if (ch === ')' || ch === ']') depth = Math.max(0, depth - 1);
    else if (ch === sep && depth === 0) {
      out.push(text.slice(from, i));
      from = i + 1;
    }
  }
  out.push(text.slice(from));
  return out;
}

/** Resolve a nested selector against its parent, as Sass, Less and CSS nesting do. */
export function resolveNested(parent, child) {
  if (!parent) return child;
  const ps = splitTop(parent).map((s) => s.trim());
  const cs = splitTop(child).map((s) => s.trim());
  const out = [];
  for (const p of ps) for (const c of cs) out.push(c.includes('&') ? c.replaceAll('&', p) : `${p} ${c}`);
  return out.join(', ');
}

const stripComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, ' ');

/**
 * Scan CSS-family text into `doc`.
 * @param {import('./ir.mjs').Doc} doc
 * @param {string} text    the region's text; may be a masked copy of doc.source (same length)
 * @param {number} base    offset of text[0] in doc.source
 * @param {object} [o]
 * @param {'css'|'scss'|'less'} [o.dialect]
 * @param {boolean} [o.inline]       a declaration list (style="" attribute), no selectors
 * @param {string} [o.rootSelector]  selector for top-level declarations ('&' for a styled component)
 * @param {boolean} [o.keyframes]    the whole region is a keyframes body
 * @param {number|null} [o.element]  owning element, for inline styles
 * @param {boolean} [o.sheet]        whether new rules may be appended to this region
 * @param {string|null} [o.quote]    quote surrounding the region (an attribute value)
 * @param {boolean} [o.editable]     false to record everything as report-only
 */
export function scanCSS(doc, text, base, o = {}) {
  const dialect = o.dialect || 'css';
  const editableRegion = o.editable !== false;
  const same = (a, b) => doc.source.slice(base + a, base + b) === text.slice(a, b);
  const firstBlock = doc.blocks.length;
  const firstList = doc.classLists.length;
  const n = text.length;
  /** @type {{ block: any, at: string|null, keyframes: boolean, selector: string }[]} */
  const stack = [];
  let root = null;
  let chunk = 0;
  let paren = 0;
  let error = null;

  const sheet = o.sheet ? { start: base, end: base + n, dialect, editable: editableRegion, indent: '' } : null;
  if (sheet) doc.sheets.push(sheet);

  const media = () => stack.filter((f) => f.at).map((f) => f.at);
  const inKeyframes = () => Boolean(o.keyframes) || stack.some((f) => f.keyframes);
  const parentSelector = () => {
    for (let k = stack.length - 1; k >= 0; k--) if (stack[k].block && !stack[k].block.keyframes) return stack[k].selector;
    return o.rootSelector || '';
  };
  const current = () => {
    for (let k = stack.length - 1; k >= 0; k--) if (stack[k].block) return stack[k].block;
    if (stack.length) return null; // directly inside an at-rule with no rule around it
    if (!o.inline && !o.rootSelector && !o.keyframes) return null;
    if (!root) {
      root = { selector: o.rootSelector || '', header: '', decls: [], line: lineOf(doc, base), media: [], keyframes: Boolean(o.keyframes), element: o.element ?? null, close: -1, indent: '', sheet };
      doc.blocks.push(root);
    }
    return root;
  };

  const open = (i) => {
    const raw = text.slice(chunk, i);
    const lead = raw.search(/\S/);
    const header = stripComments(raw).trim().replace(/\s+/g, ' ');
    const at = header.startsWith('@') ? header : null;
    if (at) {
      stack.push({ block: null, at, keyframes: /^@(-[a-z]+-)?keyframes\b/i.test(at), selector: parentSelector(), open: i });
      return;
    }
    const kf = inKeyframes();
    const selector = kf ? header : resolveNested(parentSelector(), header);
    const at0 = base + chunk + Math.max(0, lead);
    const block = { selector, header, decls: [], line: lineOf(doc, at0), media: media(), keyframes: kf, element: o.element ?? null, close: -1, indent: indentAt(doc, at0), sheet };
    doc.blocks.push(block);
    stack.push({ block, at: null, keyframes: false, selector, open: i });
  };

  const statement = (a, b) => {
    const raw = text.slice(a, b);
    let s = 0;
    for (;;) {
      while (s < raw.length && /\s/.test(raw[s])) s++;
      if (raw.startsWith('/*', s)) {
        const e = raw.indexOf('*/', s + 2);
        if (e < 0) return;
        s = e + 2;
        continue;
      }
      if (dialect !== 'css' && raw.startsWith('//', s)) {
        const e = raw.indexOf('\n', s);
        if (e < 0) return;
        s = e + 1;
        continue;
      }
      break;
    }
    if (s >= raw.length) return;
    if (raw[s] === '@') {
      const apply = raw.slice(s).match(/^@apply\s+/);
      const block = current();
      if (apply && block) {
        const listStart = a + s + apply[0].length;
        const body = text.slice(listStart, b).replace(/\s*!important\s*$/i, '');
        const tokens = [];
        for (const m of body.matchAll(/\S+/g)) tokens.push({ name: m[0], start: base + listStart + m.index, end: base + listStart + m.index + m[0].length });
        doc.classLists.push({ tokens, element: null, line: lineOf(doc, base + listStart), editable: editableRegion && same(listStart, b), quote: o.quote ?? null, block });
      }
      return;
    }
    let colon = -1;
    let depth = 0;
    for (let k = s; k < raw.length; k++) {
      const ch = raw[k];
      if (ch === '(' || ch === '[') depth++;
      else if (ch === ')' || ch === ']') depth--;
      else if (ch === ':' && depth === 0) { colon = k; break; }
    }
    if (colon < 0) return;
    const prop = raw.slice(s, colon).trim();
    if (!/^(--[\w-]+|-?[a-zA-Z][\w-]*)$/.test(prop)) return;
    let vs = colon + 1;
    while (vs < raw.length && /\s/.test(raw[vs])) vs++;
    let ve = raw.length;
    while (ve > vs && /\s/.test(raw[ve - 1])) ve--;
    let value = raw.slice(vs, ve);
    let important = false;
    const imp = value.match(/\s*!\s*important\s*$/i);
    if (imp) {
      important = true;
      ve -= imp[0].length;
      value = raw.slice(vs, ve);
    }
    const line = lineOf(doc, base + a + s);
    if (prop.startsWith('--')) {
      doc.customProps.push({ name: prop, value: value.trim(), line });
      return;
    }
    const block = current();
    if (!block) return;
    const understood = !/\/\*|#\{|@\{|!default|!global/.test(value) && !(dialect !== 'css' && /(^|[\s(,])[$@][\w-]/.test(value));
    block.decls.push({
      prop: prop.toLowerCase(), value, line, start: base + a + vs, end: base + a + ve, important,
      editable: editableRegion && understood && same(a + vs, a + ve), syntax: 'css', quote: o.quote ?? null, block,
    });
  };

  for (let i = 0; i < n && !error; i++) {
    const ch = text[i];
    if (ch === '/' && text[i + 1] === '*') {
      const e = text.indexOf('*/', i + 2);
      if (e < 0) { error = { at: i, message: 'unterminated comment' }; break; }
      i = e + 1;
    } else if (ch === '/' && text[i + 1] === '/' && dialect !== 'css' && text[i - 1] !== ':' && paren === 0) {
      const e = text.indexOf('\n', i);
      i = (e < 0 ? n : e) - 1;
    } else if (ch === '"' || ch === "'") {
      let k = i + 1;
      while (k < n && text[k] !== ch && text[k] !== '\n') k += text[k] === '\\' ? 2 : 1;
      if (k >= n || text[k] !== ch) { error = { at: i, message: 'unterminated string' }; break; }
      i = k;
    } else if ((ch === '#' || ch === '@') && text[i + 1] === '{' && dialect !== 'css') {
      let depth = 0;
      let k = i + 1;
      for (; k < n; k++) {
        if (text[k] === '{') depth++;
        else if (text[k] === '}' && --depth === 0) break;
      }
      if (k >= n) { error = { at: i, message: 'unterminated interpolation' }; break; }
      i = k;
    } else if (ch === '(') {
      if (/url$/i.test(text.slice(Math.max(0, i - 3), i)) && !/^\s*["']/.test(text.slice(i + 1, i + 40))) {
        const e = text.indexOf(')', i);
        if (e < 0) { error = { at: i, message: 'unterminated url()' }; break; }
        i = e;
      } else paren++;
    } else if (ch === ')') {
      paren = Math.max(0, paren - 1);
    } else if (paren > 0) {
      continue;
    } else if (ch === '{') {
      if (o.inline) { error = { at: i, message: 'brace inside an inline style' }; break; }
      open(i);
      chunk = i + 1;
    } else if (ch === ';') {
      statement(chunk, i);
      chunk = i + 1;
    } else if (ch === '}') {
      statement(chunk, i);
      const frame = stack.pop();
      if (!frame) { error = { at: i, message: 'unexpected "}"' }; break; }
      if (frame.block) frame.block.close = base + i;
      chunk = i + 1;
    }
  }
  if (!error) {
    if (stack.length) error = { at: stack[0].open, message: 'a block opened here never closes' };
    else statement(chunk, n);
  }
  if (sheet) {
    const top = doc.blocks.slice(firstBlock).find((b) => b.media.length === 0 && b.header);
    sheet.indent = top ? top.indent : '';
  }
  if (error) {
    unparsed(doc, base + Math.min(error.at, n), base + n, `${dialect.toUpperCase()} not understood: ${error.message}; left untouched`);
    for (const b of doc.blocks.slice(firstBlock)) for (const d of b.decls) d.editable = false;
    for (const l of doc.classLists.slice(firstList)) l.editable = false;
    if (sheet) sheet.editable = false;
    return false;
  }
  return true;
}
