/**
 * second-nature · improve/readers.mjs
 *
 * The source readers. A reader is { id, extensions, read(source, file) → Doc } (see ir.mjs for Doc).
 * The longest matching extension wins, so '.component.ts' (Angular) beats '.ts'. Add one with
 * registerReader(); a report-only reader simply marks its declarations editable: false.
 */
import { createDoc, readSignals } from './ir.mjs';
import { scanCSS } from './css.mjs';
import { scanMarkup } from './markup.mjs';
import { scanJS } from './js.mjs';
import { NATIVE_READERS, isReactNative, readReactNative } from './native.mjs';

/**
 * @typedef {object} Reader
 * @property {string} id
 * @property {string[]} extensions  lower case, with the dot; matched against the end of the file name
 * @property {(source: string, file?: string) => import('./ir.mjs').Doc} read
 */

const css = (dialect) => (source, file) => {
  const doc = createDoc(source, { file, reader: dialect });
  scanCSS(doc, source, 0, { dialect, sheet: true });
  readSignals(doc);
  return doc;
};

const markup = (framework) => (source, file) => {
  const doc = createDoc(source, { file, reader: framework });
  scanMarkup(doc, source, 0, { framework });
  readSignals(doc);
  return doc;
};

const script = ({ jsx, angular }) => (source, file) => {
  // React Native shares .jsx/.tsx/.js and is told apart by its import: read report-only by native.mjs.
  if (jsx && !angular && isReactNative(source)) return readReactNative(source, file);
  const doc = createDoc(source, { file, reader: angular ? 'angular' : jsx ? 'jsx' : 'js' });
  scanJS(doc, source, 0, { jsx, angular: angular || /@Component\s*\(/.test(source) });
  readSignals(doc);
  return doc;
};

/** @type {Reader[]} */
export const READERS = [
  { id: 'css', extensions: ['.css', '.pcss', '.postcss'], read: css('css') },
  { id: 'scss', extensions: ['.scss'], read: css('scss') },
  { id: 'less', extensions: ['.less'], read: css('less') },
  { id: 'html', extensions: ['.html', '.htm'], read: markup('html') },
  { id: 'vue', extensions: ['.vue'], read: markup('vue') },
  { id: 'svelte', extensions: ['.svelte'], read: markup('svelte') },
  { id: 'angular-template', extensions: ['.component.html', '.ng.html'], read: markup('angular') },
  { id: 'angular', extensions: ['.component.ts'], read: script({ jsx: false, angular: true }) },
  { id: 'jsx', extensions: ['.jsx', '.tsx', '.js', '.mjs', '.cjs'], read: script({ jsx: true }) },
  { id: 'ts', extensions: ['.ts', '.mts', '.cts'], read: script({ jsx: false }) },
  ...NATIVE_READERS,
];

/** Add or replace a reader (by id). */
export function registerReader(reader) {
  const i = READERS.findIndex((r) => r.id === reader.id);
  if (i >= 0) READERS[i] = reader;
  else READERS.push(reader);
}

/** The reader for a file name, or null. */
export function readerFor(file) {
  const name = String(file).toLowerCase();
  let best = null;
  let len = 0;
  for (const r of READERS) {
    for (const ext of r.extensions) {
      if (name.endsWith(ext) && ext.length > len) { best = r; len = ext.length; }
    }
  }
  return best;
}

/** Read a source with the reader for its file name (or an explicit reader id). */
export function read(source, file, readerId) {
  const reader = readerId ? READERS.find((r) => r.id === readerId) : readerFor(file);
  if (!reader) throw new Error(`No reader for ${file || readerId}`);
  return reader.read(source, file);
}
