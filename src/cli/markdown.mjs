/**
 * second-nature · src/cli/markdown.mjs
 *
 * Library Markdown for a terminal: headings in bold, **strong** in bold, links reduced to their
 * text, and tables turned into one block per row (first cell as the heading, then each column
 * labelled), because a six-column table does not fit a terminal and wrapping it ruins it.
 */
const inline = (s, p) => s
  .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
  .replace(/\*\*([^*]+)\*\*/g, (_, t) => p.bold(t))
  .replace(/`([^`]+)`/g, (_, t) => p.cyan(t));

const cells = (line) => line.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());

/** Render one Markdown block (a section of a library file) for the terminal. */
export function markdownBlock(md, p) {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^\s*\|/.test(line) && /^\s*\|[\s:|-]+\|\s*$/.test(lines[i + 1] || '')) {
      const head = cells(line).map((h) => h.toLowerCase());
      const width = Math.max(...head.slice(1).map((h) => h.length));
      i += 2;
      for (; i < lines.length && /^\s*\|/.test(lines[i]); i++) {
        const row = cells(lines[i]);
        out.push(`  ${p.bold(inline(row[0], p))}`);
        row.slice(1).forEach((c, j) => out.push(`    ${p.dim(head[j + 1].padEnd(width))}  ${inline(c, p)}`));
      }
      i--;
      continue;
    }
    if (/^#{1,6}\s/.test(line)) { out.push(p.bold(line.replace(/^#+\s*/, ''))); continue; }
    out.push(inline(line, p));
  }
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}
