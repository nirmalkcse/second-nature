/**
 * second-nature · improve/ir.mjs
 *
 * The intermediate form every reader produces and every rule reads. A reader never decides what is
 * wrong; it only says what is there and where, in offsets into the original source, so a rule can
 * propose an exact in-place edit and everything it did not touch stays byte-for-byte the same.
 *
 * A Doc holds five lists. A reader fills whichever apply to its language:
 *
 *   blocks      Style blocks from any source: a CSS rule, an inline style="" attribute, a JS style
 *               object, a styled-components template. Each has a selector and declarations.
 *   sheets      Regions of real CSS where a new rule may be appended (a file, a <style> element).
 *   elements    Markup elements in document order, each with its attributes and parent.
 *   classLists  Utility class strings (class="", className, @apply), token by token.
 *   unparsed    Regions the reader did not understand. They are reported and never edited.
 *
 * Declaration values are CSS text even when the source is not CSS: a reader for JS objects turns
 * `fontSize: 14` into { prop: 'font-size', value: '14px', syntax: 'js-number' }. A report-only reader
 * (SwiftUI, Compose, Flutter) does the same and sets editable: false, and every rule still runs.
 *
 * Native readers (native.mjs) also set doc.platform ('swiftui', 'compose', 'flutter', 'react-native')
 * and fill doc.facts with what CSS cannot say (a font that ignores the system text size, a tap target
 * and its size, an image-only button and whether it is labelled). Rules that only make sense on the
 * web skip a doc with a platform; the rules in native-rules.mjs read the facts.
 */

/**
 * @typedef {object} Decl
 * @property {string} prop        CSS property name, lower-case kebab (font-size, not fontSize)
 * @property {string} value       CSS value text, without !important
 * @property {number} line        1-based line of the declaration
 * @property {number} start       offset of the value's first character in Doc.source (-1 if unknown)
 * @property {number} end         offset just past the value
 * @property {boolean} important
 * @property {boolean} editable   false when the value cannot be edited safely (interpolation, comments, entities)
 * @property {'css'|'js-string'|'js-number'} syntax  how a replacement must be written
 * @property {string|null} quote  for js-string and attribute values: the quote a replacement may not contain
 * @property {Block} block
 */

/**
 * @typedef {object} Block
 * @property {string} selector    resolved selector ('' for inline styles, '&' for a component root)
 * @property {string} header      the block's own header as written ('' for inline)
 * @property {Decl[]} decls
 * @property {number} line
 * @property {string[]} media     enclosing at-rule headers, outermost first
 * @property {boolean} keyframes  inside @keyframes
 * @property {number|null} element  index into Doc.elements for inline styles and style objects
 * @property {number} close       offset of the closing brace (-1 when there is none)
 * @property {string} indent      indentation of the header line
 * @property {Sheet|null} sheet
 */

/**
 * @typedef {object} Sheet
 * @property {number} start
 * @property {number} end         offset where appended CSS goes
 * @property {'css'|'scss'|'less'} dialect
 * @property {boolean} editable
 * @property {string} indent      indentation for appended rules
 */

/**
 * @typedef {object} Attr
 * @property {string} name
 * @property {string|null} value  static text of the value (null when absent or an expression)
 * @property {number} start       offset of the value's text (-1 when absent)
 * @property {number} end
 * @property {string|null} quote
 * @property {boolean} dynamic    an expression ({…}, :attr, [attr]) rather than literal text
 */

/**
 * @typedef {object} Element
 * @property {string} tag         as written; native HTML tags are lower case
 * @property {Attr[]} attrs
 * @property {number} start
 * @property {number} line
 * @property {number|null} parent index into Doc.elements
 * @property {string} framework   html, vue, svelte, angular, jsx
 */

/**
 * @typedef {object} ClassToken
 * @property {string} name
 * @property {number} start
 * @property {number} end
 *
 * @typedef {object} ClassList
 * @property {ClassToken[]} tokens
 * @property {number|null} element
 * @property {number} line
 * @property {boolean} editable
 * @property {string|null} quote
 */

/**
 * @typedef {object} Doc
 * @property {string} source
 * @property {string} file
 * @property {string} reader
 * @property {Block[]} blocks
 * @property {Sheet[]} sheets
 * @property {Element[]} elements
 * @property {ClassList[]} classLists
 * @property {{ name: string, value: string, line: number }[]} customProps
 * @property {{ start: number, end: number, line: number, message: string }[]} unparsed
 * @property {Set<string>} signals   e.g. 'reduced-motion' when a JS hook or media query handles it
 * @property {number[]} lineStarts
 * @property {string|null} platform  set by native readers; null for web sources
 * @property {object[]} facts        native facts: { kind, line, start, text, … } (see native.mjs)
 */

/** @returns {Doc} */
export function createDoc(source, { file = '', reader = 'css' } = {}) {
  const lineStarts = [0];
  for (let i = 0; i < source.length; i++) if (source.charCodeAt(i) === 10) lineStarts.push(i + 1);
  return { source, file, reader, blocks: [], sheets: [], elements: [], classLists: [], customProps: [], unparsed: [], signals: new Set(), lineStarts, platform: null, facts: [] };
}

/** 1-based line of an offset. */
export function lineOf(doc, offset) {
  const ls = doc.lineStarts;
  let lo = 0;
  let hi = ls.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (ls[mid] <= offset) lo = mid;
    else hi = mid - 1;
  }
  return lo + 1;
}

/** Indentation of the line containing an offset. */
export function indentAt(doc, offset) {
  const start = doc.lineStarts[lineOf(doc, offset) - 1];
  return doc.source.slice(start).match(/^[ \t]*/)[0];
}

/** Record a region the reader did not understand. */
export function unparsed(doc, start, end, message) {
  doc.unparsed.push({ start, end, line: lineOf(doc, start), message });
}

/** Signals that hold for the whole file, read straight from the text. */
export function readSignals(doc) {
  const s = doc.source;
  if (/prefers-reduced-motion|useReducedMotion|useReduceMotion|reducedMotion|accessibilityReduceMotion|isReduceMotionEnabled|motion-safe:|motion-reduce:/.test(s)) doc.signals.add('reduced-motion');
}

/** Can `text` replace the value of `decl` without breaking the quoting around it? */
export function fitsQuote(text, quote) {
  if (!quote) return true;
  return !text.includes(quote) && !text.includes('\\') && !(quote === '`' && text.includes('${'));
}

/** Write a CSS value in the syntax a declaration was written in. */
export function writeValue(decl, css) {
  if (decl.syntax === 'js-number') {
    const px = css.match(/^(-?\d*\.?\d+)px$/);
    if (px) return px[1];
    if (/^-?\d*\.?\d+$/.test(css)) return css;
    return `'${css}'`;
  }
  return css;
}

/** Shallow structural fingerprint, used to prove an edit did not change how the file parses. */
export function structure(doc) {
  return {
    elements: doc.elements.length,
    classLists: doc.classLists.length,
    blocks: doc.blocks.length,
    unparsed: doc.unparsed.length,
    sheets: doc.sheets.length,
    locked: doc.sheets.filter((s) => !s.editable).length,
  };
}
