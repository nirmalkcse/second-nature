/**
 * second-nature · improve/native.mjs
 *
 * Report-only readers for native and cross-platform UI code: SwiftUI (.swift), Jetpack Compose (.kt),
 * Flutter (.dart) and React Native (.jsx/.tsx/.js files that import 'react-native'). They never edit:
 * every declaration they produce is editable: false, so the engine reports and suggests, and
 * --diff and --write leave these files byte-for-byte alone.
 *
 * Each reader fills the shared intermediate form (ir.mjs), so the shared rules run where they apply:
 *   elements  one per view, widget or composable call (tag = the name as written: Button, Icon, Text)
 *   blocks    style a view carries that CSS can describe: font-size (in pt, so WCAG's 18 pt large-text
 *             line holds), color and background-color as hex, for contrast, small-text and scatter
 * and adds doc.platform plus doc.facts: what the native rules need that CSS cannot say (a font that
 * does not scale, a hard-coded colour outside the theme, a tap target with its size, an image-only
 * button and whether it has a label, a padding literal, a text-scale clamp, an animation call).
 * A reader records what is there; the rules in native-rules.mjs decide what is wrong.
 */
import { createDoc, lineOf, unparsed, readSignals } from './ir.mjs';
import { scanCalls, closeOf, splitArgs, arg, mask } from './native-scan.mjs';
import { scanJS, styleObjectIn } from './js.mjs';

/**
 * @typedef {object} Fact
 * @property {'font'|'color'|'target'|'label'|'role'|'spacing'|'text-scale'|'motion'} kind
 * @property {number} line
 * @property {number} start   offset of `text` in the source
 * @property {string} text    the code as written (a whole call or argument), for the suggestion
 */

const hex2 = (v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0');

/** 0xAARRGGBB (Compose, Flutter) → #rrggbb or #rrggbbaa. */
export function argbHex(text) {
  const m = /^0x([0-9a-f]{8}|[0-9a-f]{6})$/i.exec(String(text).trim());
  if (!m) return null;
  const h = m[1].toLowerCase();
  if (h.length === 6) return `#${h}`; // Compose Color(0xRRGGBB) as Long and Flutter alike: alpha 0 would be invisible; read as opaque
  const a = h.slice(0, 2);
  return `#${h.slice(2)}${a === 'ff' ? '' : a}`;
}

/** A Swift colour component: `0.2`, `51/255`, `51 / 255.0`. */
function component(text) {
  const m = /^\s*(\d*\.?\d+)\s*(?:\/\s*(\d*\.?\d+))?\s*$/.exec(text || '');
  return m ? Number(m[1]) / (m[2] ? Number(m[2]) : 1) : null;
}

/** Make a Doc with the native extensions. */
function nativeDoc(source, file, reader, platform) {
  const doc = createDoc(source, { file, reader });
  doc.platform = platform;
  doc.facts = [];
  return doc;
}

/** Elements from calls; returns the calls. */
function elementsFrom(doc, calls) {
  for (const c of calls) {
    doc.elements.push({
      tag: c.name,
      attrs: c.args.map((a) => ({ name: a.label ?? '', value: a.text, start: a.start, end: a.end, quote: null, dynamic: true })),
      start: c.start,
      line: c.line,
      parent: c.parent,
      framework: doc.platform,
    });
  }
}

/** A style block for one element (report-only). */
function blockFor(doc, element, selector, props) {
  const block = { selector, header: selector, decls: [], line: doc.elements[element]?.line ?? 1, media: [], keyframes: false, element, close: -1, indent: '', sheet: null };
  for (const [prop, value, at] of props) {
    if (value === null || value === undefined) continue;
    block.decls.push({ prop, value, line: lineOf(doc, at), start: -1, end: -1, important: false, editable: false, syntax: 'css', quote: null, block });
  }
  if (block.decls.length) doc.blocks.push(block);
  return block;
}

const ancestors = (calls, i) => {
  const out = [];
  for (let p = calls[i].parent; p !== null; p = calls[p].parent) out.push(p);
  return out;
};
const within = (calls, i, a, b) => calls[i].start >= a && calls[i].start < b;
const descendants = (calls, i) => calls.map((_, j) => j).filter((j) => j !== i && calls[j].start > calls[i].start && calls[j].start < calls[i].end);

/** Every `name(` in masked text whose name is matched by re: [{ name, start, open, close, args }]. */
function callsByRegex(masked, src, re) {
  const out = [];
  for (let m; (m = re.exec(masked));) {
    const open = m.index + m[0].length - 1;
    const close = closeOf(masked, open);
    if (close < 0) continue;
    out.push({ name: m[1], start: m.index, open, close, args: splitArgs(masked, src, open + 1, close), text: src.slice(m.index, close + 1) });
  }
  return out;
}

/* ── SwiftUI ──────────────────────────────────────────────────────────── */

const SWIFT_INTERACTIVE = /^(Button|Link|Toggle|Menu|NavigationLink|ShareLink)$/;

/** @returns {import('./ir.mjs').Doc} */
export function readSwiftUI(source, file) {
  const doc = nativeDoc(source, file, 'swiftui', 'swiftui');
  const { calls, masked, problem } = scanCalls(source, { alsoLower: /^withAnimation$/ });
  if (problem) { unparsed(doc, problem.at, source.length, `Swift not understood: ${problem.message}; the file is reported, never edited`); return doc; }
  elementsFrom(doc, calls);
  const fact = (kind, at, text, extra) => doc.facts.push({ kind, line: lineOf(doc, at), start: at, text, ...extra });

  // Fonts: .system(size:) and .custom(_, fixedSize:) do not follow Dynamic Type.
  const fontPt = new Map(); // offset of the .font( link → pt
  for (const f of callsByRegex(masked, source, /\.(font)\(/g)) {
    const inner = f.args[0]?.text ?? '';
    const sys = /^(?:Font)?\.system\(\s*size:\s*(\d*\.?\d+)\s*(.*)\)$/s.exec(inner);
    const fixed = /^(?:Font)?\.custom\(\s*("[^"]*"|[\w.]+)\s*,\s*fixedSize:\s*(\d*\.?\d+)\s*\)$/s.exec(inner);
    if (sys) {
      const weight = /weight:\s*(\.\w+)/.exec(sys[2])?.[1] ?? null;
      const design = /design:\s*(\.\w+)/.exec(sys[2])?.[1] ?? null;
      fact('font', f.start, f.text, { size: Number(sys[1]), unit: 'pt', scales: false, api: 'system-size', weight, design });
      fontPt.set(f.start, Number(sys[1]));
    } else if (fixed) {
      fact('font', f.start, f.text, { size: Number(fixed[2]), unit: 'pt', scales: false, api: 'custom-fixed', family: fixed[1] });
      fontPt.set(f.start, Number(fixed[2]));
    }
  }

  // Colours written as numbers instead of an asset or a semantic colour.
  const colours = new Map(); // call start → hex
  for (const c of callsByRegex(masked, source, /(?<![\w.])(Color|UIColor|NSColor)\(/g)) {
    const r = arg(c, 'red');
    const g = arg(c, 'green');
    const b = arg(c, 'blue');
    const hexArg = arg(c, 'hex');
    let hex = null;
    if (r && g && b) {
      const v = [r, g, b].map((x) => component(x.text));
      if (v.every((x) => x !== null)) hex = `#${v.map((x) => hex2(x * 255)).join('')}`;
    } else if (hexArg) {
      const t = hexArg.text.replace(/^"#?|"$/g, '').replace(/^0x/i, '');
      if (/^[0-9a-f]{6}$/i.test(t)) hex = `#${t.toLowerCase()}`;
    } else if (/#colorLiteral\(/.test(c.text)) {
      const m = /red:\s*([\d.]+)\s*,\s*green:\s*([\d.]+)\s*,\s*blue:\s*([\d.]+)/.exec(c.text);
      if (m) hex = `#${[m[1], m[2], m[3]].map((x) => hex2(Number(x) * 255)).join('')}`;
    }
    if (!hex) continue;
    const lineText = source.slice(doc.lineStarts[lineOf(doc, c.start) - 1]).split('\n')[0];
    const theme = /^\s*(?:(?:public|internal|private|fileprivate)\s+)?static\s+(?:let|var)\s+\w+/.test(lineText);
    colours.set(c.start, hex);
    fact('color', c.start, c.text, { hex, theme, api: c.name });
  }
  const colourIn = (text, at) => {
    for (const [start, hex] of colours) if (start >= at && start < at + text.length) return hex;
    const sem = /^(?:Color)?\.(white|black)$/.exec(text.trim());
    return sem ? (sem[1] === 'white' ? '#ffffff' : '#000000') : null;
  };

  // Spacing literals: .padding(13), .padding(.horizontal, 13), EdgeInsets(top: 13, …), stack spacing:.
  for (const p of callsByRegex(masked, source, /\.(padding)\(/g)) {
    for (const a of p.args) {
      if (a.label && !/^(top|leading|bottom|trailing)$/.test(a.label)) continue;
      if (/^\d*\.?\d+$/.test(a.text)) fact('spacing', a.start, a.text, { value: Number(a.text), numStart: 0, numEnd: a.text.length, call: p.text });
    }
  }
  for (const c of calls) {
    if (c.name === 'EdgeInsets' || /^(VStack|HStack|LazyVStack|LazyHStack|Grid|LazyVGrid|LazyHGrid)$/.test(c.name)) {
      for (const a of c.args) {
        if (!/^(top|leading|bottom|trailing|spacing|horizontalSpacing|verticalSpacing)$/.test(a.label || '')) continue;
        if (/^\d*\.?\d+$/.test(a.text)) fact('spacing', a.start, a.text, { value: Number(a.text), numStart: 0, numEnd: a.text.length, call: `${a.label}: ${a.text}` });
      }
    }
  }

  // Buttons: targets and labels.
  calls.forEach((c, i) => {
    const tappable = SWIFT_INTERACTIVE.test(c.name) || c.chain.some((l) => l.name === 'onTapGesture');
    if (!tappable) return;
    // The label is the closure called label:, or the only closure of Button(action:).
    const labelClosure = c.closures.find((x) => x.label === 'label') || (c.closures.length === 1 && (arg(c, 'action') || c.name !== 'Button') ? c.closures[0] : null) || (c.closures.length === 2 ? c.closures[1] : null);
    const inLabel = labelClosure ? descendants(calls, i).filter((j) => within(calls, j, labelClosure.open, labelClosure.close)) : [];
    const span = source.slice(c.start, c.end);
    if (c.name === 'Button' || c.name === 'Link' || c.name === 'Menu') {
      const titled = c.args.some((a) => a.label === null && /^"/.test(a.text)) || c.args.some((a) => a.label === 'title');
      const hasText = inLabel.some((j) => /^(Text|Label)$/.test(calls[j].name));
      const image = inLabel.some((j) => calls[j].name === 'Image');
      const labelled = /\.accessibilityLabel\(/.test(span) || /\bImage\([^)]*\blabel:/.test(span);
      if (!titled && !hasText && image) fact('label', c.start, span.split('\n')[0].trim(), { tag: c.name, content: 'image', labelled, element: i });
    }
    // Size: frames on the control itself, else on the outermost views of its label.
    const outer = inLabel.filter((j) => calls[j].parent === i);
    const links = [c.chain, ...outer.map((j) => calls[j].chain)];
    let w = -1;
    let h = -1;
    let unknownPad = false;
    for (const chain of links) {
      let fw = -1;
      let fh = -1;
      let pad = 0;
      for (const l of chain) {
        if (l.name === 'frame') {
          const num = (k) => { const x = arg(l, k); return x && /^\d*\.?\d+$/.test(x.text) ? Number(x.text) : -1; };
          fw = Math.max(num('width'), num('minWidth'));
          fh = Math.max(num('height'), num('minHeight'));
          pad = 0;
        } else if (l.name === 'padding' && (fw > 0 || fh > 0)) {
          const last = l.args[l.args.length - 1];
          if (!l.args.length) unknownPad = true;
          else if (l.args.length === 1 && /^\d*\.?\d+$/.test(last.text)) pad += Number(last.text);
          else unknownPad = true;
        }
      }
      if (fw > 0) w = Math.max(w, fw + 2 * pad);
      if (fh > 0) h = Math.max(h, fh + 2 * pad);
    }
    if ((w > 0 || h > 0) && !unknownPad) {
      const known = [w, h].filter((v) => v > 0);
      fact('target', c.start, span.split('\n')[0].trim(), { tag: c.name, size: Math.min(...known), width: w, height: h, unit: 'pt', element: i });
    }
  });

  // Text: a style block for contrast and size.
  calls.forEach((c, i) => {
    if (c.name !== 'Text' && c.name !== 'Label') return;
    let fg = null;
    let bg = null;
    let size = null;
    for (const l of c.chain) {
      const t = l.args[0]?.text ?? '';
      if ((l.name === 'foregroundColor' || l.name === 'foregroundStyle') && l.args.length === 1) fg = colourIn(t, l.args[0].start) ?? fg;
      if (l.name === 'background' && l.args.length === 1) bg = colourIn(t, l.args[0].start) ?? bg;
      if (l.name === 'font' && fontPt.has(l.start - 1)) size = fontPt.get(l.start - 1);
    }
    blockFor(doc, i, c.name, [['font-size', size === null ? null : `${size}pt`, c.start], ['color', fg, c.start], ['background-color', bg, c.start]]);
  });

  // Motion.
  for (const m of masked.matchAll(/(?<![\w.])withAnimation\b|\.(animation|transition|matchedGeometryEffect|repeatForever|symbolEffect|phaseAnimator|keyframeAnimator)\(|(?<![\w.])(PhaseAnimator|KeyframeAnimator)\b/g)) {
    const rest = masked.slice(m.index, m.index + 40);
    if (/^\.animation\(\s*nil\b/.test(rest)) continue;
    fact('motion', m.index, source.slice(m.index, source.indexOf('\n', m.index) < 0 ? undefined : source.indexOf('\n', m.index)).trim(), { api: m[1] || m[2] || 'withAnimation' });
  }
  readSignals(doc);
  return doc;
}

/* ── Jetpack Compose ──────────────────────────────────────────────────── */

const COMPOSE_INTERACTIVE = /^(IconButton|IconToggleButton|FilledIconButton|FilledTonalIconButton|OutlinedIconButton|Button|TextButton|OutlinedButton|ElevatedButton|FilledTonalButton|FloatingActionButton|SmallFloatingActionButton|Checkbox|RadioButton|Switch)$/;
const CLICK = /^(clickable|combinedClickable|toggleable|selectable|triStateToggleable)$/;

/** The links of a Modifier expression call (`Modifier.size(…).clickable {}`). */
const modifierLinks = (c) => (c.name.startsWith('Modifier.') ? [{ name: c.name.slice(9), args: c.args, start: c.start }, ...c.chain] : c.name === 'Modifier' ? c.chain : []);

export function readCompose(source, file) {
  const doc = nativeDoc(source, file, 'compose', 'compose');
  const { calls, masked, problem } = scanCalls(source, { alsoLower: /^(lightColorScheme|darkColorScheme)$/ });
  if (problem) { unparsed(doc, problem.at, source.length, `Kotlin not understood: ${problem.message}; the file is reported, never edited`); return doc; }
  elementsFrom(doc, calls);
  const fact = (kind, at, text, extra) => doc.facts.push({ kind, line: lineOf(doc, at), start: at, text, ...extra });
  const inTheme = (at, re) => calls.some((c) => re.test(c.name) && c.start < at && at < c.end);
  const sizeOf = (a) => (a ? /^(\d*\.?\d+)\.(?:dp|sp)$/.exec(a.text.trim()) : null);

  // Font sizes.
  const fontAt = new Map();
  for (const m of masked.matchAll(/\bfontSize\s*=\s*/g)) {
    const at = m.index + m[0].length;
    const end = (() => { let d = 0; for (let k = at; k < masked.length; k++) { const ch = masked[k]; if ('([{'.includes(ch)) d++; else if (')]}'.includes(ch)) { if (!d) return k; d--; } else if ((ch === ',' || ch === '\n') && !d) return k; } return masked.length; })();
    const text = source.slice(at, end).trim();
    const theme = inTheme(m.index, /^Typography$/);
    const sp = /^(\d*\.?\d+)\.sp$/.exec(text);
    const dp = /(\d*\.?\d+)\.dp\b/.exec(text);
    if (sp) { fact('font', m.index, `fontSize = ${text}`, { size: Number(sp[1]), unit: 'sp', scales: true, api: 'sp', theme, valueStart: at, valueText: text }); fontAt.set(m.index, Number(sp[1])); }
    else if (dp || /nonScaledSp/.test(text)) { fact('font', m.index, `fontSize = ${text}`, { size: dp ? Number(dp[1]) : null, unit: 'dp', scales: false, api: 'dp', theme, valueStart: at, valueText: text }); if (dp) fontAt.set(m.index, Number(dp[1])); }
  }

  // Colours.
  const colours = new Map();
  for (const c of callsByRegex(masked, source, /(?<![\w.])(Color)\(/g)) {
    const hex = c.args.length === 1 ? argbHex(c.args[0].text.replace(/L$|u$|U$/, '')) : null;
    if (!hex) continue;
    const lineText = source.slice(doc.lineStarts[lineOf(doc, c.start) - 1]).split('\n')[0];
    const theme = /^\s*(?:(?:private|internal|public)\s+)?(?:const\s+)?val\s+[A-Z]\w*(?:\s*:\s*Color)?\s*=\s*Color\(/.test(lineText) || inTheme(c.start, /^(lightColorScheme|darkColorScheme|ColorScheme|Colors)$/);
    colours.set(c.start, hex);
    fact('color', c.start, c.text, { hex, theme, api: 'Color' });
  }
  const colourIn = (a) => { if (!a) return null; for (const [s, hex] of colours) if (s >= a.start && s < a.end) return hex; return /^Color\.White$/.test(a.text) ? '#ffffff' : /^Color\.Black$/.test(a.text) ? '#000000' : null; };

  // Spacing: padding(…), PaddingValues(…), Arrangement.spacedBy(…), Spacer(Modifier.height(…)).
  for (const p of callsByRegex(masked, source, /(?<![\w])(padding|PaddingValues|spacedBy)\(/g)) {
    for (const a of p.args) {
      const n = /^(\d*\.?\d+)\.dp$/.exec(a.text);
      if (n) fact('spacing', a.start, a.text, { value: Number(n[1]), numStart: 0, numEnd: n[1].length, call: `${p.name}(${a.label ? `${a.label} = ` : ''}${a.text})` });
    }
  }
  for (const c of calls) {
    if (c.name !== 'Spacer') continue;
    const m = /Modifier\.(height|width)\((\d*\.?\d+)\.dp\)/.exec(source.slice(c.start, c.end));
    if (m) { const at = c.start + source.slice(c.start, c.end).indexOf(`${m[2]}.dp`); fact('spacing', at, `${m[2]}.dp`, { value: Number(m[2]), numStart: 0, numEnd: m[2].length, call: m[0] }); }
  }

  // Targets: a Modifier chain with a click modifier and a small size, or a small size on a Material control.
  calls.forEach((c, i) => {
    const links = modifierLinks(c);
    if (!links.length) return;
    const owner = c.parent !== null ? calls[c.parent] : null;
    const ownerInteractive = owner && COMPOSE_INTERACTIVE.test(owner.name) && owner.args.some((a) => a.label === 'modifier' && a.start <= c.start && c.start < a.end);
    if (!links.some((l) => CLICK.test(l.name)) && !ownerInteractive) return;
    if (links.some((l) => l.name === 'minimumInteractiveComponentSize')) return;
    let w = -1;
    let h = -1;
    for (const l of links) {
      if (/^(size|requiredSize)$/.test(l.name)) {
        const a = sizeOf(l.args[0]);
        const b = sizeOf(l.args[1]) || a;
        if (a) { w = Number(a[1]); h = Number(b[1]); }
      } else if (/^(width|requiredWidth)$/.test(l.name) && sizeOf(l.args[0])) w = Number(sizeOf(l.args[0])[1]);
      else if (/^(height|requiredHeight)$/.test(l.name) && sizeOf(l.args[0])) h = Number(sizeOf(l.args[0])[1]);
      else if (/^(sizeIn|defaultMinSize|heightIn|widthIn)$/.test(l.name)) {
        const mw = sizeOf(arg(l, 'minWidth') || (l.name === 'widthIn' ? arg(l, 'min') : null));
        const mh = sizeOf(arg(l, 'minHeight') || (l.name === 'heightIn' ? arg(l, 'min') : null));
        if (mw) w = Math.max(w, Number(mw[1]));
        if (mh) h = Math.max(h, Number(mh[1]));
      }
    }
    const known = [w, h].filter((v) => v > 0);
    if (!known.length) return;
    const tag = ownerInteractive ? owner.name : 'clickable';
    fact('target', c.start, source.slice(c.start, c.end).split('\n')[0].trim(), { tag, size: Math.min(...known), width: w, height: h, unit: 'dp', element: i });
  });

  // Labels: an Icon or Image with contentDescription = null inside something clickable, with no text.
  calls.forEach((c, i) => {
    if (!/^(Icon|Image)$/.test(c.name)) return;
    const desc = arg(c, 'contentDescription') || (c.args[1] && c.args[1].label === null ? c.args[1] : null);
    if (!desc || desc.text !== 'null') return;
    const host = ancestors(calls, i).find((p) => COMPOSE_INTERACTIVE.test(calls[p].name) || calls[p].args.some((a) => a.label === 'onClick') || calls[p].args.some((a) => (a.label === 'modifier' || (a.label === null && /^Modifier[\s.]/.test(a.text))) && /\.(clickable|combinedClickable|toggleable|selectable)\b/.test(a.text)));
    if (host === undefined) return;
    const hostSpan = source.slice(calls[host].start, calls[host].end);
    const hasText = descendants(calls, host).some((j) => calls[j].name === 'Text');
    const labelled = hasText || /\bsemantics\s*(\([^)]*\))?\s*\{[^}]*contentDescription\s*=/.test(hostSpan);
    fact('label', c.start, source.slice(c.start, c.end).split('\n')[0].trim(), { tag: calls[host].name, content: c.name.toLowerCase(), labelled, element: i });
  });

  // Text blocks for contrast and size.
  calls.forEach((c, i) => {
    if (c.name !== 'Text') return;
    const fs = [...fontAt].find(([at]) => at > c.start && at < c.end);
    const bgMod = arg(c, 'modifier');
    const bgM = bgMod ? /\.background\((?:color\s*=\s*)?/.exec(bgMod.text) : null;
    let bg = null;
    if (bgM) { const at = bgMod.start + bgM.index + bgM[0].length; for (const [s, hex] of colours) if (s >= at && s < bgMod.end) { bg = hex; break; } }
    blockFor(doc, i, 'Text', [['font-size', fs ? `${fs[1]}pt` : null, c.start], ['color', colourIn(arg(c, 'color')), c.start], ['background-color', bg, c.start]]);
  });
  readSignals(doc);
  return doc;
}

/* ── Flutter ──────────────────────────────────────────────────────────── */

const FLUTTER_TAP = /^(GestureDetector|InkWell|InkResponse|IconButton|TextButton|ElevatedButton|OutlinedButton|FilledButton|CupertinoButton)$/;
const FLUTTER_BOX = /^(SizedBox|Container|SizedBox\.square|SizedBox\.fromSize)$/;

export function readFlutter(source, file) {
  const doc = nativeDoc(source, file, 'flutter', 'flutter');
  const { calls, masked, problem } = scanCalls(source, { closures: false });
  if (problem) { unparsed(doc, problem.at, source.length, `Dart not understood: ${problem.message}; the file is reported, never edited`); return doc; }
  elementsFrom(doc, calls);
  const fact = (kind, at, text, extra) => doc.facts.push({ kind, line: lineOf(doc, at), start: at, text, ...extra });
  const enclosing = (at, re) => calls.some((c) => re.test(c.name) && c.start < at && at < c.end);
  const lit = (a) => (a && /^\d*\.?\d+$/.test(a.text) ? Number(a.text) : null);

  // Font sizes.
  const fontAt = new Map();
  for (const m of masked.matchAll(/\bfontSize\s*:\s*(\d*\.?\d+)(?![\w.])/g)) {
    const theme = enclosing(m.index, /^(TextTheme|ThemeData|Typography|CupertinoTextThemeData)$/);
    fact('font', m.index, m[0], { size: Number(m[1]), unit: 'lp', scales: true, api: 'TextStyle', theme });
    fontAt.set(m.index, Number(m[1]));
  }

  // Text scaling turned off or clamped.
  for (const m of masked.matchAll(/TextScaler\.noScaling|TextScaler\.linear\(\s*([\d.]+)\s*\)|withNoTextScaling\b|textScaleFactor\s*:\s*([\d.]+)/g)) {
    const text = source.slice(m.index, m.index + m[0].length);
    const max = m[1] !== undefined ? Number(m[1]) : m[2] !== undefined ? Number(m[2]) : 1;
    const api = /noScaling|withNoTextScaling/.test(text) ? 'noScaling' : /linear/.test(text) ? 'linear' : 'textScaleFactor';
    fact('text-scale', m.index, text, { api, max });
  }
  for (const c of callsByRegex(masked, source, /(?:\.|\b)(clamp|withClampedTextScaling)\(/g)) {
    const cap = c.args.find((a) => a.label === 'maxScaleFactor');
    if (!cap || !/^\d*\.?\d+$/.test(cap.text)) continue;
    fact('text-scale', c.start, `${c.name}(maxScaleFactor: ${cap.text})`, { api: 'clamp', max: Number(cap.text) });
  }

  // Colours.
  const colours = new Map();
  for (const c of callsByRegex(masked, source, /(?<![\w.])(Color|Color\.fromARGB|Color\.fromRGBO)\(/g)) {
    let hex = null;
    if (c.name === 'Color' && c.args.length === 1) hex = argbHex(c.args[0].text);
    else if (c.name === 'Color.fromARGB' && c.args.length === 4 && c.args.every((a) => /^\d+$/.test(a.text))) { const [a, r, g, b] = c.args.map((x) => Number(x.text)); hex = `#${[r, g, b].map(hex2).join('')}${a === 255 ? '' : hex2(a)}`; }
    else if (c.name === 'Color.fromRGBO' && c.args.length === 4 && c.args.slice(0, 3).every((a) => /^\d+$/.test(a.text))) { const [r, g, b] = c.args.map((x) => Number(x.text)); const o = Number(c.args[3].text); hex = `#${[r, g, b].map(hex2).join('')}${o === 1 ? '' : hex2(o * 255)}`; }
    if (!hex) continue;
    const lineText = source.slice(doc.lineStarts[lineOf(doc, c.start) - 1]).split('\n')[0];
    const theme = /^\s*(?:static\s+)?(?:const|final)\s+(?:Color\s+)?\w+\s*=\s*(?:const\s+)?Color/.test(lineText) || enclosing(c.start, /^(ColorScheme|ColorScheme\.\w+|ThemeData|ThemeData\.\w+|CupertinoThemeData)$/);
    colours.set(c.start, hex);
    fact('color', c.start, c.text, { hex, theme, api: c.name });
  }
  const colourIn = (a) => { if (!a) return null; for (const [s, hex] of colours) if (s >= a.start && s < a.end) return hex; return /^Colors\.white$/.test(a.text) ? '#ffffff' : /^Colors\.black$/.test(a.text) ? '#000000' : null; };

  // Spacing: EdgeInsets.* and Row/Column spacing:.
  calls.forEach((c) => {
    const edge = /^(EdgeInsets|EdgeInsetsDirectional)\.(all|symmetric|only|fromLTRB|fromSTEB)$/.test(c.name);
    const gap = /^(Row|Column|Wrap|Flex)$/.test(c.name);
    if (!edge && !gap) return;
    for (const a of c.args) {
      if (gap && a.label !== 'spacing') continue;
      if (/^\d*\.?\d+$/.test(a.text)) fact('spacing', a.start, a.text, { value: Number(a.text), numStart: 0, numEnd: a.text.length, call: `${c.name}(${a.label ? `${a.label}: ` : ''}${a.text})` });
    }
  });

  // Targets: a fixed-size box around a tappable, or a tappable whose child is a fixed-size box.
  const boxSize = (c) => {
    if (c.name === 'SizedBox.square') { const d = lit(arg(c, 'dimension')); return d === null ? null : { w: d, h: d }; }
    if (!FLUTTER_BOX.test(c.name)) return null;
    const w = lit(arg(c, 'width'));
    const h = lit(arg(c, 'height'));
    if (w === null && h === null) return null;
    if (c.name === 'Container' && arg(c, 'constraints')) return null;
    return { w: w ?? -1, h: h ?? -1 };
  };
  const childCall = (c) => { const a = arg(c, 'child'); return a ? calls.findIndex((x) => x.start === a.start) : -1; };
  calls.forEach((c, i) => {
    if (!FLUTTER_TAP.test(c.name)) return;
    let box = null;
    const p = c.parent;
    if (p !== null && arg(calls[p], 'child')?.start === c.start) box = boxSize(calls[p]);
    const k = childCall(c);
    if (!box && k >= 0 && /^(GestureDetector|InkWell|InkResponse)$/.test(c.name)) box = boxSize(calls[k]);
    if (!box) return;
    const known = [box.w, box.h].filter((v) => v > 0);
    fact('target', c.start, source.slice(c.start, c.end).split('\n')[0].trim(), { tag: c.name, size: Math.min(...known), width: box.w, height: box.h, unit: 'lp', element: i });
  });

  // Labels.
  const semanticAncestor = (i) => ancestors(calls, i).some((p) => calls[p].name === 'Semantics' && arg(calls[p], 'label')) || ancestors(calls, i).some((p) => FLUTTER_TAP.test(calls[p].name) && arg(calls[p], 'tooltip'));
  calls.forEach((c, i) => {
    if (c.name === 'IconButton') {
      const icon = arg(c, 'icon');
      const labelled = Boolean(arg(c, 'tooltip')) || /semanticLabel\s*:/.test(icon?.text ?? '') || semanticAncestor(i);
      if (icon) fact('label', c.start, source.slice(c.start, c.end).split('\n')[0].trim(), { tag: 'IconButton', content: 'icon', labelled, element: i });
      return;
    }
    if (/^(GestureDetector|InkWell|InkResponse)$/.test(c.name)) {
      const inner = descendants(calls, i);
      const graphic = inner.filter((j) => /^(Icon|Image|Image\.\w+|SvgPicture\.\w+)$/.test(calls[j].name));
      if (!graphic.length || inner.some((j) => /^(Text|Text\.rich|RichText)$/.test(calls[j].name))) return;
      const labelled = graphic.some((j) => arg(calls[j], 'semanticLabel') || arg(calls[j], 'semanticsLabel')) || inner.some((j) => calls[j].name === 'Semantics' && arg(calls[j], 'label')) || semanticAncestor(i);
      fact('label', c.start, source.slice(c.start, c.end).split('\n')[0].trim(), { tag: c.name, content: 'icon', labelled, element: i });
      return;
    }
    if (/^Image\.(asset|network|file|memory)$|^Image$/.test(c.name) && !ancestors(calls, i).some((p) => /^(GestureDetector|InkWell|InkResponse|IconButton)$/.test(calls[p].name))) {
      const labelled = Boolean(arg(c, 'semanticLabel')) || /^true$/.test(arg(c, 'excludeFromSemantics')?.text ?? '') || semanticAncestor(i);
      fact('label', c.start, source.slice(c.start, c.end).split('\n')[0].trim(), { tag: c.name, content: 'image', labelled, element: i, standalone: true });
    }
  });

  // Text blocks: colour from the style, background from the nearest coloured ancestor.
  calls.forEach((c, i) => {
    if (c.name !== 'Text') return;
    const style = arg(c, 'style');
    if (!style) return;
    const styleCall = calls.find((x) => x.start >= style.start && x.start < style.end && /^TextStyle$/.test(x.name));
    const fg = styleCall ? colourIn(arg(styleCall, 'color')) : null;
    const fs = [...fontAt].find(([at]) => at >= style.start && at < style.end);
    let bg = null;
    for (const p of ancestors(calls, i)) {
      const a = calls[p];
      if (/^(Container|ColoredBox|Material|Card|Scaffold)$/.test(a.name)) bg = colourIn(arg(a, a.name === 'Scaffold' ? 'backgroundColor' : 'color'));
      if (!bg && a.name === 'Container' && arg(a, 'decoration')) { const d = calls.find((x) => x.name === 'BoxDecoration' && x.start >= arg(a, 'decoration').start && x.start < arg(a, 'decoration').end); if (d) bg = colourIn(arg(d, 'color')); }
      if (bg || /^(Container|ColoredBox|Material|Card|Scaffold)$/.test(a.name) && (arg(a, 'color') || arg(a, 'decoration'))) break;
    }
    blockFor(doc, i, 'Text', [['font-size', fs ? `${fs[1]}pt` : null, c.start], ['color', fg, c.start], ['background-color', bg, c.start]]);
  });
  readSignals(doc);
  return doc;
}

/* ── React Native ─────────────────────────────────────────────────────── */

export const isReactNative = (source) => /\bfrom\s+['"]react-native['"]|require\(\s*['"]react-native['"]\s*\)/.test(source);
const RN_TOUCHABLE = /^(Pressable|TouchableOpacity|TouchableHighlight|TouchableWithoutFeedback|TouchableNativeFeedback)$/;

export function readReactNative(source, file) {
  const doc = nativeDoc(source, file, 'react-native', 'react-native');
  scanJS(doc, source, 0, { jsx: true });
  const fact = (kind, at, text, extra) => doc.facts.push({ kind, line: lineOf(doc, at), start: at, text, ...extra });

  // StyleSheet.create({ name: { … } }) → one block per entry, selector `styles.name`.
  const noTemplates = source.replace(/`[^`]*`/g, (t) => t.replace(/[^\n]/g, ' '));
  const mk = mask(noTemplates);
  const masked = mk.problem ? noTemplates : mk.text;
  for (const m of masked.matchAll(/(\w+)\s*=\s*StyleSheet\.create\(\s*\{/g)) {
    const open = m.index + m[0].length - 1;
    const close = closeOf(masked, open);
    if (close < 0) continue;
    for (const a of splitArgs(masked, source, open + 1, close)) {
      if (!a.label || !a.text.startsWith('{')) continue;
      const before = doc.blocks.length;
      if (styleObjectIn(doc, source, 0, a.start, a.end, null) && doc.blocks.length > before) {
        doc.blocks[before].selector = `${m[1]}.${a.label}`;
        doc.blocks[before].header = `${m[1]}.${a.label}`;
      }
    }
  }
  // Report-only: nothing is edited, and sizes are dp/pt, not CSS px.
  for (const b of doc.blocks) for (const d of b.decls) {
    d.editable = false;
    if (d.prop === 'font-size' && /^\d*\.?\d+px$/.test(d.value)) d.value = d.value.replace(/px$/, 'pt');
  }
  for (const l of doc.classLists) l.editable = false;
  for (const s of doc.sheets) s.editable = false;

  const raw = (a) => (a && a.start >= 0 ? source.slice(a.start, a.end).trim() : null);
  const attr = (el, ...names) => el.attrs.find((a) => names.includes(a.name)) || null;
  const named = new Map(doc.blocks.filter((b) => /^\w+\.\w+$/.test(b.selector)).map((b) => [b.selector, b]));
  const styleBlocks = (el, idx) => {
    const own = doc.blocks.filter((b) => b.element === idx);
    const ref = raw(attr(el, 'style')) || '';
    const refs = [...ref.matchAll(/\b(\w+\.\w+)\b/g)].map((x) => named.get(x[1])).filter(Boolean);
    return [...refs, ...own];
  };
  const lastNum = (blocks, prop) => { let v = null; for (const b of blocks) for (const d of b.decls) if (d.prop === prop) { const n = /^(\d*\.?\d+)(px)?$/.exec(d.value); v = n ? Number(n[1]) : null; } return v; };
  const desc = (idx) => doc.elements.map((e, j) => j).filter((j) => { for (let p = doc.elements[j].parent; p !== null && p !== undefined; p = doc.elements[p].parent) if (p === idx) return true; return false; });

  doc.elements.forEach((el, idx) => {
    // Text scaling switched off or capped.
    if (el.tag === 'Text' || el.tag === 'TextInput') {
      const scale = attr(el, 'allowFontScaling');
      if (scale && raw(scale) === 'false') fact('text-scale', el.start, `<${el.tag} allowFontScaling={false}>`, { api: 'allowFontScaling', max: 1 });
      const cap = attr(el, 'maxFontSizeMultiplier');
      const n = cap ? Number(raw(cap)) : NaN;
      if (Number.isFinite(n) && n >= 1) fact('text-scale', el.start, `<${el.tag} maxFontSizeMultiplier={${raw(cap)}}>`, { api: 'maxFontSizeMultiplier', max: n });
    }
    if (!RN_TOUCHABLE.test(el.tag)) return;
    const inner = desc(idx);
    const hasText = inner.some((j) => /^(Text|TextInput)$/.test(doc.elements[j].tag));
    const labelled = Boolean(attr(el, 'accessibilityLabel', 'aria-label', 'accessibilityLabelledBy', 'aria-labelledby')) || hasText;
    const graphic = inner.some((j) => /Image|Icon|Svg/.test(doc.elements[j].tag));
    const head = source.slice(el.start, source.indexOf('\n', el.start) < 0 ? undefined : source.indexOf('\n', el.start)).trim();
    if (!labelled) fact('label', el.start, head, { tag: el.tag, content: graphic ? 'image' : 'unknown', labelled: false, element: idx });
    if (!attr(el, 'accessibilityRole', 'role') && !attr(el, '{…}')) fact('role', el.start, head, { tag: el.tag, element: idx });
    // Size, plus hitSlop.
    const blocks = styleBlocks(el, idx);
    const w = lastNum(blocks, 'width');
    const h = lastNum(blocks, 'height');
    if (w === null && h === null) return;
    const slopText = raw(attr(el, 'hitSlop'));
    let slop = { top: 0, bottom: 0, left: 0, right: 0 };
    if (slopText && /^\d+$/.test(slopText)) slop = { top: +slopText, bottom: +slopText, left: +slopText, right: +slopText };
    else if (slopText) for (const k of Object.keys(slop)) { const m = new RegExp(`\\b${k}\\s*:\\s*(\\d+)`).exec(slopText); if (m) slop[k] = Number(m[1]); }
    const ew = w === null ? null : w + slop.left + slop.right;
    const eh = h === null ? null : h + slop.top + slop.bottom;
    const known = [ew, eh].filter((v) => v !== null);
    fact('target', el.start, head, { tag: el.tag, size: Math.min(...known), width: ew ?? -1, height: eh ?? -1, visible: Math.min(...[w, h].filter((v) => v !== null)), unit: 'dp', slop: Boolean(slopText), element: idx });
  });

  for (const m of source.matchAll(/\b(Text|TextInput)\.defaultProps\s*(?:\.\s*allowFontScaling\s*=\s*false|=\s*\{[^}]*allowFontScaling\s*:\s*false)/g)) fact('text-scale', m.index, m[0], { api: 'allowFontScaling', max: 1 });
  for (const m of source.matchAll(/\bAnimated\.(timing|spring|decay|loop)\(|\bLayoutAnimation\.(configureNext|easeInEaseOut|spring|linear)\(/g)) fact('motion', m.index, m[0], { api: m[0].replace(/\($/, '') });
  readSignals(doc);
  return doc;
}

/** Readers to register (see readers.mjs). React Native shares the .jsx/.tsx extensions and is chosen by its import. */
export const NATIVE_READERS = [
  { id: 'swiftui', extensions: ['.swift'], read: readSwiftUI },
  { id: 'compose', extensions: ['.kt', '.kts'], read: readCompose },
  { id: 'flutter', extensions: ['.dart'], read: readFlutter },
];
