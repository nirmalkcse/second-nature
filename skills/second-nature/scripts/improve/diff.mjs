/**
 * second-nature · improve/diff.mjs
 *
 * Unified diffs: unifiedDiff(a, b, name) writes one that `git apply` and `patch -p1` accept, and
 * applyPatch(text, patch) applies one strictly (every context line must match), so a test can prove
 * the diff improve.mjs prints is the change it would write. Line endings are kept as they are.
 */

/** Lines with their terminators ("a\n", "b\r\n", and a last line that may have none). */
export function splitLines(text) {
  return text.match(/[^\n]*\n|[^\n]+$/g) || [];
}

/** Myers' O(ND) diff of two line arrays → [[op, line]] with op ' ', '-' or '+'. */
function diffLines(a, b) {
  let head = 0;
  while (head < a.length && head < b.length && a[head] === b[head]) head++;
  let tail = 0;
  while (tail < a.length - head && tail < b.length - head && a[a.length - 1 - tail] === b[b.length - 1 - tail]) tail++;
  const A = a.slice(head, a.length - tail);
  const B = b.slice(head, b.length - tail);
  const n = A.length;
  const m = B.length;
  const max = n + m;
  const off = max + 1;
  const v = new Int32Array(2 * max + 3);
  const trace = [];
  let done = n === 0 && m === 0;
  for (let d = 0; d <= max && !done; d++) {
    trace.push(v.slice());
    for (let k = -d; k <= d; k += 2) {
      let x = k === -d || (k !== d && v[off + k - 1] < v[off + k + 1]) ? v[off + k + 1] : v[off + k - 1] + 1;
      let y = x - k;
      while (x < n && y < m && A[x] === B[y]) { x++; y++; }
      v[off + k] = x;
      if (x >= n && y >= m) { done = true; break; }
    }
  }
  const ops = [];
  let x = n;
  let y = m;
  for (let d = trace.length - 1; d >= 0 && (x > 0 || y > 0); d--) {
    const t = trace[d];
    const k = x - y;
    const prevK = k === -d || (k !== d && t[off + k - 1] < t[off + k + 1]) ? k + 1 : k - 1;
    const prevX = t[off + prevK];
    const prevY = prevX - prevK;
    while (x > prevX && y > prevY) { ops.push([' ', A[x - 1]]); x--; y--; }
    if (d > 0) {
      if (x === prevX) ops.push(['+', B[y - 1]]);
      else ops.push(['-', A[x - 1]]);
    }
    x = prevX;
    y = prevY;
  }
  ops.reverse();
  return [...a.slice(0, head).map((l) => [' ', l]), ...ops, ...a.slice(a.length - tail).map((l) => [' ', l])];
}

const show = (op, line) => (line.endsWith('\n') ? `${op}${line}` : `${op}${line}\n\\ No newline at end of file\n`);

/**
 * A unified diff between two texts, or '' when they are equal.
 * @param {string} before
 * @param {string} after
 * @param {string} name  path shown in the headers (a/<name>, b/<name>)
 */
export function unifiedDiff(before, after, name = 'file', context = 3) {
  if (before === after) return '';
  const ops = diffLines(splitLines(before), splitLines(after));
  const changes = ops.map((o, i) => (o[0] !== ' ' ? i : -1)).filter((i) => i >= 0);
  const hunks = [];
  for (const i of changes) {
    const h = hunks[hunks.length - 1];
    if (h && i - h.end <= context * 2) h.end = i;
    else hunks.push({ start: i, end: i });
  }
  let out = `--- a/${name}\n+++ b/${name}\n`;
  for (const h of hunks) {
    const from = Math.max(0, h.start - context);
    const to = Math.min(ops.length - 1, h.end + context);
    let oldLine = 1;
    let newLine = 1;
    for (let i = 0; i < from; i++) {
      if (ops[i][0] !== '+') oldLine++;
      if (ops[i][0] !== '-') newLine++;
    }
    let oldCount = 0;
    let newCount = 0;
    let body = '';
    for (let i = from; i <= to; i++) {
      const [op, line] = ops[i];
      if (op !== '+') oldCount++;
      if (op !== '-') newCount++;
      body += show(op, line);
    }
    const range = (start, count) => `${count === 0 ? start - 1 : start}${count === 1 ? '' : `,${count}`}`;
    out += `@@ -${range(oldLine, oldCount)} +${range(newLine, newCount)} @@\n${body}`;
  }
  return out;
}

/**
 * Apply a unified diff to a text. Returns the patched text, or null if any hunk does not match.
 * @param {string} text
 * @param {string} patch
 */
export function applyPatch(text, patch) {
  const lines = splitLines(text);
  const plines = patch.split('\n');
  const out = [];
  let cursor = 0;
  let i = 0;
  while (i < plines.length && !plines[i].startsWith('@@')) i++;
  while (i < plines.length) {
    const m = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/.exec(plines[i]);
    if (!m) { i++; continue; }
    const oldStart = Number(m[1]);
    const oldCount = m[2] === undefined ? 1 : Number(m[2]);
    const at = oldCount === 0 ? oldStart : oldStart - 1;
    if (at < cursor) return null;
    while (cursor < at) out.push(lines[cursor++]);
    i++;
    const body = [];
    while (i < plines.length && !plines[i].startsWith('@@') && !plines[i].startsWith('--- ')) {
      const l = plines[i];
      if (l.startsWith('\\')) {
        const prev = body[body.length - 1];
        if (prev) prev.text = prev.text.replace(/\n$/, '');
      } else if (l !== '' || i < plines.length - 1) {
        body.push({ op: l[0] || ' ', text: `${l.slice(1)}\n` });
      }
      i++;
    }
    for (const { op, text: t } of body) {
      if (op === ' ' || op === '-') {
        if (lines[cursor] !== t) return null;
        cursor++;
        if (op === ' ') out.push(t);
      } else if (op === '+') out.push(t);
      else return null;
    }
  }
  while (cursor < lines.length) out.push(lines[cursor++]);
  return out.join('');
}
