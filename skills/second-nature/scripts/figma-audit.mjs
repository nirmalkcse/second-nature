#!/usr/bin/env node
/**
 * second-nature · figma-audit.mjs
 *
 * Audit a Figma file offline, from JSON you exported yourself. Nothing here calls the Figma API or
 * asks for a token.
 *
 *   node figma-audit.mjs file.json                      a GET /v1/files/:key (or /nodes) response
 *   node figma-audit.mjs file.json --variables vars.json  also say which variable each loose colour should use
 *   node figma-audit.mjs light.tokens.json dark.tokens.json   audit variables alone (DTCG export, one file per mode)
 *   node figma-audit.mjs variables.json                 audit a GET /v1/files/:key/variables/local response
 *   Options: --json  --strict (exit 1 on "breaks trust" or "feels cheap")  --all  --page <name>
 *            --mobile <regex>  --max-font-sizes 10  --max-colours 24  --max-radii 7
 *
 * Getting the JSON (you run these; the token never leaves your machine):
 *   File: curl -H "X-Figma-Token: $FIGMA_TOKEN" "https://api.figma.com/v1/files/<key>" > file.json
 *         (a personal access token from Figma's settings; the key is the part of the file URL after /design/)
 *   Variables: Figma's variables panel exports a collection's modes as DTCG JSON files (no API needed);
 *         the REST variables endpoint is limited to full members of Enterprise organisations.
 *
 * Rules, in audit.mjs's severity words:
 *   breaks trust  figma-contrast        text under 4.5:1 (3:1 when large) against the nearest solid fill behind it
 *                 figma-target-tiny     a tappable layer under 24 × 24 px in a mobile frame (WCAG 2.2, SC 2.5.8)
 *   feels cheap   figma-small-text      text under 12 px
 *                 figma-target-small    a tappable layer under 44 × 44 px in a mobile frame (Apple HIG, WCAG 2.5.5 AAA)
 *   polish        figma-type-sprawl, figma-colour-sprawl, figma-radius-sprawl   too many distinct values (clustered, with proposed tokens)
 *                 figma-off-grid        auto-layout gap or padding off the 4-point scale (2 px allowed as a half step)
 *                 figma-unbound-fill    a hard-coded fill or stroke in a file that has variables
 *                 figma-layer-names     a container left with Figma's default name ("Frame 12", "Group 3")
 *                 figma-variable-names  a variable left with a default name, or a malformed path
 *
 * The rule engine between the "shared" markers below is copied into the Figma plugin by
 * integrations/figma-plugin/build.mjs, so the CLI and the plugin judge by one source. That region must stay
 * free of imports and Node APIs; it uses contrast() and parse() from assets/color.js, which the build inlines.
 */
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { basename } from 'node:path';
import { contrast, parse } from '../assets/color.js';
import { flattenTokens, resolveValue } from './tokens.mjs';

// ── shared:start ─────────────────────────────────────────────────────────

/** Version of the --json report shape. Bump only on a breaking change. */
export const SCHEMA_VERSION = 1;

export const SEVERITY = {
  trust: { label: 'Breaks trust', order: 0 },
  cheap: { label: 'Feels cheap', order: 1 },
  polish: { label: 'Polish', order: 2 },
  generic: { label: 'Looks generic', order: 3 },
};

export const FIGMA_RULES = {
  'figma-contrast': {
    severity: 'trust',
    title: 'Text contrast below the WCAG minimum',
    why: 'People with low vision, or anyone in sunlight, cannot read it. WCAG 2 asks 4.5:1 for body text and 3:1 for large text (SC 1.4.3).',
    fix: 'Darken the text or lighten what is behind it, using the text and text-secondary tokens, never a lighter grey.',
  },
  'figma-target-tiny': {
    severity: 'trust',
    title: 'Tappable layer under 24 × 24 px on a mobile frame',
    why: 'Below the WCAG 2.2 minimum target size (SC 2.5.8): people with tremor or large fingers miss it.',
    fix: 'Make the layer (or an invisible hit frame around the icon) at least 44 × 44 px; the visual can stay small.',
  },
  'figma-target-small': {
    severity: 'cheap',
    title: 'Tappable layer under 44 × 44 px on a mobile frame',
    why: 'Apple and WCAG 2.5.5 (AAA) set 44 px; smaller targets cause mis-taps and feel fiddly.',
    fix: 'Give the control a 44 × 44 px frame with the icon centred, or add padding to the auto-layout.',
  },
  'figma-small-text': {
    severity: 'cheap',
    title: 'Text smaller than 12 px',
    why: 'Below about 12 px, text stops being reliably readable on phones and at arm’s length.',
    fix: 'Use 12 px or more; for captions use the caption step (12 px) and carry emphasis with weight, not size.',
  },
  'figma-type-sprawl': {
    severity: 'polish',
    title: 'Too many distinct font sizes',
    why: 'Sizes a few percent apart read as mistakes, not hierarchy, and each becomes a one-off in code.',
    fix: 'Collapse to the proposed steps and save them as text styles or number variables.',
  },
  'figma-colour-sprawl': {
    severity: 'polish',
    title: 'Too many colours, or near-duplicates',
    why: 'Colours that are almost the same look accidental, and each one becomes a value nobody can theme.',
    fix: 'Merge each cluster into its proposed colour and make it a variable; derive scales from one accent (scripts/tokens.mjs).',
  },
  'figma-radius-sprawl': {
    severity: 'polish',
    title: 'Too many corner radii',
    why: 'Mixed radii make related things look unrelated; nested corners need a rule (inner = outer − gap).',
    fix: 'Collapse to the proposed radius steps and bind them as number variables.',
  },
  'figma-off-grid': {
    severity: 'polish',
    title: 'Auto-layout spacing off the 4-point scale',
    why: 'Odd gaps (5, 7, 10, 14 px) drift from every other screen and from the code’s spacing scale.',
    fix: 'Use multiples of 4 (2 px only as a half step) and bind gap and padding to space variables.',
  },
  'figma-unbound-fill': {
    severity: 'polish',
    title: 'Hard-coded colour in a file that has variables',
    why: 'A loose hex does not follow light and dark modes or a rebrand, and Dev Mode shows a value instead of a token.',
    fix: 'Bind the fill to the suggested variable (or the Second Nature plugin’s "Bind fills to nearest token").',
  },
  'figma-layer-names': {
    severity: 'polish',
    title: 'Container left with a default layer name',
    why: 'Names become component and class names in handoff; "Frame 48" tells the developer and the agent nothing.',
    fix: 'Name containers by role: "Card / Pricing", "Header", "Row / Settings".',
  },
  'figma-variable-names': {
    severity: 'polish',
    title: 'Variable with a default or malformed name',
    why: 'Variable paths become token paths and code names; "Color 3" or a stray space breaks the mapping.',
    fix: 'Name by tier and job: "neutral/7", "semantic/text-secondary"; slashes for groups, no spaces at the ends.',
  },
};

export const FIGMA_DEFAULTS = Object.freeze({
  maxFontSizes: 10, // estimate: a type scale rarely needs more than eight fixed steps plus two display sizes
  maxColours: 24, // estimate
  maxRadii: 7, // estimate: six steps plus a capsule, as in tokens.css
  nearColour: 0.01, // OKLab distance: half the 0.02 just-noticeable difference CSS Color 4 uses for gamut mapping
  bindReach: 0.06, // estimate: farther than this, binding would visibly change the colour, so no suggestion
  mobile: '\\b(mobile|phone|iphone|android|ios|pixel)\\b',
  tappable: '\\b(button|btn|link|tab|toggle|switch|checkbox|radio|chip|close|back|menu|cta|icon ?button|stepper|segment)\\b',
  minTarget: 44,
  wcagTarget: 24,
});

const DEFAULT_NAME = /^(Frame|Group|Section|Component|Rectangle|Ellipse|Vector|Line|Polygon|Star|Union|Subtract|Intersect|Exclude|Slice|Image|Auto layout)( \d+)?$|\bcopy( \d+)?$/i;
const CONTAINERS = new Set(['FRAME', 'GROUP', 'SECTION', 'COMPONENT', 'COMPONENT_SET']);

/** { r, g, b } in 0..1 to '#rrggbb'. */
export function rgbToHex({ r, g, b }) {
  const ch = (v) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0');
  return `#${ch(r)}${ch(g)}${ch(b)}`;
}

/** Paint a colour with an alpha over an opaque one, in gamma-encoded sRGB (as Figma's normal blend shows it). */
export function over(topHex, alpha, bottomHex) {
  const c = (hex, i) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255;
  const mix = [0, 1, 2].map((i) => c(topHex, i) * alpha + c(bottomHex, i) * (1 - alpha));
  return rgbToHex({ r: mix[0], g: mix[1], b: mix[2] });
}

/** Distance in OKLab (Euclidean). About 0.02 is a just-noticeable difference. */
export function colourDistance(a, b) {
  const lab = (hex) => {
    const { l, c, h } = parse(hex);
    const rad = (h * Math.PI) / 180;
    return [l, c * Math.cos(rad), c * Math.sin(rad)];
  };
  const [x, y] = [lab(a), lab(b)];
  return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]);
}

/** Greedy clustering, most-used value first: each value joins the first cluster whose seed is `near` it. */
export function cluster(counts, near) {
  const entries = [...counts.entries()].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
  const clusters = [];
  for (const [value, count] of entries) {
    const home = clusters.find((c) => near(c.value, value));
    if (home) {
      home.members.push(value);
      home.count += count;
    } else clusters.push({ value, members: [value], count });
  }
  return clusters;
}

/** WCAG 2 large text: 24 px and up, or 18.66 px (14 pt) and up at bold. */
export const isLargeText = (size, weight) => size >= 24 || (size >= 18.66 && weight >= 700);

const tally = (map, key) => map.set(key, (map.get(key) || 0) + 1);
const contains = (box, x, y) => box && x >= box.x && x <= box.x + box.width && y >= box.y && y <= box.y + box.height;
const topSolid = (paints) => {
  for (let i = paints.length - 1; i >= 0; i--) if (paints[i].visible !== false && paints[i].type === 'SOLID') return paints[i];
  return null;
};

/**
 * Audit normalised trees. A normalised node is
 *   { id, name, type, visible, opacity, box: {x,y,width,height}|null,
 *     fills: [{ type, hex, alpha, visible, bound }], strokes: [same],
 *     text: { size, weight, chars } | null,
 *     layout: { mode, gap, spaceBetween, padding: { top, right, bottom, left } } | null,
 *     radius: number[] | null, interactive: boolean, bound: boolean (any variable bound on the node), children: [],
 *     context?: true (an ancestor given only for its background and name: not audited) }
 * Fills are bottom to top (the last paint is drawn last). roots: [{ page, background, node }].
 * options.variables: normalised variables (see normaliseVariables), used to suggest a binding.
 */
export function auditTree(roots, options = {}) {
  const o = { ...FIGMA_DEFAULTS, ...options };
  const mobileRe = new RegExp(o.mobile, 'i');
  const tapRe = new RegExp(o.tappable, 'i');
  const findings = [];
  const sizes = new Map();
  const colours = new Map();
  const radii = new Map();
  const scanned = { pages: roots.length, nodes: 0, text: 0, frames: 0 };
  const report = (rule, node, path, detail, extra = {}) => {
    findings.push({ rule, severity: FIGMA_RULES[rule].severity, nodeId: node.id, name: node.name, path: path.join(' / '), detail, ...extra });
  };

  let hasBindings = (o.variables || []).length > 0;
  const seek = (n) => {
    if (hasBindings) return;
    if (n.bound || n.fills.some((p) => p.bound) || n.strokes.some((p) => p.bound)) hasBindings = true;
    else n.children.forEach(seek);
  };
  roots.forEach((r) => seek(r.node));
  const colourVars = (o.variables || []).filter((v) => v.type === 'color' && !v.alias)
    .map((v) => ({ name: v.name, hex: v.values[Object.keys(v.values)[0]] })).filter((v) => typeof v.hex === 'string');

  const TEXTISH = /(^|[/.-])(text|fg|foreground|label|on-[a-z]+)([/.-]|$)/i;
  /**
   * Nearest colour variable within o.bindReach, preferring text variables for text and the rest for
   * everything else, then any variable. Null when nothing is close: that colour needs a new variable.
   */
  const nearestVariable = (hex, isText) => {
    const best = (list) => {
      let b = null;
      for (const v of list) {
        const d = colourDistance(hex, v.hex);
        if (!b || d < b.distance) b = { name: v.name, hex: v.hex, distance: Number(d.toFixed(4)) };
      }
      return b && b.distance <= o.bindReach ? b : null;
    };
    return best(colourVars.filter((v) => TEXTISH.test(v.name) === isText)) || best(colourVars);
  };

  for (const root of roots) {
    const painted = [];
    const walk = (node, path, ctx) => {
      if (node.visible === false || node.opacity === 0) return;
      const here = [...path, node.name];
      const opacity = ctx.opacity * (node.opacity ?? 1);
      const inInstance = ctx.inInstance;
      const mobile = ctx.mobile || (CONTAINERS.has(node.type) && mobileRe.test(node.name));
      if (node.context) {
        // An ancestor supplied only for context (the plugin auditing a selection): it paints a
        // background and can name a mobile frame, but it is not audited itself.
        const own = topSolid(node.fills);
        if (own && node.box) painted.push({ box: node.box, hex: own.hex, alpha: own.alpha * opacity });
        const nextCtx = { ...ctx, opacity, mobile, inInstance: inInstance || node.type === 'INSTANCE' };
        for (const child of node.children) walk(child, here, nextCtx);
        return;
      }
      scanned.nodes++;
      if (node.type === 'FRAME' || node.type === 'COMPONENT') scanned.frames++;

      for (const paint of [...node.fills, ...node.strokes]) if (paint.visible !== false && paint.type === 'SOLID') tally(colours, paint.hex);
      if (node.radius) {
        const side = node.box ? Math.min(node.box.width, node.box.height) / 2 : Infinity;
        for (const r of new Set(node.radius)) if (r > 0) tally(radii, r >= side ? 'full' : Math.round(r * 2) / 2);
      }

      if (node.text) {
        scanned.text++;
        const size = node.text.size;
        if (size) tally(sizes, Math.round(size * 2) / 2);
        if (size && size < 12) report('figma-small-text', node, here, `${size} px`);
        const fg = topSolid(node.fills);
        if (fg && node.box) {
          const cx = node.box.x + node.box.width / 2;
          const cy = node.box.y + node.box.height / 2;
          const layers = [];
          for (let i = painted.length - 1; i >= 0; i--) {
            const p = painted[i];
            if (!contains(p.box, cx, cy)) continue;
            layers.unshift(p);
            if (p.alpha >= 0.999) break;
          }
          let bg = layers.length && layers[0].alpha >= 0.999 ? layers[0].hex : root.background || '#ffffff';
          for (const l of layers) bg = l.alpha >= 0.999 ? l.hex : over(l.hex, l.alpha, bg);
          const text = over(fg.hex, fg.alpha * opacity, bg);
          const ratio = contrast(text, bg);
          const need = isLargeText(size || 0, node.text.weight || 400) ? 3 : 4.5;
          if (ratio < need) {
            report('figma-contrast', node, here, `${ratio.toFixed(2)}:1, needs ${need}:1 (${text}${text !== fg.hex ? ` from ${fg.hex} at reduced opacity` : ''} on ${bg})`, { ratio: Number(ratio.toFixed(2)), need, foreground: text, background: bg });
          }
        }
      }

      if (mobile && !ctx.inTarget && node.box && (node.interactive || (node.type !== 'TEXT' && tapRe.test(node.name)))) {
        const { width, height } = node.box;
        if (width < o.minTarget || height < o.minTarget) {
          const tiny = width < o.wcagTarget || height < o.wcagTarget;
          report(tiny ? 'figma-target-tiny' : 'figma-target-small', node, here, `${Math.round(width)} × ${Math.round(height)} px`);
        }
        ctx = { ...ctx, inTarget: true };
      }

      if (node.layout && node.layout.mode && node.layout.mode !== 'NONE') {
        const off = [];
        const check = (label, v) => { if (typeof v === 'number' && v % 4 !== 0 && v !== 2) off.push(`${label} ${v}`); };
        if (!node.layout.spaceBetween) check('gap', node.layout.gap);
        const pad = node.layout.padding || {};
        for (const side of ['top', 'right', 'bottom', 'left']) check(side, pad[side]);
        if (off.length) report('figma-off-grid', node, here, `${off.join(', ')} px (nearest: multiples of 4)`);
      }

      if (hasBindings && !inInstance) {
        const loose = [...node.fills.map((p) => ['fill', p]), ...node.strokes.map((p) => ['stroke', p])]
          .filter(([, p]) => p.visible !== false && p.type === 'SOLID' && !p.bound);
        for (const [kind, p] of loose) {
          const near = colourVars.length ? nearestVariable(p.hex, node.type === 'TEXT') : null;
          report('figma-unbound-fill', node, here, `${kind} ${p.hex}${near ? ` → ${near.name} (${near.hex}${near.distance < 0.002 ? ', same colour' : ''})` : colourVars.length ? ' (no variable close to it: add one or change the colour)' : ''}`, near ? { suggestion: near } : {});
        }
      }

      if (!inInstance && CONTAINERS.has(node.type) && DEFAULT_NAME.test(node.name.trim())) report('figma-layer-names', node, here, `"${node.name}"`);

      const fill = topSolid(node.fills);
      if (fill && node.box && node.type !== 'TEXT') painted.push({ box: node.box, hex: fill.hex, alpha: fill.alpha * opacity });
      const next = { ...ctx, opacity, mobile, inInstance: inInstance || node.type === 'INSTANCE' };
      for (const child of node.children) walk(child, here, next);
    };
    walk(root.node, [], { opacity: 1, mobile: false, inTarget: false, inInstance: false });
  }

  const proposals = sprawl({ sizes, colours, radii }, o, (rule, detail, extra) => findings.push({ rule, severity: FIGMA_RULES[rule].severity, nodeId: null, name: '(file)', path: '(file)', detail, ...extra }));
  return finish(findings, scanned, proposals);
}

/** Cluster the distinct values; report when there are too many or near-duplicates; propose tokens. */
function sprawl({ sizes, colours, radii }, o, add) {
  const fontSizes = cluster(sizes, (a, b) => Math.max(a, b) / Math.min(a, b) < 1.08).sort((a, b) => a.value - b.value)
    .map((c, i) => ({ token: `font-size/${i + 1}`, ...c }));
  if (sizes.size > o.maxFontSizes) {
    add('figma-type-sprawl', `${sizes.size} sizes (${[...sizes.keys()].sort((a, b) => a - b).join(', ')}); proposed ${fontSizes.length}: ${fontSizes.map((c) => c.value).join(', ')}`, { values: sizes.size });
  }
  const colourClusters = cluster(colours, (a, b) => colourDistance(a, b) < o.nearColour).map((c, i) => ({ token: `color/${i + 1}`, ...c }));
  const near = colourClusters.filter((c) => c.members.length > 1);
  if (colours.size > o.maxColours || near.length) {
    add('figma-colour-sprawl', `${colours.size} colours${near.length ? `; near-duplicates: ${near.slice(0, 6).map((c) => c.members.join(' ≈ ')).join('; ')}` : ''}`, { values: colours.size });
  }
  const numeric = new Map([...radii].filter(([k]) => k !== 'full'));
  const radiusClusters = cluster(numeric, (a, b) => Math.abs(a - b) <= Math.max(1, 0.12 * Math.max(a, b))).sort((a, b) => a.value - b.value)
    .map((c, i) => ({ token: `radius/${i + 1}`, ...c }));
  if (radii.has('full')) radiusClusters.push({ token: 'radius/full', value: 'full', members: ['full'], count: radii.get('full') });
  if (radii.size > o.maxRadii) {
    add('figma-radius-sprawl', `${radii.size} radii (${[...numeric.keys()].sort((a, b) => a - b).join(', ')}${radii.has('full') ? ', full' : ''}); proposed ${radiusClusters.length}`, { values: radii.size });
  }
  return { fontSizes, colours: colourClusters, radii: radiusClusters };
}

function finish(findings, scanned, proposals) {
  const counts = { trust: 0, cheap: 0, polish: 0, generic: 0 };
  for (const f of findings) counts[f.severity]++;
  findings.sort((a, b) => SEVERITY[a.severity].order - SEVERITY[b.severity].order);
  return { schemaVersion: SCHEMA_VERSION, scanned, counts, proposals, findings };
}

/**
 * Audit variables on their own. A normalised variable is
 *   { id, name, collection, type: 'color'|'number'|'string'|'boolean', alias: boolean, values: { [mode]: hex|number|string } }
 * (alias: every mode's value points at another variable, so it carries no value of its own).
 */
export function auditVariables(variables, options = {}) {
  const o = { ...FIGMA_DEFAULTS, ...options };
  const findings = [];
  const add = (rule, v, detail, extra = {}) => findings.push({ rule, severity: FIGMA_RULES[rule].severity, nodeId: v ? v.id : null, name: v ? v.name : '(variables)', path: v ? `${v.collection} / ${v.name}` : '(variables)', detail, ...extra });
  const sizes = new Map();
  const colours = new Map();
  const radii = new Map();
  for (const v of variables) {
    const leaf = v.name.split('/').pop();
    if (/^(color|colour|number|string|boolean|variable)( \d+)?$/i.test(leaf.trim()) || v.name !== v.name.trim() || /\/\/|^\/|\/$/.test(v.name)) add('figma-variable-names', v, `"${v.name}"`);
    for (const [mode, value] of Object.entries(v.values)) {
      if (v.type === 'number' && typeof value === 'number') {
        if (/radius|corner/i.test(v.name) && !v.alias) tally(radii, value >= 999 ? 'full' : value);
        if (/font-?size|text-?size|type\b/i.test(v.name) && !v.alias) tally(sizes, value);
      }
      if (v.type === 'color' && typeof value === 'string' && !v.alias) {
        // Grouped by mode and parent path: "gray/100" and "gray/150" being one colour is a smell;
        // "neutral/1" and "accent/1" meeting near white in a generated palette is not.
        const key = `${mode} · ${v.collection}/${v.name.split('/').slice(0, -1).join('/')}`;
        if (!colours.has(key)) colours.set(key, new Map());
        tally(colours.get(key), value);
      }
    }
  }
  for (const v of variables.filter((x) => x.type === 'number' && /space|spacing|gap|padding|inset|margin/i.test(x.name))) {
    const off = Object.entries(v.values).filter(([, x]) => typeof x === 'number' && x % 4 !== 0 && x !== 2);
    if (off.length) add('figma-off-grid', v, off.map(([mode, x]) => `${mode} ${x} px`).join(', '));
  }
  // Two names for one colour (aliases excluded: they are meant to repeat a value).
  const dupes = [];
  for (const [group, map] of colours) {
    for (const c of cluster(map, (a, b) => colourDistance(a, b) < o.nearColour)) if (c.members.length > 1 || c.count > 1) dupes.push(`${group}: ${c.members.join(' ≈ ')}${c.count > c.members.length ? ` (${c.count} variables)` : ''}`);
  }
  if (dupes.length) add('figma-colour-sprawl', null, `near-duplicate colour variables: ${dupes.slice(0, 6).join('; ')}`);
  if (sizes.size > o.maxFontSizes) add('figma-type-sprawl', null, `${sizes.size} font-size variables`);
  if (radii.size > o.maxRadii) add('figma-radius-sprawl', null, `${radii.size} radius values`);
  // Text tokens against background tokens of the same collection and mode.
  const fgRe = /(^|[/.-])(text|fg|foreground|label)([/.-]|$)/i;
  const bgRe = /(^|[/.-])(bg|background|surface|page|canvas)([/.-]|$)/i;
  const colourVarsAll = variables.filter((v) => v.type === 'color');
  for (const fg of colourVarsAll.filter((v) => fgRe.test(v.name) && !/on-|disabled|placeholder|inverse/i.test(v.name))) {
    for (const bg of colourVarsAll.filter((v) => v.collection === fg.collection && bgRe.test(v.name) && !fgRe.test(v.name) && !/inverse|accent|brand|primary|overlay|scrim/i.test(v.name))) {
      for (const mode of Object.keys(fg.values)) {
        const a = fg.values[mode];
        const b = bg.values[mode];
        if (typeof a !== 'string' || typeof b !== 'string') continue;
        const ratio = contrast(a, b);
        if (ratio < 4.5) add('figma-contrast', fg, `${mode}: ${fg.name} on ${bg.name} is ${ratio.toFixed(2)}:1, needs 4.5:1`, { ratio: Number(ratio.toFixed(2)), need: 4.5 });
      }
    }
  }
  return finish(findings, { variables: variables.length }, {});
}

// ── shared:end ───────────────────────────────────────────────────────────

/* ── Readers (Node only) ───────────────────────────────────────────────── */

const paintsFromREST = (paints) => (Array.isArray(paints) ? paints : []).map((p) => ({
  type: p.type,
  visible: p.visible !== false,
  hex: p.color ? rgbToHex(p.color) : null,
  alpha: (p.color && typeof p.color.a === 'number' ? p.color.a : 1) * (typeof p.opacity === 'number' ? p.opacity : 1),
  bound: Boolean(p.boundVariables && p.boundVariables.color),
}));

/** A node from GET /v1/files/:key into the normalised shape auditTree reads. */
export function normaliseREST(node) {
  const bv = node.boundVariables || {};
  const fills = paintsFromREST(node.fills);
  // Node-level bindings, where an export carries them, mark paints bound by index.
  if (Array.isArray(bv.fills)) bv.fills.forEach((alias, i) => { if (alias && fills[i]) fills[i].bound = true; });
  const layout = node.layoutMode && node.layoutMode !== 'NONE' ? {
    mode: node.layoutMode,
    gap: node.itemSpacing ?? 0,
    spaceBetween: node.primaryAxisAlignItems === 'SPACE_BETWEEN',
    padding: { top: node.paddingTop ?? 0, right: node.paddingRight ?? 0, bottom: node.paddingBottom ?? 0, left: node.paddingLeft ?? 0 },
  } : null;
  const radius = Array.isArray(node.rectangleCornerRadii) ? node.rectangleCornerRadii : typeof node.cornerRadius === 'number' ? [node.cornerRadius] : null;
  const interactions = [...(node.interactions || []), ...(node.reactions || [])];
  return {
    id: node.id,
    name: String(node.name ?? ''),
    type: node.type,
    visible: node.visible !== false,
    opacity: typeof node.opacity === 'number' ? node.opacity : 1,
    box: node.absoluteBoundingBox || null,
    fills,
    strokes: paintsFromREST(node.strokes),
    text: node.type === 'TEXT' ? { size: node.style?.fontSize ?? null, weight: node.style?.fontWeight ?? 400, chars: node.characters ?? '' } : null,
    layout,
    radius,
    interactive: interactions.length > 0 || Boolean(node.transitionNodeID),
    bound: Object.keys(bv).length > 0,
    children: (node.children || []).map(normaliseREST),
  };
}

/** Pages (or requested nodes) of a REST file response, with each page's background colour. */
export function restRoots(json, { page } = {}) {
  if (json.document) {
    return (json.document.children || [])
      .filter((c) => !page || c.name === page)
      .map((c) => ({ page: c.name, background: c.backgroundColor ? rgbToHex(c.backgroundColor) : '#ffffff', node: normaliseREST(c) }));
  }
  if (json.nodes) {
    return Object.values(json.nodes).filter(Boolean).map((n) => ({ page: n.document.name, background: '#ffffff', node: normaliseREST(n.document) }));
  }
  throw new Error('Not a Figma file response: expected "document" (GET /v1/files/:key) or "nodes" (GET /v1/files/:key/nodes).');
}

/** Variables from a REST variables response, or from DTCG files (one per mode), resolved to plain values. */
export function normaliseVariables(inputs) {
  const out = [];
  for (const { json, file } of inputs) {
    if (json.meta && json.meta.variables) {
      const vars = json.meta.variables;
      const cols = json.meta.variableCollections || {};
      const modeName = (col, id) => (cols[col]?.modes || []).find((m) => m.modeId === id)?.name || id;
      const resolve = (value, modeId, seen = new Set()) => {
        if (value && value.type === 'VARIABLE_ALIAS') {
          const target = vars[value.id];
          if (!target || seen.has(value.id)) return null;
          seen.add(value.id);
          const byMode = target.valuesByMode || {};
          const next = byMode[modeId] ?? byMode[cols[target.variableCollectionId]?.defaultModeId] ?? Object.values(byMode)[0];
          return resolve(next, modeId, seen);
        }
        if (value && typeof value === 'object' && 'r' in value) return rgbToHex(value);
        return value;
      };
      for (const v of Object.values(vars)) {
        if (v.remote) continue;
        const entries = Object.entries(v.valuesByMode || {});
        out.push({
          id: v.id,
          name: v.name,
          collection: cols[v.variableCollectionId]?.name || v.variableCollectionId,
          type: { COLOR: 'color', FLOAT: 'number', STRING: 'string', BOOLEAN: 'boolean' }[v.resolvedType] || 'string',
          alias: entries.length > 0 && entries.every(([, x]) => x && x.type === 'VARIABLE_ALIAS'),
          values: Object.fromEntries(entries.map(([id, x]) => [modeName(v.variableCollectionId, id), resolve(x, id)])),
        });
      }
      continue;
    }
    // DTCG: one file per mode; the mode is named after the file.
    const mode = basename(file || 'tokens').replace(/(\.tokens)?\.json$/i, '');
    for (const { path, token, type } of flattenTokens(json)) {
      let value;
      try { value = resolveValue(json, token.$value); } catch { value = null; }
      const name = path.join('/');
      let entry = out.find((x) => x.name === name && x.collection === 'tokens');
      if (!entry) {
        entry = { id: name, name, collection: 'tokens', type: type === 'color' ? 'color' : type === 'dimension' || type === 'number' ? 'number' : 'string', alias: typeof token.$value === 'string' && token.$value.startsWith('{'), values: {} };
        out.push(entry);
      }
      if (type === 'color') value = typeof value === 'string' ? value : value?.hex ?? null;
      else if (type === 'dimension') value = typeof value === 'object' && value ? (value.unit === 'rem' ? value.value * 16 : value.value) : parseFloat(value);
      entry.values[mode] = value;
    }
  }
  return out;
}

/** What kind of JSON this is: 'file', 'variables' (REST) or 'dtcg'. */
export function detect(json) {
  if (json && (json.document || json.nodes)) return 'file';
  if (json && json.meta && json.meta.variables) return 'variables';
  if (json && typeof json === 'object' && [...flattenTokens(json)].length) return 'dtcg';
  return 'unknown';
}

/* ── CLI ───────────────────────────────────────────────────────────────── */

const USAGE = `Usage: node figma-audit.mjs <file.json> [more.json] [--variables vars.json] [--json] [--strict] [--all]
       [--page <name>] [--mobile <regex>] [--max-font-sizes N] [--max-colours N] [--max-radii N]
Export the JSON yourself (see the header of this script); nothing here calls the Figma API.`;

/** Run on argv; returns { text, exitCode }. */
export function run(argv) {
  const valued = new Set(['--variables', '--page', '--mobile', '--max-font-sizes', '--max-colours', '--max-radii']);
  const opt = (name) => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : undefined; };
  const files = argv.filter((a, i) => !a.startsWith('--') && !valued.has(argv[i - 1]));
  if (argv.includes('--help') || files.length === 0) return { text: USAGE, exitCode: files.length ? 0 : 2 };
  const read = (file) => {
    try { return { file, json: JSON.parse(readFileSync(file, 'utf8')) }; } catch (e) { throw new Error(`Cannot read ${file} as JSON: ${e.message}`); }
  };
  const inputs = files.map(read);
  const options = {};
  if (opt('--mobile')) options.mobile = opt('--mobile');
  for (const [flag, key] of [['--max-font-sizes', 'maxFontSizes'], ['--max-colours', 'maxColours'], ['--max-radii', 'maxRadii']]) if (opt(flag)) options[key] = Number(opt(flag));
  const kinds = inputs.map((i) => detect(i.json));
  if (kinds.includes('unknown')) throw new Error(`${files[kinds.indexOf('unknown')]} is neither a Figma file response, a variables response nor DTCG tokens.`);
  let result;
  if (kinds.includes('file')) {
    if (opt('--variables')) options.variables = normaliseVariables([read(opt('--variables'))]);
    const roots = inputs.filter((_, i) => kinds[i] === 'file').flatMap((i) => restRoots(i.json, { page: opt('--page') }));
    result = auditTree(roots, options);
  } else {
    result = auditVariables(normaliseVariables(inputs), options);
  }
  const report = {
    ...result,
    input: inputs.map((i, n) => ({ file: i.file, kind: kinds[n], name: i.json.name ?? null })),
    findings: result.findings.map((f) => ({ ...f, title: FIGMA_RULES[f.rule].title, why: FIGMA_RULES[f.rule].why, fix: FIGMA_RULES[f.rule].fix })),
  };
  const exitCode = argv.includes('--strict') && result.counts.trust + result.counts.cheap > 0 ? 1 : 0;
  if (argv.includes('--json')) return { text: JSON.stringify(report, null, 2), exitCode };
  return { text: formatText(report, { all: argv.includes('--all') }), exitCode };
}

function formatText(report, { all }) {
  const limit = all ? Infinity : 5;
  const s = report.scanned;
  const lines = [`\nsecond-nature figma-audit · ${s.nodes !== undefined ? `${s.pages} page${s.pages === 1 ? '' : 's'}, ${s.nodes} layers, ${s.text} text` : `${s.variables} variables`}`];
  if (!report.findings.length) {
    lines.push('\nNothing machine-detectable. Hierarchy, rhythm and taste still need eyes (references/figma.md, section 14).\n');
    return lines.join('\n');
  }
  const byRule = new Map();
  for (const f of report.findings) byRule.set(f.rule, [...(byRule.get(f.rule) || []), f]);
  let current = null;
  for (const [rule, list] of byRule) {
    const r = FIGMA_RULES[rule];
    if (r.severity !== current) {
      current = r.severity;
      lines.push(`\n── ${SEVERITY[current].label} ${'─'.repeat(Math.max(0, 56 - SEVERITY[current].label.length))}`);
    }
    lines.push(`\n${r.title}  (${list.length})`, `  why  ${r.why}`, `  fix  ${r.fix}`);
    for (const f of list.slice(0, limit)) lines.push(`    ${f.path}  ${f.detail}${f.nodeId ? `  [${f.nodeId}]` : ''}`);
    if (list.length > limit) lines.push(`    … and ${list.length - limit} more (--all to list)`);
  }
  const c = report.counts;
  lines.push(`\n${c.trust} break trust · ${c.cheap} feel cheap · ${c.polish} polish`);
  const p = report.proposals || {};
  if (p.fontSizes?.length) lines.push(`Proposed font sizes: ${p.fontSizes.map((x) => x.value).join(', ')} px`);
  if (p.radii?.length) lines.push(`Proposed radii: ${p.radii.map((x) => x.value).join(', ')}`);
  lines.push('');
  return lines.join('\n');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const { text, exitCode } = run(process.argv.slice(2));
    console.log(text);
    process.exitCode = exitCode;
  } catch (error) {
    console.error(error.message);
    process.exitCode = 2;
  }
}
