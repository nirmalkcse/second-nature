// Assembles skills/second-nature/templates/print/*.html from tools/templates-print/src/*.html and the shared parts in parts/.
// Edit the sources here, then run: node tools/templates-print/build.mjs (npm run templates:build)
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, '../../skills/second-nature/templates/print');
const part = (n) => readFileSync(join(here, 'parts', n), 'utf8').trimEnd();
const attrs = (s) => Object.fromEntries([...s.matchAll(/(\w+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));

const OUTPUT = 'Output:output=bleed|Bleed,marks|Bleed + marks,trim|Trim only';

function toolbar(a) {
  const groups = (a.groups || '').replace('OUTPUT', OUTPUT).split(';').filter(Boolean).map((g) => {
    const [legend, rest] = g.split(':');
    const [name, opts] = rest.split('=');
    const items = opts.split(',').map((o) => {
      const [value, text] = o.split('|');
      return `      <label><input type="radio" name="${name}" value="${value}"><span>${text}</span></label>`;
    });
    return `  <fieldset>\n    <legend>${legend}</legend>\n    <div class="seg">\n${items.join('\n')}\n    </div>\n  </fieldset>`;
  });
  return `<header class="toolbar" aria-label="Print set-up">
  <strong>${a.title}</strong>
${groups.join('\n')}
  <label class="check"><input type="checkbox" name="guides" checked> Guides</label>
  <button type="button" data-print>Print or save as PDF</button>
  <p role="status"></p>
  <p class="note">${a.note} Guides never print. Chrome: Print, Margins None, Background graphics on. The PDF is RGB: convert it to the printer’s CMYK profile before press (<a href="../../references/media/print-production.md">print-production.md</a>, sections 3–5).</p>
</header>`;
}

for (const file of readdirSync(join(here, 'src')).filter((f) => f.endsWith('.html'))) {
  let html = readFileSync(join(here, 'src', file), 'utf8');
  html = html
    .replace(/<!--@NOTES ([^>]*)-->/, (_, s) => {
      const a = attrs(s);
      const notes = a.bleed === 'no'
        ? part('notes.html').replace(/\{\{BLEED\}\}[\s\S]*\{\{\/BLEED\}\}/, '  BLEED. None: this document goes to office printers or travels as a PDF,\n  so the page is the trim size and the margins keep everything clear.')
        : part('notes.html').replace(/\{\{\/?BLEED\}\}/g, '');
      return notes.replace('{{FILE}}', file).replace('{{PDF}}', a.pdf).replace('{{QUERY}}', a.query);
    })
    .replace('/*@TOKENS*/', part('tokens.css'))
    .replace('/*@CORE*/', part('core.css'))
    .replace('/*@CORE_JS*/', part('core.js').replace(/^<script>\n|\n<\/script>$/g, ''))
    .replace(/<!--@TOOLBAR ([^>]*)-->/, (_, s) => toolbar(attrs(s)));
  if (/@(NOTES|TOKENS|CORE|TOOLBAR)/.test(html)) throw new Error(`${file}: unreplaced placeholder`);
  writeFileSync(join(out, file), html);
  console.log('built', file, html.split('\n').length, 'lines');
}
