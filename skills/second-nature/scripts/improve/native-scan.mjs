/**
 * second-nature · improve/native-scan.mjs
 *
 * A tolerant scanner shared by the Swift, Kotlin and Dart readers. It builds no syntax tree. It
 * masks comments and string contents (offsets and line breaks kept, so every position still points
 * into the original source), matches brackets, and finds calls of the shape the three UI languages
 * share:
 *
 *   Name(args) { trailing } label: { more } .modifier(args) { closure } .next(…)    Swift, Kotlin
 *   Name(key: value, child: Other(…))  Name.named(…)                                 Dart
 *
 * Each call records its span, its arguments split at top-level commas (with the label before `:` or
 * `=`), its trailing closures and the modifier chain that follows it. Nesting is by span: a call's
 * parent is the smallest call whose span contains it. Anything the scanner cannot balance is
 * returned as a problem and the reader reports it; nothing here is ever edited.
 */

/**
 * @typedef {object} Arg
 * @property {string|null} label  `size` in `size: 13` or `fontSize = 13.sp`; null when positional
 * @property {string} text         the argument as written, trimmed, label removed
 * @property {number} start        offset of `text` in the source
 * @property {number} end
 *
 * @typedef {object} Call
 * @property {string} name         `Button`, `Modifier`, `EdgeInsets.all`, `padding` (for a chain link)
 * @property {number} start        offset of the name
 * @property {number} open         offset of `(` (-1 when called with a closure only)
 * @property {number} close        offset of `)` (-1 when there is none)
 * @property {Arg[]} args
 * @property {{ label: string|null, open: number, close: number }[]} closures  trailing closures / lambdas
 * @property {Call[]} chain        `.modifier(…)` links after the call, in order
 * @property {number} end          offset just past the call and its whole chain
 * @property {number|null} parent  index of the enclosing call
 * @property {number} line
 */

const OPEN = { '(': ')', '[': ']', '{': '}' };

/**
 * Replace comments and string contents with spaces, keeping quotes, offsets and newlines.
 * Handles nested block comments (Swift, Kotlin and Dart all nest them), triple-quoted strings and
 * Dart raw strings. Returns the masked text and the first unterminated construct, if any.
 * @param {string} src
 * @returns {{ text: string, problem: { at: number, message: string }|null }}
 */
export function mask(src) {
  const out = src.split('');
  const blank = (a, b) => { for (let i = a; i < b; i++) if (out[i] !== '\n' && out[i] !== '\r') out[i] = ' '; };
  const n = src.length;
  let i = 0;
  while (i < n) {
    const c = src[i];
    if (c === '/' && src[i + 1] === '/') {
      let e = src.indexOf('\n', i);
      if (e < 0) e = n;
      blank(i, e);
      i = e;
      continue;
    }
    if (c === '/' && src[i + 1] === '*') {
      let depth = 1;
      let k = i + 2;
      while (k < n && depth) {
        if (src[k] === '/' && src[k + 1] === '*') { depth++; k += 2; continue; }
        if (src[k] === '*' && src[k + 1] === '/') { depth--; k += 2; continue; }
        k++;
      }
      if (depth) return { text: out.join(''), problem: { at: i, message: 'unterminated comment' } };
      blank(i, k);
      i = k;
      continue;
    }
    if (c === '"' || c === "'") {
      const raw = i > 0 && src[i - 1] === 'r' && !/[\w$]/.test(src[i - 2] ?? '');
      const triple = src.startsWith(c.repeat(3), i);
      const q = triple ? c.repeat(3) : c;
      let k = i + q.length;
      let ok = false;
      while (k < n) {
        if (!raw && src[k] === '\\') { k += 2; continue; }
        if (!triple && src[k] === '\n') break;
        if (src.startsWith(q, k)) { ok = true; break; }
        k++;
      }
      if (!ok) return { text: out.join(''), problem: { at: i, message: 'unterminated string' } };
      blank(i + q.length, k);
      i = k + q.length;
      continue;
    }
    i++;
  }
  return { text: out.join(''), problem: null };
}

/** Offset of the bracket closing the one at `at` in masked text, or -1. */
export function closeOf(m, at) {
  const want = [OPEN[m[at]]];
  for (let k = at + 1; k < m.length; k++) {
    const c = m[k];
    if (OPEN[c]) want.push(OPEN[c]);
    else if (c === ')' || c === ']' || c === '}') {
      if (c !== want.pop()) return -1;
      if (!want.length) return k;
    }
  }
  return -1;
}

/** Split m[a, b) at top-level commas into labelled arguments (offsets into the source). */
export function splitArgs(m, src, a, b) {
  const out = [];
  let depth = 0;
  let from = a;
  const push = (s, e) => {
    const raw = src.slice(s, e);
    if (!raw.trim()) return;
    const lead = raw.length - raw.trimStart().length;
    const masked = m.slice(s + lead, e);
    const lab = /^([A-Za-z_]\w*)\s*(?::(?!:)|=(?![=>]))\s*/.exec(masked);
    const off = s + lead + (lab ? lab[0].length : 0);
    const text = src.slice(off, e).trimEnd();
    out.push({ label: lab ? lab[1] : null, text, start: off, end: off + text.length });
  };
  for (let k = a; k < b; k++) {
    const c = m[k];
    if (OPEN[c]) depth++;
    else if (c === ')' || c === ']' || c === '}') depth--;
    else if (c === ',' && depth === 0) { push(from, k); from = k + 1; }
  }
  push(from, b);
  return out;
}

const ws = (m, p) => { while (p < m.length && /\s/.test(m[p])) p++; return p; };

/**
 * Every call in the file whose name starts with a capital letter (a view, widget or composable),
 * or that is named in `alsoLower` (functions such as `withAnimation`), with modifier chains.
 * @param {string} src
 * @param {{ alsoLower?: RegExp, closures?: boolean }} [o]  closures: Swift and Kotlin trailing closures
 * @returns {{ calls: Call[], masked: string, problem: { at: number, message: string }|null }}
 */
export function scanCalls(src, { alsoLower = /^$/, closures = true } = {}) {
  const { text: m, problem } = mask(src);
  const calls = [];
  const lineStarts = [0];
  for (let i = 0; i < src.length; i++) if (src.charCodeAt(i) === 10) lineStarts.push(i + 1);
  const lineOf = (off) => { let lo = 0; let hi = lineStarts.length - 1; while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (lineStarts[mid] <= off) lo = mid; else hi = mid - 1; } return lo + 1; };
  if (problem) return { calls, masked: m, problem, lineOf };
  // Brackets must balance over the whole file, or no span can be trusted.
  const stack = [];
  for (let k = 0; k < m.length; k++) {
    const c = m[k];
    if (OPEN[c]) stack.push(k);
    else if (c === ')' || c === ']' || c === '}') {
      const o = stack.pop();
      if (o === undefined || OPEN[m[o]] !== c) return { calls, masked: m, problem: { at: o ?? k, message: `unbalanced "${c}"` }, lineOf };
    }
  }
  if (stack.length) return { calls, masked: m, problem: { at: stack[stack.length - 1], message: `"${m[stack[stack.length - 1]]}" never closes` }, lineOf };

  /** Arguments, closures and the end of one call whose name ends at p. */
  function tail(name, start, p, link = false) {
    const call = { name, start, open: -1, close: -1, args: [], closures: [], chain: [], end: p, parent: null, line: lineOf(start) };
    let q = ws(m, p);
    if (m[q] === '(') {
      const c = closeOf(m, q);
      if (c < 0) return null;
      call.open = q;
      call.close = c;
      call.args = splitArgs(m, src, q + 1, c);
      call.end = c + 1;
      q = c + 1;
    }
    if (closures) {
      // A trailing closure on the same statement, then labelled ones (`label: { … }`).
      for (;;) {
        const r = ws(m, q);
        const lab = /^([A-Za-z_]\w*)\s*:\s*\{/.exec(m.slice(r, r + 60));
        const sameLine = !/\n/.test(m.slice(q, r)) || lab;
        if (m[r] === '{' && sameLine && (link || call.open >= 0 || call.closures.length || /^[A-Z]/.test(name) || alsoLower.test(name))) {
          const c = closeOf(m, r);
          if (c < 0) return null;
          call.closures.push({ label: null, open: r, close: c });
          call.end = c + 1;
          q = c + 1;
          continue;
        }
        if (lab && call.closures.length) {
          const o = r + lab[0].length - 1;
          const c = closeOf(m, o);
          if (c < 0) return null;
          call.closures.push({ label: lab[1], open: o, close: c });
          call.end = c + 1;
          q = c + 1;
          continue;
        }
        break;
      }
    }
    return call;
  }

  /** `.modifier(…)` links after position p. */
  function chain(call) {
    let q = call.end;
    for (;;) {
      const r = ws(m, q);
      const link = /^\??\.([A-Za-z_]\w*)/.exec(m.slice(r, r + 80));
      if (!link) break;
      const t = tail(link[1], r + link[0].length - link[1].length, r + link[0].length, true);
      if (!t) break;
      call.chain.push(t);
      call.end = t.end;
      q = t.end;
    }
  }

  // A name called with ( or {, or a bare `Modifier` whose chain starts on the next line.
  const re = /(?<![\w$.])([A-Za-z_]\w*(?:\.[A-Za-z_]\w*)?)(?=\s*[({])|(?<![\w$.])(Modifier)(?=\s*\.\s*[A-Za-z_])/g;
  for (let mm; (mm = re.exec(m));) {
    if (mm[2]) {
      const t = tail('Modifier', mm.index, mm.index + 8);
      chain(t);
      if (t.chain.length) calls.push(t);
      continue;
    }
    const name = mm[1];
    const head = name.split('.')[0];
    if (!/^[A-Z]/.test(head) && !alsoLower.test(name)) continue;
    if (/^(if|for|while|switch|guard|return|catch|when|fun|func|init|class|struct|enum|extension|protocol|object|interface|var|let|val|final|const)$/.test(name)) continue;
    const before = m.slice(Math.max(0, mm.index - 30), mm.index);
    if (/\b(class|struct|enum|extension|protocol|interface|object|fun|func|typealias|import)\s+$/.test(before)) continue;
    const t = tail(name, mm.index, mm.index + name.length);
    if (!t || (t.open < 0 && !t.closures.length)) continue;
    // A type in a declaration (`: View {`, `some View {`, `-> Widget {`) is not a call.
    if (t.open < 0 && /(:|->|\bsome|\bany|\bextends|\bwith|\bimplements|,)\s*$/.test(before)) continue;
    chain(t);
    calls.push(t);
  }
  // Parents by containment: the smallest enclosing span.
  for (let i = 0; i < calls.length; i++) {
    let best = null;
    for (let j = 0; j < calls.length; j++) {
      if (i === j) continue;
      const a = calls[j];
      if (a.start <= calls[i].start && calls[i].end <= a.end && (a.start < calls[i].start || a.end > calls[i].end)) {
        if (best === null || a.end - a.start < calls[best].end - calls[best].start) best = j;
      }
    }
    calls[i].parent = best;
  }
  return { calls, masked: m, problem: null, lineOf };
}

/** The argument with this label, or null. */
export const arg = (call, label) => call.args.find((a) => a.label === label) || null;

/** Is offset `at` inside the call (arguments, closures or chain)? */
export const inside = (call, at) => at > call.start && at < call.end;
