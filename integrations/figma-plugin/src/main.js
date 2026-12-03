/* second-nature · Figma plugin, main thread (the part that is not shared with the CLI).
 *
 * build.mjs places this after assets/color.js and the shared region of scripts/figma-audit.mjs, so
 * auditTree, auditVariables, FIGMA_RULES, FIGMA_DEFAULTS, rgbToHex, colourDistance, palette, toHex,
 * STEP_ROLES and SEMANTIC are in scope. Plain script: no imports, no network.
 * untested: written against Figma's plugin API documentation, never run inside Figma.
 */

const COLLECTION = 'Second Nature';

/* ── Reading nodes into the shared shape ───────────────────────────────── */

const paintsOf = (list) => (Array.isArray(list) ? list : []).map((p) => ({
  type: p.type,
  visible: p.visible !== false,
  hex: p.type === 'SOLID' ? rgbToHex(p.color) : null,
  alpha: typeof p.opacity === 'number' ? p.opacity : 1,
  bound: Boolean(p.boundVariables && p.boundVariables.color),
}));

/** Text size, weight and fills, taking the smallest size when a text layer mixes styles. */
function textOf(node) {
  if (node.type !== 'TEXT') return null;
  let size = node.fontSize;
  let weight = node.fontWeight;
  if (typeof size !== 'number' || typeof weight !== 'number') {
    const segments = node.getStyledTextSegments(['fontSize', 'fontWeight']);
    size = Math.min(...segments.map((s) => s.fontSize));
    weight = Math.min(...segments.map((s) => s.fontWeight));
  }
  return { size, weight, chars: node.characters.slice(0, 80) };
}

function fillsOf(node) {
  if (!('fills' in node)) return [];
  if (node.fills === figma.mixed && node.type === 'TEXT') {
    const first = node.getStyledTextSegments(['fills'])[0];
    return paintsOf(first ? first.fills : []);
  }
  return paintsOf(node.fills);
}

/** A plugin node in the normalised shape auditTree reads (see scripts/figma-audit.mjs). */
function normalise(node, { context = false, onlyChild = null } = {}) {
  const radius = !('cornerRadius' in node) ? null
    : typeof node.cornerRadius === 'number' ? [node.cornerRadius]
      : [node.topLeftRadius, node.topRightRadius, node.bottomRightRadius, node.bottomLeftRadius];
  const layout = 'layoutMode' in node && node.layoutMode !== 'NONE' ? {
    mode: node.layoutMode,
    gap: node.itemSpacing,
    spaceBetween: node.primaryAxisAlignItems === 'SPACE_BETWEEN',
    padding: { top: node.paddingTop, right: node.paddingRight, bottom: node.paddingBottom, left: node.paddingLeft },
  } : null;
  const kids = onlyChild ? [onlyChild] : 'children' in node && !context ? node.children.map((c) => normalise(c)) : [];
  return {
    id: node.id,
    name: node.name,
    type: node.type,
    visible: node.visible !== false,
    opacity: 'opacity' in node ? node.opacity : 1,
    box: node.absoluteBoundingBox || null,
    fills: fillsOf(node),
    strokes: 'strokes' in node ? paintsOf(node.strokes) : [],
    text: textOf(node),
    layout,
    radius,
    interactive: Array.isArray(node.reactions) && node.reactions.length > 0,
    bound: Boolean(node.boundVariables && Object.keys(node.boundVariables).length),
    children: kids,
    context,
  };
}

/** The selected layer wrapped in its ancestors, given as context: their fills sit behind it, their names mark mobile frames. */
function withAncestors(node) {
  let tree = normalise(node);
  for (let parent = node.parent; parent && parent.type !== 'PAGE' && parent.type !== 'DOCUMENT'; parent = parent.parent) {
    tree = normalise(parent, { context: true, onlyChild: tree });
  }
  return tree;
}

function pageBackground(page) {
  const solid = (page.backgrounds || []).find((p) => p.type === 'SOLID' && p.visible !== false);
  return solid ? rgbToHex(solid.color) : '#ffffff';
}

/* ── Variables ─────────────────────────────────────────────────────────── */

async function resolveColour(value, modeId, depth = 0) {
  if (value && value.type === 'VARIABLE_ALIAS') {
    if (depth > 10) return null;
    const target = await figma.variables.getVariableByIdAsync(value.id);
    if (!target) return null;
    const next = target.valuesByMode[modeId] !== undefined ? target.valuesByMode[modeId] : Object.values(target.valuesByMode)[0];
    return resolveColour(next, modeId, depth + 1);
  }
  return value && typeof value === 'object' && 'r' in value ? rgbToHex(value) : value;
}

/** Local variables in the shared normalised shape, with Variable objects kept for binding. */
async function localVariables() {
  const collections = await figma.variables.getLocalVariableCollectionsAsync();
  const byId = new Map(collections.map((c) => [c.id, c]));
  const out = [];
  for (const v of await figma.variables.getLocalVariablesAsync()) {
    const col = byId.get(v.variableCollectionId);
    const values = {};
    for (const [modeId, value] of Object.entries(v.valuesByMode)) {
      const mode = col ? (col.modes.find((m) => m.modeId === modeId) || { name: modeId }).name : modeId;
      values[mode] = await resolveColour(value, modeId);
    }
    const raw = Object.values(v.valuesByMode);
    out.push({
      id: v.id,
      name: v.name,
      collection: col ? col.name : v.variableCollectionId,
      type: { COLOR: 'color', FLOAT: 'number', STRING: 'string', BOOLEAN: 'boolean' }[v.resolvedType] || 'string',
      alias: raw.length > 0 && raw.every((x) => x && x.type === 'VARIABLE_ALIAS'),
      values,
      variable: v,
    });
  }
  return out;
}

/* ── Commands ──────────────────────────────────────────────────────────── */

async function audit(scope) {
  const page = figma.currentPage;
  await page.loadAsync();
  const background = pageBackground(page);
  const variables = await localVariables();
  let roots;
  if (scope === 'selection') {
    if (!page.selection.length) throw new Error('Select one or more layers first, or audit the page.');
    roots = page.selection.map((n) => ({ page: page.name, background, node: withAncestors(n) }));
  } else {
    roots = [{ page: page.name, background, node: { ...normalise(page), context: true } }];
  }
  const plain = variables.map(({ variable, ...v }) => v);
  const report = auditTree(roots, { variables: plain });
  const vars = plain.length ? auditVariables(plain) : null;
  const withText = (f) => ({ ...f, title: FIGMA_RULES[f.rule].title, why: FIGMA_RULES[f.rule].why, fix: FIGMA_RULES[f.rule].fix });
  return { scope, page: page.name, ...report, findings: report.findings.map(withText), variables: vars ? vars.findings.map(withText) : [] };
}

async function selectLayer(id) {
  const node = await figma.getNodeByIdAsync(id);
  if (!node || node.type === 'DOCUMENT' || node.type === 'PAGE') return false;
  let page = node.parent;
  while (page && page.type !== 'PAGE') page = page.parent;
  if (page && page !== figma.currentPage) await figma.setCurrentPageAsync(page);
  figma.currentPage.selection = [node];
  figma.viewport.scrollAndZoomIntoView([node]);
  return true;
}

const rgba = (hex) => ({ r: parseInt(hex.slice(1, 3), 16) / 255, g: parseInt(hex.slice(3, 5), 16) / 255, b: parseInt(hex.slice(5, 7), 16) / 255, a: 1 });

/** Scopes by job, so each picker offers only the variables that belong there. */
const SCOPES = {
  page: ['FRAME_FILL', 'SHAPE_FILL'],
  surface: ['FRAME_FILL', 'SHAPE_FILL'],
  text: ['TEXT_FILL'],
  'text-secondary': ['TEXT_FILL'],
  border: ['STROKE_COLOR'],
  'on-accent': ['TEXT_FILL', 'SHAPE_FILL'],
};

/** Create or update the "Second Nature" collection: primitives per mode, semantic names as aliases. */
async function createVariables(accent) {
  const result = palette({ accent, status: true });
  const collections = await figma.variables.getLocalVariableCollectionsAsync();
  const collection = collections.find((c) => c.name === COLLECTION) || figma.variables.createVariableCollection(COLLECTION);
  const lightId = collection.modes[0].modeId;
  if (collection.modes[0].name !== 'Light') collection.renameMode(lightId, 'Light');
  const darkMode = collection.modes.find((m) => m.name === 'Dark');
  const darkId = darkMode ? darkMode.modeId : collection.addMode('Dark');
  const existing = new Map((await figma.variables.getLocalVariablesAsync('COLOR'))
    .filter((v) => v.variableCollectionId === collection.id).map((v) => [v.name, v]));
  const ensure = (name) => existing.get(name) || figma.variables.createVariable(name, collection, 'COLOR');
  const steps = {};
  let count = 0;
  for (const [scaleName, s] of Object.entries(result.scales)) {
    s.light.forEach((colour, i) => {
      const v = ensure(`${scaleName}/${i + 1}`);
      v.setValueForMode(lightId, rgba(toHex(colour)));
      v.setValueForMode(darkId, rgba(toHex(s.dark[i])));
      v.description = STEP_ROLES[i];
      v.hiddenFromPublishing = true;
      v.scopes = [];
      v.setVariableCodeSyntax('WEB', `var(--sn-${scaleName}-${i + 1})`);
      steps[`${scaleName}/${i + 1}`] = v;
      count++;
    });
  }
  for (const [name, s] of SEMANTIC) {
    const v = ensure(`semantic/${name}`);
    if (s.onAccent) {
      v.setValueForMode(lightId, rgba(result.onAccent.light));
      v.setValueForMode(darkId, rgba(result.onAccent.dark));
    } else {
      const alias = figma.variables.createVariableAlias(steps[`${s.step[0]}/${s.step[1]}`]);
      v.setValueForMode(lightId, alias);
      v.setValueForMode(darkId, alias);
    }
    v.description = s.about;
    v.scopes = SCOPES[name] || ['ALL_FILLS', 'STROKE_COLOR'];
    v.setVariableCodeSyntax('WEB', `var(--sn-${name})`);
    count++;
  }
  figma.commitUndo();
  return `${count} variables in "${COLLECTION}", modes Light and Dark.`;
}

/** Bind every loose solid fill and stroke in the selection to the nearest Second Nature variable. */
async function bindSelection() {
  const collections = await figma.variables.getLocalVariableCollectionsAsync();
  const collection = collections.find((c) => c.name === COLLECTION);
  if (!collection) throw new Error(`Create the "${COLLECTION}" variables first.`);
  const lightId = collection.modes[0].modeId;
  const candidates = [];
  for (const v of await figma.variables.getLocalVariablesAsync('COLOR')) {
    if (v.variableCollectionId !== collection.id) continue;
    const hex = await resolveColour(v.valuesByMode[lightId], lightId);
    if (typeof hex === 'string') candidates.push({ variable: v, hex, semantic: v.name.startsWith('semantic/'), text: /semantic\/(text|on-)/.test(v.name) });
  }
  // Semantic names first (by job), then primitives, each only within reach.
  const pick = (hex, isText) => {
    const lists = [
      candidates.filter((c) => c.semantic && c.text === isText),
      candidates.filter((c) => c.semantic),
      candidates.filter((c) => !c.semantic),
    ];
    for (const list of lists) {
      let best = null;
      for (const c of list) {
        const d = colourDistance(hex, c.hex);
        if (!best || d < best.d) best = { c, d };
      }
      if (best && best.d <= FIGMA_DEFAULTS.bindReach) return best.c.variable;
    }
    return null;
  };
  const insideInstance = (n) => { for (let p = n.parent; p; p = p.parent) if (p.type === 'INSTANCE') return true; return false; };
  const nodes = [];
  for (const n of figma.currentPage.selection) {
    nodes.push(n);
    if ('findAll' in n) nodes.push(...n.findAll(() => true));
  }
  let bound = 0;
  let skipped = 0;
  for (const node of nodes) {
    if (insideInstance(node)) continue; // binding there would create overrides: bind the main component instead
    for (const key of ['fills', 'strokes']) {
      if (!(key in node) || !Array.isArray(node[key])) continue;
      const paints = node[key].slice();
      let changed = false;
      paints.forEach((p, i) => {
        if (p.type !== 'SOLID' || p.visible === false || (p.boundVariables && p.boundVariables.color)) return;
        const variable = pick(rgbToHex(p.color), node.type === 'TEXT' && key === 'fills');
        if (!variable) { skipped++; return; }
        paints[i] = figma.variables.setBoundVariableForPaint(p, 'color', variable);
        changed = true;
        bound++;
      });
      if (changed) node[key] = paints;
    }
  }
  figma.commitUndo();
  return `Bound ${bound} paint${bound === 1 ? '' : 's'}${skipped ? `; ${skipped} had no token within reach and were left as they are` : ''}.`;
}

/* ── Wiring ────────────────────────────────────────────────────────────── */

figma.showUI(__html__, { width: 380, height: 600, themeColors: true });

const send = (message) => figma.ui.postMessage(message);
const guard = (fn) => async (...args) => {
  try {
    await fn(...args);
  } catch (error) {
    send({ type: 'error', message: error && error.message ? error.message : String(error) });
  }
};

// A menu command runs once the panel says it is ready, so the report is not posted into an unloaded frame.
const startScope = figma.command === 'audit-page' ? 'page' : figma.command === 'audit-selection' ? 'selection' : null;

figma.ui.onmessage = guard(async (msg) => {
  if (msg.type === 'ready') {
    if (startScope) send({ type: 'report', report: await audit(startScope) });
  } else if (msg.type === 'audit') send({ type: 'report', report: await audit(msg.scope) });
  else if (msg.type === 'select') {
    if (!(await selectLayer(msg.id))) send({ type: 'notice', message: 'That layer no longer exists.' });
  } else if (msg.type === 'create-variables') send({ type: 'notice', message: await createVariables(msg.accent) });
  else if (msg.type === 'bind') send({ type: 'notice', message: await bindSelection() });
});
