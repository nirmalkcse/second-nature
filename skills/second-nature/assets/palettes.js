/**
 * second-nature · palettes.js
 *
 * Colours with jobs. A handful of nice swatches is not yet a palette: something has to be the
 * ground, something has to be read, and one thing has to be noticed. These functions give any set
 * of colours those jobs, check them, repair what fails, and carry them into light, dark, a product
 * range or a chart. Zero dependencies, runs in a browser or in Node. The arithmetic is color.js.
 *
 *   adapt(['#cb7087', '#edbeca', …])     any palette (or a Color Hunt or Coolors link) → five roles, repaired
 *   themeFrom(palette, 'dark')           role tokens for one appearance, every text pair checked
 *   themeCSS(palette)                    the same as custom properties with light-dark()
 *   range(palette)                       one palette, several members: the same colours, different areas
 *   categorical({ count: 6 })            chart colours that survive colour-vision deficiency
 *   sequential({ hue: 250 })             a ramp for amounts · diverging({ low: 30, high: 250 }) either side of a middle
 *
 * The five roles: ground (what everything sits on), ink (what is read), main (the colour people
 * would name), support (areas that carry no message) and accent (the one thing to notice).
 */
import { parse, fit, toHex, toCSS, contrast, difference, worstDifference, simulate, ensureContrast, mix, maxChroma } from './color.js';

export const ROLES = Object.freeze(['ground', 'ink', 'main', 'support', 'accent']);

/** Starting areas, as a share of the whole. A description of layouts that feel settled, not a law. */
export const AREAS = Object.freeze({ ground: 0.6, support: 0.18, main: 0.12, ink: 0.06, accent: 0.04 });

const isDark = (hex) => parse(hex).l < 0.5;
const round = (n, d = 2) => Number(n.toFixed(d));

/** The best label for a fill: the palette's own ink or ground when one reads at 4.5:1, else black or white. */
export function labelOn(fill, { ink, ground } = {}) {
  const own = [ground, ink].filter(Boolean).map((c) => [contrast(c, fill), c]).sort((a, b) => b[0] - a[0])[0];
  if (own && own[0] >= 4.5) return own[1];
  return contrast('#ffffff', fill) >= contrast('#000000', fill) ? '#ffffff' : '#000000';
}

/* ── reading palettes from anywhere ────────────────────────────────────── */

/**
 * Colours out of whatever people paste: an array, "#a, #b, #c", or a link from Color Hunt
 * (…/palette/cb7087edbeca…), Coolors (…/264653-2a9d8f-…) or Adobe-style dash lists. The link is
 * read as text; nothing is fetched.
 */
export function readColours(input) {
  if (Array.isArray(input)) return input.map((c) => toHex(parse(c)));
  const text = String(input).trim();
  const packed = text.match(/(?:^|\/)((?:[0-9a-f]{6}){2,10})(?:$|[/?#])/i);
  if (packed) return packed[1].match(/.{6}/g).map((h) => `#${h.toLowerCase()}`);
  const dashed = text.match(/(?:^|\/)([0-9a-f]{6}(?:-[0-9a-f]{6})+)(?:$|[/?#])/i);
  if (dashed) return dashed[1].split('-').map((h) => `#${h.toLowerCase()}`);
  const found = text.match(/oklch\([^)]*\)|#[0-9a-f]{6}\b|#[0-9a-f]{3}\b|\b[0-9a-f]{6}\b/gi);
  if (!found) throw new Error(`No colours found in "${text.slice(0, 60)}". Give hex values, or a Color Hunt or Coolors link.`);
  return found.map((c) => toHex(parse(c)));
}

/* ── measuring ─────────────────────────────────────────────────────────── */

/**
 * What a palette can and cannot do, as data.
 *   text       ink on ground (needs 4.5; the library's own palettes reach 7)
 *   action     the first of accent and main that stands out from the ground at 3:1, for buttons and links
 *   apart      the smallest difference between main and accent under any colour vision (10 is safe)
 *   vivid      how many of the five are strongly coloured; more than two and they compete
 */
export function measure(p) {
  const text = contrast(p.ink, p.ground);
  const action = ['accent', 'main'].find((r) => contrast(p[r], p.ground) >= 3) || null;
  const vivid = ROLES.filter((r) => parse(p[r]).c > 0.12).length;
  const lightness = ROLES.map((r) => parse(p[r]).l);
  return {
    text: round(text),
    accentOnGround: round(contrast(p.accent, p.ground)),
    mainOnGround: round(contrast(p.main, p.ground)),
    action,
    apart: round(worstDifference(p.main, p.accent), 1),
    supportFromGround: round(difference(p.support, p.ground), 1),
    vivid,
    lightnessSpan: round(Math.max(...lightness) - Math.min(...lightness)),
    mode: isDark(p.ground) ? 'dark' : 'light',
  };
}

/** Problems worth fixing, in words. An empty list means the palette is ready to use. */
export function problems(p) {
  const m = measure(p);
  const out = [];
  if (m.text < 4.5) out.push(`ink on ground is ${m.text}:1; body text needs 4.5`);
  if (!m.action) out.push('neither main nor accent stands out from the ground at 3:1, so nothing can be a button');
  if (m.apart < 10) out.push(`main and accent are only ${m.apart} apart for some eyes; separate them in lightness`);
  if (m.supportFromGround < 3) out.push('support is almost the same as the ground');
  if (m.vivid > 3) out.push(`${m.vivid} of 5 colours are strongly coloured; let one or two lead`);
  return out;
}

/* ── giving colours jobs ───────────────────────────────────────────────── */

/**
 * Turn any two or more colours into a palette with five roles.
 *   mode   'light', 'dark' or 'auto' (dark when the colours are mostly dark)
 * Colours given are kept wherever they can do a job. Missing jobs are filled with colours derived
 * from the ones given, and anything that fails is moved in lightness only, so it stays recognisable.
 * Returns { ground, ink, main, support, accent, extras, changes, measure }.
 */
export function adapt(input, { mode = 'auto' } = {}) {
  const given = [...new Set(readColours(input))];
  if (given.length < 2) throw new Error('adapt needs at least two different colours.');
  const seen = given.map((hex) => ({ hex, ...parse(hex) }));
  const byLight = [...seen].sort((a, b) => b.l - a.l);
  const mean = seen.reduce((s, c) => s + c.l, 0) / seen.length;
  const wantDark = mode === 'dark' || (mode === 'auto' && mean < 0.42 && byLight.at(-1).l < 0.3);
  const changes = [];
  const left = new Set(seen);
  const lead = [...seen].sort((a, b) => b.c - a.c)[0];

  // Ground: a real pale (or deep) colour if there is one, otherwise a tint of the lead colour.
  const edge = wantDark ? byLight.at(-1) : byLight[0];
  let ground;
  if (wantDark ? edge.l <= 0.3 : edge.l >= 0.92 && edge.c <= 0.06) {
    ground = edge.hex;
    left.delete(edge);
  } else {
    ground = toHex(fit(wantDark ? { l: 0.19, c: Math.min(0.03, lead.c), h: edge.h } : { l: 0.975, c: Math.min(0.014, edge.c), h: edge.h }));
    changes.push(`ground ${ground} added: none of the colours was ${wantDark ? 'dark' : 'pale and quiet'} enough to sit behind everything`);
  }

  // Ink: the colour furthest from the ground if it can be read, otherwise a deeper or paler version of it.
  const far = [...left].sort((a, b) => contrast(b.hex, ground) - contrast(a.hex, ground))[0];
  let ink;
  if (contrast(far.hex, ground) >= 7 && left.size > 2) {
    ink = far.hex;
    left.delete(far);
  } else {
    ink = toHex(ensureContrast({ l: wantDark ? 0.93 : 0.28, c: Math.min(wantDark ? 0.02 : 0.05, far.c), h: far.h }, ground, 7));
    changes.push(`ink ${ink} added: ${contrast(far.hex, ground) >= 7 ? 'the darkest colour is needed for areas' : `the strongest text pair in the set reaches ${round(contrast(far.hex, ground), 1)}:1`}`);
  }

  // Accent: the most colourful of what is left. Main: the most visible of the rest. Support: the quietest.
  const rest = [...left];
  const take = (score) => {
    if (!rest.length) return null;
    rest.sort((a, b) => score(b) - score(a));
    return rest.shift();
  };
  let accent = rest.length > 1 ? take((c) => c.c) : null;
  const mainPick = take((c) => contrast(c.hex, ground) + c.c * 8);
  let main = mainPick?.hex ?? ink;
  if (!accent) {
    const m = parse(main);
    accent = fit({ l: wantDark ? 0.76 : 0.6, c: Math.max(0.12, m.c), h: (m.h + 150) % 360 });
    accent = { hex: toHex(accent) };
    changes.push(`accent ${accent.hex} added, across the hue circle from the main colour`);
  }
  accent = accent.hex;
  const supportPick = take((c) => -Math.abs(c.l - parse(ground).l));
  let support = supportPick?.hex;
  if (!support || difference(support, ground) < 3) {
    support = toHex(mix(ground, main, 0.22));
    changes.push(`support ${support} mixed from the ground and the main colour`);
  }

  // Repairs. Lightness only, so each colour stays itself.
  if (worstDifference(main, accent) < 10) {
    const m = parse(main);
    const away = parse(accent).l > m.l ? -1 : 1;
    for (let i = 0; i < 60 && worstDifference(main, accent) < 10; i++) {
      m.l = Math.min(0.95, Math.max(0.15, m.l + away * 0.01));
      main = toHex(fit(m));
    }
    changes.push(`main moved to ${main} so it stays apart from the accent for colour-blind readers`);
  }
  if (contrast(accent, ground) < 3 && contrast(main, ground) < 3) {
    const was = accent;
    accent = toHex(ensureContrast(accent, ground, 3));
    changes.push(`accent ${was} moved to ${accent} to reach 3:1 on the ground`);
  }
  const result = { ground, ink, main, support, accent };
  return { ...result, extras: rest.map((c) => c.hex), changes, measure: measure(result) };
}

/* ── themes ────────────────────────────────────────────────────────────── */

// A colour re-lit for the other appearance: same hue, lightness inside a working band, a little less chroma on dark.
const relight = (hex, lo, hi, chroma = 1) => {
  const c = parse(hex);
  return toHex(fit({ l: Math.min(hi, Math.max(lo, c.l)), c: c.c * chroma, h: c.h }));
};

/** The same palette for the other appearance. Its own mode comes back unchanged. */
export function flip(p, mode) {
  const own = isDark(p.ground) ? 'dark' : 'light';
  if (mode === own) return Object.fromEntries(ROLES.map((r) => [r, p[r]]));
  const g = parse(p.ground);
  const k = parse(p.ink);
  if (mode === 'dark') {
    return {
      ground: toHex(fit({ l: 0.185, c: Math.min(0.028, Math.max(k.c, g.c)), h: k.c > 0.01 ? k.h : g.h })),
      ink: toHex(fit({ l: 0.94, c: Math.min(0.015, g.c), h: g.h })),
      main: relight(p.main, 0.62, 0.86, 0.92),
      support: relight(p.support, 0.3, 0.36, 0.8),
      accent: relight(p.accent, 0.66, 0.88, 0.95),
    };
  }
  return {
    ground: toHex(fit({ l: 0.98, c: Math.min(0.012, Math.max(k.c, 0.004)), h: k.c > 0.004 ? k.h : g.h })),
    ink: toHex(fit({ l: 0.25, c: Math.min(0.04, g.c), h: g.h })),
    main: relight(p.main, 0.36, 0.6),
    support: relight(p.support, 0.86, 0.92, 0.7),
    accent: relight(p.accent, 0.45, 0.62),
  };
}

/**
 * Working tokens for one appearance: the five roles, plus the colours an interface or a document
 * needs around them. Text tokens reach 4.5:1 on ground and on surface; `action` reaches 3:1 on the ground.
 */
export function themeFrom(palette, mode = isDark(palette.ground) ? 'dark' : 'light') {
  const p = flip(palette, mode);
  const dark = mode === 'dark';
  const g = parse(p.ground);
  const surface = toHex(fit({ ...g, l: dark ? g.l + 0.045 : g.l >= 0.975 ? g.l - 0.025 : Math.min(1, g.l + 0.022) }));
  // The harder of the two surfaces to read on sets the level for every text token.
  const hard = dark === (parse(surface).l > g.l) ? surface : p.ground;
  const readable = (c, ratio = 4.5) => toHex(ensureContrast(c, hard, ratio));
  const action = ['accent', 'main'].map((r) => p[r]).find((c) => contrast(c, p.ground) >= 3) ?? readable(p.accent, 3);
  return {
    mode,
    ...p,
    surface,
    line: toHex(mix(p.ground, p.ink, 0.16)),
    muted: readable(mix(p.ink, p.ground, 0.38), 4.6),
    onMain: labelOn(p.main, p),
    onSupport: labelOn(p.support, p),
    onAccent: labelOn(p.accent, p),
    mainText: readable(p.main, 4.6),
    accentText: readable(p.accent, 4.6),
    action,
    onAction: labelOn(action, p),
  };
}

const TOKENS = [
  ['ground', 'what everything sits on'], ['surface', 'cards, panels, alternate rows'], ['line', 'rules and quiet borders'],
  ['ink', 'text and marks'], ['muted', 'secondary text'],
  ['main', 'the colour people would name'], ['onMain', 'label on main'], ['mainText', 'main, as words'],
  ['support', 'areas that carry no message'], ['onSupport', 'label on support'],
  ['accent', 'the one thing to notice'], ['onAccent', 'label on accent'], ['accentText', 'accent, as words'],
  ['action', 'buttons, links, selection: 3:1 or better on the ground'], ['onAction', 'label on action'],
];
const kebab = (s) => s.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);

/** The palette as custom properties for both appearances. */
export function themeCSS(palette, { prefix = 'c', selector = ':root' } = {}) {
  const [l, d] = [themeFrom(palette, 'light'), themeFrom(palette, 'dark')];
  const own = isDark(palette.ground) ? 'dark light' : 'light dark';
  return [
    `${selector} {`,
    `  color-scheme: ${own};`,
    ...TOKENS.map(([k, job]) => `  --${prefix}-${kebab(k)}: light-dark(${l[k]}, ${d[k]}); /* ${job} */`),
    '}',
  ].join('\n');
}

/* ── one palette, a whole range ────────────────────────────────────────── */

/**
 * Members of a range from the same few colours: each member gives a different colour the largest
 * area and hands the others the small jobs, so the set looks varied and still belongs together.
 */
export function range(p) {
  const area = (ground, name) => {
    const others = ['ground', 'main', 'support', 'accent', 'ink'].map((r) => p[r]).filter((c) => c !== ground);
    const ink = labelOn(ground, p);
    const pop = others.filter((c) => c !== ink).sort((a, b) => worstDifference(b, ground) * (1 + parse(b).c * 3) - worstDifference(a, ground) * (1 + parse(a).c * 3));
    return { name, ground, ink, accent: pop[0], second: pop[1] ?? pop[0], ratio: round(contrast(ink, ground)) };
  };
  return [area(p.ground, 'quiet'), area(p.main, 'main'), area(p.support, 'support'), area(p.accent, 'accent'), area(p.ink, 'deep')];
}

/* ── colour for data ───────────────────────────────────────────────────── */

/** How a set of chart colours should feel: chroma and lightness limits the search stays inside. */
export const CHARACTERS = Object.freeze({
  clear: { c: [0.1, 0.17], l: [0.45, 0.78] },
  vivid: { c: [0.15, 0.24], l: [0.45, 0.82] },
  muted: { c: [0.05, 0.1], l: [0.42, 0.76] },
  earthy: { c: [0.05, 0.13], l: [0.36, 0.76], hues: [15, 190] },
  cool: { c: [0.06, 0.17], l: [0.38, 0.8], hues: [160, 330] },
  warm: { c: [0.07, 0.19], l: [0.38, 0.82], hues: [330, 470] },
});

/**
 * Chart colours for named categories. Each new colour is the one furthest from all the earlier
 * ones under normal, protan, deutan and tritan vision, among those that keep `ratio` against the
 * ground. Give `first` to start from a brand colour. Returns { colours, closest }: `closest` is
 * the smallest difference between any two under any of those kinds of vision.
 */
export function categorical({ count = 6, character = 'clear', ground = '#ffffff', first, ratio = 3 } = {}) {
  if (!(Number.isInteger(count) && count >= 2 && count <= 10)) throw new Error('categorical count must be 2 to 10. Past about eight, label the marks directly or group the rest as "other".');
  const spec = CHARACTERS[character];
  if (!spec) throw new Error(`Unknown character "${character}". One of: ${Object.keys(CHARACTERS).join(', ')}.`);
  const [h0, h1] = spec.hues || [0, 350];
  const pool = [];
  for (let h = h0; h <= h1; h += 10) {
    for (let l = spec.l[0]; l <= spec.l[1] + 1e-9; l += 0.04) {
      const c = Math.min(spec.c[1], maxChroma(l, h % 360));
      if (c < spec.c[0]) continue;
      const hex = toHex({ l, c, h: h % 360 });
      if (contrast(hex, ground) >= ratio) pool.push(hex);
    }
  }
  // Each colour as seen by four kinds of eye, once, so the search only measures distances.
  const views = (hex) => [parse(hex), ...['protan', 'deutan', 'tritan'].map((v) => simulate(hex, v))].map(({ l, c, h }) => {
    const r = (h * Math.PI) / 180;
    return [l, c * Math.cos(r), c * Math.sin(r)];
  });
  // Most readers see all the hues, so normal vision has to be well apart, not merely as good as the worst case.
  const gap = (v, w) => Math.hypot(v[0] - w[0], v[1] - w[1], v[2] - w[2]) * 100;
  const apart = (a, b) => Math.min(gap(a[0], b[0]) * 0.55, gap(a[1], b[1]), gap(a[2], b[2]), gap(a[3], b[3]));
  const candidates = pool.map((hex) => ({ hex, v: views(hex) }));
  if (candidates.length < count) throw new Error(`Only ${candidates.length} ${character} colours reach ${ratio}:1 on ${ground}. Lower the ratio or change the character.`);
  const grow = (start) => {
    const chosen = [start];
    let closest = Infinity;
    const near = candidates.map((c) => apart(c.v, start.v));
    while (chosen.length < count) {
      let best = 0;
      for (let i = 1; i < near.length; i++) if (near[i] > near[best]) best = i;
      closest = Math.min(closest, near[best]);
      chosen.push(candidates[best]);
      for (let i = 0; i < near.length; i++) near[i] = Math.min(near[i], apart(candidates[i].v, candidates[best].v));
    }
    const colours = chosen.map((c) => c.hex);
    const pairs = colours.flatMap((a, i) => colours.slice(i + 1).map((b) => worstDifference(a, b)));
    return { colours, closest: round(Math.min(...pairs), 1), score: closest };
  };
  const plain = ({ colours, closest }) => ({ colours, closest });
  if (first) {
    const hex = toHex(parse(first));
    return plain(grow({ hex, v: views(hex) }));
  }
  // Try a spread of starting colours and keep the set whose closest pair is furthest apart.
  const stride = Math.max(1, Math.floor(candidates.length / 40));
  return plain(candidates.filter((_, i) => i % stride === 0).map(grow).sort((a, b) => b.score - a.score)[0]);
}

/** A ramp for amounts: even lightness steps, chroma rising toward the middle, hue drifting by `drift` degrees. */
export function sequential({ hue = 250, drift = 40, steps = 7, chroma = 0.15, dark = false } = {}) {
  if (!(Number.isInteger(steps) && steps >= 3 && steps <= 12)) throw new Error('sequential steps must be 3 to 12.');
  const out = Array.from({ length: steps }, (_, i) => {
    const t = i / (steps - 1);
    const l = 0.95 - t * 0.65;
    return toHex(fit({ l, c: chroma * Math.sin(Math.PI * (0.14 + 0.72 * t)), h: (hue + drift * (1 - t) + 360) % 360 }));
  });
  return dark ? out.reverse() : out;
}

/** Two ramps meeting at a quiet middle, for values either side of a real midpoint. `steps` is odd. */
export function diverging({ low = 35, high = 255, steps = 9, chroma = 0.14 } = {}) {
  if (!(Number.isInteger(steps) && steps % 2 === 1 && steps >= 5 && steps <= 13)) throw new Error('diverging steps must be odd, 5 to 13.');
  const half = (steps - 1) / 2;
  const arm = (h) => Array.from({ length: half }, (_, i) => {
    const t = (i + 1) / half;
    return toHex(fit({ l: 0.95 - t * 0.55, c: chroma * Math.min(1, t * 1.25), h }));
  });
  return [...arm(low).reverse(), toHex({ l: 0.955, c: 0.004, h: 90 }), ...arm(high)];
}

export { toHex, toCSS };
