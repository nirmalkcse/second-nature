/**
 * second-nature · improve/tailwind.mjs
 *
 * Tailwind utility classes read as the CSS they stand for, so the same rules run on class lists:
 * text-gray-400 is `color: #9ca3af`, p-[13px] is `padding: 13px`, text-[10px] is `font-size: 10px`.
 * The palette is Tailwind CSS v3.4's default palette (tailwindcss@3.4.17, lib/public/colors.js).
 * Tailwind v4 writes the same named steps in OKLCH with slightly different values, and a project may
 * override any of them in its config, which this reader does not see: treat contrast figures for
 * named classes as close estimates, and arbitrary values ([#999]) as exact.
 */
import { readColor } from './values.mjs';

const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
const PALETTE = {
  slate: 'f8fafc f1f5f9 e2e8f0 cbd5e1 94a3b8 64748b 475569 334155 1e293b 0f172a 020617',
  gray: 'f9fafb f3f4f6 e5e7eb d1d5db 9ca3af 6b7280 4b5563 374151 1f2937 111827 030712',
  zinc: 'fafafa f4f4f5 e4e4e7 d4d4d8 a1a1aa 71717a 52525b 3f3f46 27272a 18181b 09090b',
  neutral: 'fafafa f5f5f5 e5e5e5 d4d4d4 a3a3a3 737373 525252 404040 262626 171717 0a0a0a',
  stone: 'fafaf9 f5f5f4 e7e5e4 d6d3d1 a8a29e 78716c 57534e 44403c 292524 1c1917 0c0a09',
  red: 'fef2f2 fee2e2 fecaca fca5a5 f87171 ef4444 dc2626 b91c1c 991b1b 7f1d1d 450a0a',
  orange: 'fff7ed ffedd5 fed7aa fdba74 fb923c f97316 ea580c c2410c 9a3412 7c2d12 431407',
  amber: 'fffbeb fef3c7 fde68a fcd34d fbbf24 f59e0b d97706 b45309 92400e 78350f 451a03',
  yellow: 'fefce8 fef9c3 fef08a fde047 facc15 eab308 ca8a04 a16207 854d0e 713f12 422006',
  lime: 'f7fee7 ecfccb d9f99d bef264 a3e635 84cc16 65a30d 4d7c0f 3f6212 365314 1a2e05',
  green: 'f0fdf4 dcfce7 bbf7d0 86efac 4ade80 22c55e 16a34a 15803d 166534 14532d 052e16',
  emerald: 'ecfdf5 d1fae5 a7f3d0 6ee7b7 34d399 10b981 059669 047857 065f46 064e3b 022c22',
  teal: 'f0fdfa ccfbf1 99f6e4 5eead4 2dd4bf 14b8a6 0d9488 0f766e 115e59 134e4a 042f2e',
  cyan: 'ecfeff cffafe a5f3fc 67e8f9 22d3ee 06b6d4 0891b2 0e7490 155e75 164e63 083344',
  sky: 'f0f9ff e0f2fe bae6fd 7dd3fc 38bdf8 0ea5e9 0284c7 0369a1 075985 0c4a6e 082f49',
  blue: 'eff6ff dbeafe bfdbfe 93c5fd 60a5fa 3b82f6 2563eb 1d4ed8 1e40af 1e3a8a 172554',
  indigo: 'eef2ff e0e7ff c7d2fe a5b4fc 818cf8 6366f1 4f46e5 4338ca 3730a3 312e81 1e1b4b',
  violet: 'f5f3ff ede9fe ddd6fe c4b5fd a78bfa 8b5cf6 7c3aed 6d28d9 5b21b6 4c1d95 2e1065',
  purple: 'faf5ff f3e8ff e9d5ff d8b4fe c084fc a855f7 9333ea 7e22ce 6b21a8 581c87 3b0764',
  fuchsia: 'fdf4ff fae8ff f5d0fe f0abfc e879f9 d946ef c026d3 a21caf 86198f 701a75 4a044e',
  pink: 'fdf2f8 fce7f3 fbcfe8 f9a8d4 f472b6 ec4899 db2777 be185d 9d174d 831843 500724',
  rose: 'fff1f2 ffe4e6 fecdd3 fda4af fb7185 f43f5e e11d48 be123c 9f1239 881337 4c0519',
};
/** family → step → '#hex' */
export const COLORS = Object.fromEntries(Object.entries(PALETTE).map(([k, v]) => [k, Object.fromEntries(v.split(' ').map((h, i) => [STEPS[i], `#${h}`]))]));
export { STEPS };

/** Font sizes (px) of the text-* scale, v3 and v4 defaults. */
export const TEXT_SIZE = { xs: 12, sm: 14, base: 16, lg: 18, xl: 20, '2xl': 24, '3xl': 30, '4xl': 36, '5xl': 48, '6xl': 60, '7xl': 72, '8xl': 96, '9xl': 128 };
/** Line heights of leading-*. Numbered steps (leading-6) are rem multiples of 0.25. */
export const LEADING = { none: 1, tight: 1.25, snug: 1.375, normal: 1.5, relaxed: 1.625, loose: 2 };
/** max-w-* in px (rem × 16). */
export const MAX_W = { xs: 320, sm: 384, md: 448, lg: 512, xl: 576, '2xl': 672, '3xl': 768, '4xl': 896, '5xl': 1024, '6xl': 1152, '7xl': 1280 };
/** Spacing scale steps that exist by default (× 4 px). */
const SPACE_STEPS = new Set([0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 16, 20, 24, 28, 32, 36, 40, 44, 48, 52, 56, 60, 64, 72, 80, 96]);
const SPACE_PREFIX = /^(p|px|py|pt|pr|pb|pl|ps|pe|m|mx|my|mt|mr|mb|ml|ms|me|gap|gap-x|gap-y|space-x|space-y)$/;

/**
 * Split a class into its variants, important flag and utility: 'md:hover:!p-[13px]'
 * → { variants: ['md', 'hover'], important: true, negative: false, base: 'p-[13px]' }.
 */
export function parseClass(name) {
  const parts = [];
  let depth = 0;
  let from = 0;
  for (let i = 0; i < name.length; i++) {
    if (name[i] === '[') depth++;
    else if (name[i] === ']') depth--;
    else if (name[i] === ':' && depth === 0) { parts.push(name.slice(from, i)); from = i + 1; }
  }
  let base = name.slice(from);
  let important = false;
  if (base.startsWith('!')) { important = true; base = base.slice(1); }
  if (base.endsWith('!')) { important = true; base = base.slice(0, -1); }
  let negative = false;
  if (base.startsWith('-')) { negative = true; base = base.slice(1); }
  return { variants: parts, important, negative, base };
}

const arbitrary = (s) => (s.startsWith('[') && s.endsWith(']') ? s.slice(1, -1).replace(/_/g, ' ') : null);

/** The colour a text-*, bg-*, border-* … utility sets, or null. */
export function utilityColor(base, kind) {
  const m = base.match(new RegExp(`^${kind}-(.+?)(?:/(\\d+|\\[[^\\]]+\\]))?$`));
  if (!m) return null;
  const opacity = m[2] !== undefined;
  const v = m[1];
  if (v === 'white') return { hex: '#ffffff', opacity, family: 'white' };
  if (v === 'black') return { hex: '#000000', opacity, family: 'black' };
  const named = v.match(/^([a-z]+)-(\d{2,3})$/);
  if (named && COLORS[named[1]]?.[named[2]]) return { hex: COLORS[named[1]][named[2]], opacity, family: named[1], step: Number(named[2]) };
  const arb = arbitrary(v);
  if (arb) {
    const c = readColor(arb.replace(/^color:/, ''));
    if (c) return { hex: c.hex, opacity: opacity || c.alpha < 1, arbitrary: arb, parsed: c };
  }
  return null;
}

/** The font size (px) a text-* utility sets, or null. */
export function utilityFontSize(base) {
  const m = base.match(/^text-(.+)$/);
  if (!m) return null;
  if (TEXT_SIZE[m[1]]) return { px: TEXT_SIZE[m[1]] };
  const arb = arbitrary(m[1]);
  if (!arb) return null;
  const px = arb.match(/^(?:length:)?(\d*\.?\d+)px$/);
  if (px) return { px: Number(px[1]), arbitrary: arb, unit: 'px' };
  const rem = arb.match(/^(?:length:)?(\d*\.?\d+)rem$/);
  if (rem) return { px: Number(rem[1]) * 16, arbitrary: arb, unit: 'rem' };
  return null;
}

/** A spacing utility: { prefix, px, arbitrary } for p-4, mt-[13px], gap-x-[18px]. */
export function utilitySpacing(base) {
  const m = base.match(/^([a-z]+(?:-[xy])?)-(.+)$/);
  if (!m || !SPACE_PREFIX.test(m[1])) return null;
  const arb = arbitrary(m[2]);
  if (arb) {
    const px = arb.match(/^(\d*\.?\d+)px$/);
    return px ? { prefix: m[1], px: Number(px[1]), arbitrary: arb } : null;
  }
  const step = Number(m[2]);
  return Number.isFinite(step) ? { prefix: m[1], px: step * 4 } : null;
}

/** The scale class for a px value, if the default scale has it: (p, 12) → 'p-3'. */
export function spacingClass(prefix, px) {
  const step = px / 4;
  return SPACE_STEPS.has(step) ? `${prefix}-${step}` : null;
}

/** A box dimension (h-*, w-*, size-*, min-h-*) in px, or null. */
export function utilitySize(base) {
  const m = base.match(/^(h|w|size|min-h|min-w)-(.+)$/);
  if (!m) return null;
  const arb = arbitrary(m[2]);
  if (arb) {
    const px = arb.match(/^(\d*\.?\d+)px$/);
    return px ? { dim: m[1], px: Number(px[1]) } : null;
  }
  const step = Number(m[2]);
  return Number.isFinite(step) ? { dim: m[1], px: step * 4 } : null;
}

/** leading-* as a ratio of the font size (null for fixed rem leading without a known size). */
export function utilityLeading(base, fontPx = 16) {
  const m = base.match(/^leading-(.+)$/);
  if (!m) return null;
  if (LEADING[m[1]] !== undefined) return LEADING[m[1]];
  const step = Number(m[1]);
  if (Number.isFinite(step)) return (step * 4) / fontPx;
  const arb = arbitrary(m[1]);
  if (arb && /^\d*\.?\d+$/.test(arb)) return Number(arb);
  if (arb && /px$/.test(arb)) return Number.parseFloat(arb) / fontPx;
  return null;
}

/** A max-w-* utility in px (prose is 65ch, about 520 px at 16 px), or null. */
export function utilityMaxWidth(base) {
  const m = base.match(/^max-w-(.+)$/);
  if (!m) return null;
  if (m[1] === 'prose') return { ch: 65 };
  if (m[1] === 'none' || m[1] === 'full') return { px: Infinity };
  if (MAX_W[m[1]]) return { px: MAX_W[m[1]] };
  const arb = arbitrary(m[1]);
  if (!arb) return null;
  const px = arb.match(/^(\d*\.?\d+)px$/);
  if (px) return { px: Number(px[1]) };
  const rem = arb.match(/^(\d*\.?\d+)rem$/);
  if (rem) return { px: Number(rem[1]) * 16 };
  const ch = arb.match(/^(\d*\.?\d+)ch$/);
  if (ch) return { ch: Number(ch[1]) };
  return null;
}

/** Does this class list look like Tailwind (or UnoCSS / Windi, which share the grammar)? */
export function looksLikeTailwind(tokens) {
  return tokens.some((t) => /^(?:[a-z-]+:)*-?(?:p|m|px|py|mt|mb|gap|text|bg|rounded|flex|grid|w|h|font|leading|tracking|shadow|border|transition|duration|ease|items|justify)-/.test(t.name) || /^(?:[a-z-]+:)*(flex|grid|hidden|block|inline-flex|transition|outline-none|sr-only)$/.test(t.name));
}
