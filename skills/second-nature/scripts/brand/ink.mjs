/**
 * second-nature · brand/ink.mjs
 *
 * How near four inks can come to a screen colour, before anybody has printed anything.
 *
 *   reachOf(hex, model)          { hex, cmyk: [C, M, Y, K], de, says }   the best match and how far off it is, in ΔE00
 *   estimate()                   a small model of four-colour offset on coated paper. No profile: a first warning only.
 *                                Against the one profile it was set on it gave the same answer at the limit of 5 for
 *                                1,256 of 1,288 library colours (December 2026). Another press will differ
 *   profile(buffer)              the ink-to-colour table of an ICC printer profile (.icc, .icm), version 2
 *   LIMITS                       over 5 it will look different; over 10 it needs a spot ink
 *
 * The match is searched for in the ink-to-colour direction. A profile's own conversion the other way gives up
 * accuracy for smoothness, and made 41% of our library look unprintable where the true figure was 7%
 * (our test, December 2026, one older US web profile; repeat it on yours).
 */
import { deltaE } from '../eye/raster.mjs';

const lin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const f = (t) => (t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116), inv = (t) => (t ** 3 > 216 / 24389 ? t ** 3 : (116 * t - 16) / (24389 / 27));
const WHITE = [0.9642, 1, 0.8249];
const labFrom = (xyz) => { const [x, y, z] = xyz.map((v, i) => f(v / WHITE[i])); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; };
const xyzFrom = ([L, a, b]) => { const y = (L + 16) / 116; return [inv(y + a / 500) * WHITE[0], inv(y) * WHITE[1], inv(y - b / 200) * WHITE[2]]; };
/** sRGB to Lab under D50, the light print is judged in (the matrix is already adapted from D65). */
export function labD50(hex) { const [r, g, b] = [1, 3, 5].map((i) => lin(parseInt(hex.slice(i, i + 2), 16) / 255)); return labFrom([0.4360747 * r + 0.3850649 * g + 0.1430804 * b, 0.2225045 * r + 0.7168786 * g + 0.0606169 * b, 0.0139322 * r + 0.0971045 * g + 0.7141733 * b]); }

export const LIMITS = Object.freeze({ differs: 5, spot: 10, ink: 300 });

/** Lab of the paper, the inks and their overprints on gloss-coated paper, as commonly published for ISO 12647-2 offset (rounded). */
const SOLIDS = { '': [95, 0, -2], C: [55, -37, -50], M: [48, 74, -3], Y: [89, -5, 93], CM: [24, 20, -46], CY: [50, -67, 26], MY: [47, 68, 48], CMY: [23, 0, 0], K: [14, 0, 0] };
/**
 * Tints mixed by the area each ink covers (Neugebauer), with an exponent for light spreading in the paper
 * (Yule and Nielsen) and the usual growth of a halftone dot. Colours are read relative to the paper.
 */
export function estimate() {
  const n = 1.7, white = xyzFrom(SOLIDS['']), rel = (lab) => xyzFrom(lab).map((v, i) => ((v / white[i]) * WHITE[i]) ** (1 / n)), dark = rel([4, 0, 0]);
  const prim = Array.from({ length: 16 }, (_, k) => { const ink = `${k & 1 ? 'C' : ''}${k & 2 ? 'M' : ''}${k & 4 ? 'Y' : ''}`; if (!(k & 8)) return rel(SOLIDS[ink]); return ink ? rel(SOLIDS.K).map((v, i) => v + (dark[i] - v) * (ink.length / 3)) : rel(SOLIDS.K); });
  const grow = (v) => v + 0.16 * 4 * v * (1 - v) * 0.9; // about 14 points at the middle
  return { name: 'an estimate from published ink values, no profile', estimated: true, lab(cmyk) {
    const a = cmyk.map((v) => Math.min(1, grow(v / 100))), xyz = [0, 0, 0];
    for (let k = 0; k < 16; k++) { let w = 1; for (let i = 0; i < 4; i++) w *= k & (1 << i) ? a[i] : 1 - a[i]; if (w) for (let i = 0; i < 3; i++) xyz[i] += w * prim[k][i]; }
    return labFrom(xyz.map((v) => v ** n));
  } };
}

const fail = (m) => Object.assign(new Error(m), { code: 'EPROFILE' });
/** The device-to-Lab table (A2B1, relative to the paper, else A2B0) of a version 2 CMYK profile. */
export function profile(buffer, name = 'this profile') {
  const b = Buffer.from(buffer); if (b.length < 132 || b.toString('latin1', 36, 40) !== 'acsp') throw fail('That is not an ICC profile (.icc or .icm).');
  if (b.toString('latin1', 16, 20) !== 'CMYK') throw fail(`The profile describes ${b.toString('latin1', 16, 20).trim()}, not CMYK. Ask the printer for theirs.`);
  const tags = {}; for (let i = 0, n = b.readUInt32BE(128); i < n; i++) { const o = 132 + i * 12; tags[b.toString('latin1', o, o + 4)] = b.subarray(b.readUInt32BE(o + 4), b.readUInt32BE(o + 4) + b.readUInt32BE(o + 8)); }
  const t = tags.A2B1 || tags.A2B0, kind = t?.toString('latin1', 0, 4), pcs = b.toString('latin1', 20, 24);
  if (!t || !['mft1', 'mft2'].includes(kind) || pcs !== 'Lab ') throw fail('The profile stores its table in a form this does not read (it reads version 2 tables in Lab). Ask for a version 2 profile, or go on without one.');
  const wide = kind === 'mft2', nIn = t[8], nOut = t[9], grid = t[10], inN = wide ? t.readUInt16BE(48) : 256, outN = wide ? t.readUInt16BE(50) : 256; let at = wide ? 52 : 48;
  if (nIn !== 4 || nOut !== 3) throw fail('The profile does not go from four inks to one colour.');
  const take = (n) => { const v = new Float64Array(n); for (let i = 0; i < n; i++, at += wide ? 2 : 1) v[i] = wide ? t.readUInt16BE(at) / 65535 : t[at] / 255; return v; };
  const input = take(4 * inN), clut = take(grid ** 4 * 3), output = take(3 * outN), curve = (tab, from, n, v) => { const p = Math.min(1, Math.max(0, v)) * (n - 1), i = Math.min(n - 2, Math.floor(p)); return tab[from + i] + (tab[from + i + 1] - tab[from + i]) * (p - i); };
  return { name, estimated: false, lab(cmyk) {
    const p = cmyk.map((v, i) => curve(input, i * inN, inN, v / 100) * (grid - 1)), base = p.map((v) => Math.min(grid - 2, Math.floor(v))), part = p.map((v, i) => v - base[i]), o = [0, 0, 0];
    for (let k = 0; k < 16; k++) { let w = 1, idx = 0; for (let i = 0; i < 4; i++) { const up = (k >> i) & 1; w *= up ? part[i] : 1 - part[i]; idx = idx * grid + base[i] + up; } if (w) for (let i = 0; i < 3; i++) o[i] += w * clut[idx * 3 + i]; }
    const v = o.map((x, i) => curve(output, i * outN, outN, x)); // 16-bit Lab of version 2 runs to 652.80 / 655.35 of the scale
    return wide ? [v[0] * 65535 / 652.8, v[1] * 65535 / 256 - 128, v[2] * 65535 / 256 - 128] : [v[0] * 100, v[1] * 255 - 128, v[2] * 255 - 128];
  } };
}

const grids = new WeakMap();
/** A coarse table of the whole ink space, worked out once for each model. */
function table(model) { let g = grids.get(model); if (g) return g; g = []; const s = [0, 12, 25, 40, 55, 70, 85, 100]; for (const c of s) for (const m of s) for (const y of s) for (const k of [0, 20, 45, 70, 90, 100]) if (c + m + y + k <= LIMITS.ink) g.push({ ink: [c, m, y, k], lab: model.lab([c, m, y, k]) }); grids.set(model, g); return g; }

/** The mixture of inks that comes nearest to a screen colour, and how near. The three best starts are each refined. */
export function reachOf(hex, model = estimate()) {
  const want = labD50(hex), quick = (l) => (l[0] - want[0]) ** 2 + (l[1] - want[1]) ** 2 + (l[2] - want[2]) ** 2, starts = [];
  for (const g of table(model)) { const d = quick(g.lab); if (starts.length < 40 || d < starts.at(-1).d) { starts.push({ d, ink: g.ink, lab: g.lab }); starts.sort((a, b) => a.d - b.d); if (starts.length > 40) starts.pop(); } }
  let best = null;
  for (const s of starts.map((x) => ({ ...x, de: deltaE(want, x.lab) })).sort((a, b) => a.de - b.de).slice(0, 3)) {
    let ink = [...s.ink], de = s.de;
    for (const step of [8, 4, 2, 1]) for (let moved = true, n = 0; moved && n < 30; n++) { moved = false; for (let i = 0; i < 4; i++) for (const d of [step, -step]) { const t = [...ink]; t[i] = Math.min(100, Math.max(0, t[i] + d)); if (t[i] === ink[i] || t.reduce((a, v) => a + v, 0) > LIMITS.ink) continue; const e = deltaE(want, model.lab(t)); if (e < de - 1e-4) { ink = t; de = e; moved = true; } } }
    if (!best || de < best.de) best = { ink, de };
  }
  const de = Math.round(best.de * 10) / 10; return { hex, cmyk: best.ink, de, says: de > LIMITS.spot ? 'needs a spot ink' : de > LIMITS.differs ? 'will look different' : 'prints close' };
}
/** What a given mixture of inks would look like against the screen colour it stands for. */
export const gapOf = (hex, cmyk, model = estimate()) => Math.round(deltaE(labD50(hex), model.lab(cmyk)) * 10) / 10;
