#!/usr/bin/env node
/**
 * Builds every page in demo/src/ to demo/: self-contained files you can open by
 * double-click (browsers refuse ES-module imports from file://, so the skill's
 * assets are inlined rather than linked). Source of truth stays in
 * skills/second-nature/assets.
 *
 *   node tools/build-demo.mjs
 *
 * In a source page:
 *   /* @css skills/second-nature/assets/tokens.css *\/     inlines a stylesheet
 *   // @module Physics skills/second-nature/assets/physics.js   inlines a module as `const Physics = {…}`
 * A module that imports from another one (`import { a } from './physics.js'`) gets
 * that import rewritten to read from the namespace the page gave that file, so list
 * dependencies before the modules that use them.
 */
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';

const root = new URL('..', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');

function build(page) {
  let html = read(`demo/src/${page}`);

  // file name → the namespace this page inlines it as
  const namespaces = {};
  for (const m of html.matchAll(/\/\/\s*@module\s+(\w+)\s+(\S+)/g)) namespaces[m[2].split('/').pop()] = m[1];

  const inlineImports = (source, from) =>
    source.replace(/^import \{([^}]+)\} from '\.\/([\w.-]+)';\s*$/gm, (_, names, file) => {
      if (!namespaces[file]) throw new Error(`build-demo: ${page}: ${from} imports ${file}, which the page does not declare with @module`);
      return `const {${names.replace(/(\w+) as (\w+)/g, '$1: $2')}} = ${namespaces[file]};`;
    });

  /** Wrap an ES module as `const Name = (() => { …; return { exports } })()`. */
  const asNamespace = (name, path) => {
    const source = inlineImports(read(path), path);
    const names = [...source.matchAll(/^export (?:async )?(?:function\*?|const|let|class) ([A-Za-z_$][\w$]*)/gm)].map((m) => m[1]);
    return `const ${name} = (() => {\n${source.replace(/^export /gm, '')}\nreturn { ${names.join(', ')} };\n})();`;
  };

  html = html.replace(/\/\*\s*@css\s+(\S+)\s*\*\//g, (_, path) => read(path));
  html = html.replace(/\/\/\s*@module\s+(\w+)\s+(\S+)/g, (_, name, path) => asNamespace(name, path));
  writeFileSync(new URL(`demo/${page}`, root), html);
  console.log(`demo/${page}  ${(html.length / 1024).toFixed(1)} kB`);
}

for (const page of readdirSync(new URL('demo/src/', root)).filter((f) => f.endsWith('.html')).sort()) build(page);
