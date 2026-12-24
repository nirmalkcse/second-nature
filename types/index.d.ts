// Type declarations for the second-nature-design package main (src/index.mjs). Node 20+.
import type { Colour, OKLCH, Spring, Point, PaletteCheck } from './common.js';
export type { Colour, OKLCH, Spring, Point, PaletteCheck, Controller } from './common.js';

/** The package version, e.g. "3.0.0-alpha.0". */
export const version: string;

/**
 * The error every function throws for a problem the caller can fix.
 * `code` is stable (EUSAGE, EENV, ENOSCRIPT, ENOFORMATS, ENOTEMPLATES, ENOBROWSER, …);
 * `exit` is the CLI exit status it maps to (2 usage, 3 environment); `hint` says what to do.
 */
export class SecondNatureError extends Error {
  constructor(message: string, options?: { code?: string; exit?: number; hint?: string });
  code: string;
  exit: number;
  hint: string;
}

/* ── colour ─────────────────────────────────────────────────────────────── */

/** Scales of twelve steps for light and dark, as "#rrggbb". Step 1 is the page, 12 high-contrast text. */
export interface HexScale {
  light: string[];
  dark: string[];
}

export interface Palette {
  /** The accent as "#rrggbb". */
  accent: string;
  /** The label colour on the solid accent (step 9) in each appearance: "#ffffff" or "#000000". */
  onAccent: { light: string; dark: string };
  /** neutral, accent and, unless status is false, success, warning and danger. */
  scales: Record<'neutral' | 'accent' | 'success' | 'warning' | 'danger' | string, HexScale>;
  checks: PaletteCheck[];
  /** true when every check passes or carries a design note. */
  ok: boolean;
  /** The palette as custom properties with light-dark(), ready to paste into :root. */
  css: string;
}

/**
 * A whole palette from one accent: a neutral scale tinted with the accent's hue, the accent scale
 * with the solid step set to the colour given, status scales, and the contrast checks that matter.
 * @param accent The brand colour.
 * @param options neutralChroma 0 to 0.1 (default 0.012; 0.004 to 0.02 is typical); status: include
 *   success, warning and danger (default true); prefix for the CSS names (default "sn").
 */
export function palette(accent?: Colour, options?: { neutralChroma?: number; status?: boolean; prefix?: string }): Palette;

/**
 * Twelve steps of one hue for light and dark, as hex. Give a colour (its hue and chroma are used)
 * or { hue, chroma }: hue in OKLCH degrees, chroma 0.01 for a tinted neutral, 0.12 to 0.2 for a brand colour.
 */
export function scale(input?: Colour | { hue?: number; chroma?: number }, options?: { solid?: { light?: number; dark?: number } }): HexScale;

/** WCAG 2 contrast ratio from 1 to 21. Body text needs 4.5, large text and interface parts 3. */
export function contrast(text: Colour, background: Colour): number;

/**
 * APCA lightness contrast Lc (about -108 to 106). Positive: dark text on light; negative: light on dark.
 * Rough guide: |Lc| 75 body text, 60 large text, 45 headlines and controls. Not part of WCAG 2.
 */
export function apca(text: Colour, background: Colour): number;

export type ContrastLevel = 'AAA' | 'AA' | 'AA large' | 'fails';

export interface ContrastCheck {
  text: string;
  background: string;
  /** WCAG 2 ratio, rounded to two decimals. */
  ratio: number;
  /** APCA Lc, rounded. */
  apca: number;
  level: ContrastLevel;
  /** text 4.5:1 (SC 1.4.3) · largeText 3:1 · ui 3:1 (SC 1.4.11) · aaa 7:1. */
  passes: { text: boolean; largeText: boolean; ui: boolean; aaa: boolean };
}

/** Everything about one text and background pair: ratio, APCA, the level reached, and which uses pass. */
export function checkContrast(text: Colour, background: Colour): ContrastCheck;

/** The WCAG 2 level a ratio reaches for text: AAA at 7, AA at 4.5, AA large at 3, else fails. */
export function contrastLevel(ratio: number): ContrastLevel;

/** Black or white (or the pair you give), whichever reads on `background`; 4.5:1 decides first, then APCA. */
export function onColor(background: Colour, options?: { dark?: string; light?: string; ratio?: number }): string;

/** `colour` moved in lightness only, away from `background`, until it reaches `ratio` (default 4.5). Hex. */
export function ensureContrast(colour: Colour, background: Colour, ratio?: number): string;

/** The colour schemes harmony() knows. */
export const SCHEMES: readonly ['monochrome', 'analogous', 'complementary', 'split-complementary', 'triadic', 'tetradic'];

/** The colours of a scheme from one colour, at the same lightness with chroma fitted to each hue. Hex; the first is yours. */
export function harmony(colour: Colour, scheme?: (typeof SCHEMES)[number]): string[];

/** Any readable colour as "#rrggbb". */
export function hex(colour: Colour): string;

/** Read a colour into OKLCH, or throw SecondNatureError (EUSAGE) naming the accepted forms. */
export function parseColour(colour: Colour, what?: string): OKLCH;

/** The raw colour module (assets/color.js): OKLCH objects in and out. Same as 'second-nature-design/color'. */
export const color: typeof import('./color.js');

/* ── tokens ─────────────────────────────────────────────────────────────── */

export type TokenFormat = 'dtcg' | 'resolver' | 'css' | 'tailwind' | 'swift' | 'android' | 'json' | 'scss' | 'less' | 'js' | 'ts' | 'react-native' | 'flutter' | 'compose' | 'style-dictionary' | 'tokens-studio';
/** The formats tokens() writes, read at load time from scripts/tokens.mjs (so it may hold formats newer than TokenFormat). */
export const TOKEN_FORMATS: readonly TokenFormat[];

interface TokenOptions {
  /** Name prefix for css, tailwind, swift and android. */
  prefix?: string;
  /** Include success, warning and danger (default true). */
  status?: boolean;
  /** dtcg: 'both' (one file, dark in $extensions), 'light' or 'dark' (core-spec files). */
  mode?: 'both' | 'light' | 'dark';
  /** dtcg: colour objects in sRGB (what Figma imports) instead of OKLCH. */
  srgb?: boolean;
  /** dtcg: colours as hex strings. */
  hex?: boolean;
  /** tokens-studio: $-prefixed DTCG keys. */
  dtcg?: boolean;
  /** compose: the Kotlin package name (default com.example.ui.theme). */
  packageName?: string;
}
/**
 * Design tokens from one accent colour, in the format a platform reads. The semantic layer (page,
 * surface, text, border, accent, on-accent, status) is the same in every format.
 * Text formats return a string; dtcg, resolver and json return an object.
 */
export function tokens(accent: Colour, options: TokenOptions & { format: 'css' | 'tailwind' | 'swift' | 'android' | 'scss' | 'less' | 'js' | 'ts' | 'react-native' | 'flutter' | 'compose' }): string;
export function tokens(accent: Colour | undefined, options: TokenOptions & { format: 'dtcg' | 'resolver' | 'json' | 'tokens-studio' | 'style-dictionary' }): Record<string, any>;
export function tokens(accent: Colour | undefined, options?: TokenOptions & { format?: TokenFormat | string }): string | Record<string, any>;

/** This library's non-colour scales as DTCG tokens: space, radius and type as dimensions; motion as durations, cubic-bezier easings and springs. */
export function scaleTokens(kind: 'space' | 'radius' | 'type' | 'motion'): Record<string, any>;

/* ── motion ─────────────────────────────────────────────────────────────── */

export type SpringPreset = 'micro' | 'swift' | 'smooth' | 'snappy' | 'bouncy' | 'release' | 'interactive';

export interface SpringInfo extends Spring {
  /** Milliseconds until it stays within 0.1% of the target. */
  settleMs: number;
  /** Percent past the target at the peak; 0 for bounce 0. */
  overshoot: number;
  /** The spring baked into a CSS linear() easing, with the duration to pair it with. */
  css: { easing: string; durationMs: number };
}

/**
 * A spring, described the way it is tuned. Accepts a preset name, a duration in seconds (0.05 to 5)
 * with a bounce (-1 to 1; 0 is no overshoot, 0.15 to 0.3 after a gesture), { duration, bounce }, or
 * { stiffness, damping, mass }.
 */
export function spring(preset: SpringPreset): SpringInfo;
export function spring(duration?: number, bounce?: number): SpringInfo;
export function spring(options: { duration?: number; bounce?: number } | { stiffness: number; damping?: number; mass?: number }): SpringInfo;

/** A spring as a CSS transition: value is "442ms linear(…)". Takes what spring() takes, or a Spring. */
export function springCSS(input?: SpringPreset | number | Spring | { duration?: number; bounce?: number }, bounce?: number): { easing: string; durationMs: number; value: string };

/** The spring's position sampled `count` times (default 120) from 0 to its settle time; t in seconds. */
export function springCurve(input: SpringPreset | number | Spring, options?: { count?: number }): { t: number; value: number }[];

/**
 * Rubber-band resistance: how far content shows when dragged `overshoot` px past an edge of a
 * `dimension` px container. Follows less the further it is pulled; never reaches `dimension`.
 * @param coefficient 0.55 is the classic scroll-view feel.
 */
export function rubberBand(overshoot: number, dimension: number, coefficient?: number): number;

/** `value` clamped to [min, max], following 1:1 inside and with rubber-band resistance outside. */
export function rubberBandClamp(value: number, min: number, max: number, dimension?: number, coefficient?: number): number;

/**
 * How far momentum carries something released at `velocity` (units per second). Decide where a
 * flick lands from this, not from where the finger lifted.
 * @param decelerationRate Fraction of velocity kept per millisecond: 0.998 normal, 0.99 a tighter stop.
 */
export function momentum(velocity: number, decelerationRate?: number): number;

/** Commit on intent: (distance + lookahead × velocity) ÷ track. Commit at 0.5 (harmless) to 0.85 (consequential). */
export function projectedProgress(distance: number, velocity: number, track: number, lookahead?: number): number;

/** The value in `points` nearest `value`: pick a snap point from a projected landing. */
export function nearest(points: number[], value: number): number;

/** The named springs from assets/physics.js. */
export const SPRINGS: Readonly<Record<SpringPreset, Spring>>;

/** The raw physics module (assets/physics.js). Same as 'second-nature-design/physics'. */
export const physics: typeof import('./physics.js');

/* ── geometry ───────────────────────────────────────────────────────────── */

/** Geometry generators: superformula, rounded polygons, stars, blobs, phyllotaxis, grids, Truchet, waves, spirals, morphs. */
export const shapes: typeof import('./shapes.js');
/** The raw squircle module (assets/squircle.js). */
export const squircles: typeof import('./squircle.js');

/**
 * SVG path data for a width × height rectangle (px) with continuous corners of `radius` px.
 * @param smoothing 0 is a circular corner; 0.6 (default) is close to the iOS corner.
 */
export function squircle(width: number, height: number, radius: number, smoothing?: number): string;

/** The radius for a shape nested `gap` px inside one of `outer` px: outer − gap, never below `minimum`. */
export function concentric(outer: number, gap: number, minimum?: number): number;

/* ── directions, presets, themes ────────────────────────────────────────── */

/** One aesthetic direction from assets/directions.json: type, colour seed, shape, space, layout, motion, signatures, clichés and token overrides. */
export interface Direction {
  id: string;
  name: string;
  kind: string;
  inOneLine: string;
  feelsLike: string[];
  suits: string;
  avoidFor: string;
  type: Record<string, any>;
  colour: { seed: string; neutralChroma: number; mode: string; posture: string };
  shape: Record<string, string>;
  space: Record<string, string>;
  layout: { grid: string; alignment: string; moves: string[] };
  motion: { spring: string; duration: number; bounce: number; character: string };
  imagery: string;
  signature: string[];
  cliches: string;
  tokens: Record<string, string>;
}

/** Every direction, in catalogue order. */
export function directions(): Direction[];
/** One direction by id; throws with a suggestion for an unknown id. */
export function direction(id: string): Direction;
/** `count` directions (default 3) that differ in kind. Same seed, same hand; the default seed is today (YYYYMMDD). */
export function deal(options?: { seed?: number; avoid?: string[]; count?: number }): Direction[];
/** One direction as a :root block: palette from its seed, its token overrides and font stacks. Load after tokens.css. */
export function directionCSS(id: string): string;
/** Today's date as an integer seed, e.g. 20261203. */
export function dateSeed(date?: Date): number;

export type PresetName = 'calm' | 'precise' | 'editorial' | 'playful' | 'luxury' | 'utility';

export interface Preset {
  id: PresetName | string;
  name: string;
  inOneLine: string;
  /** The direction it is based on. */
  direction: string;
  accent: string;
  accentHex: string;
  accentStrategy: string;
  neutralChroma: number;
  type: { pairing: string; display: string; text: string; mono?: string };
  radius: string;
  density: string;
  spring: { preset: SpringPreset; duration: number; bounce: number; settleMs: number; css: { easing: string; durationMs: number } };
  motion: string;
  /** Why these choices, with the part of the library they come from. */
  rationale: string;
  /** --sn-* overrides, including --sn-spring and --sn-spring-duration. */
  tokens: Record<string, string>;
}

/** The preset names. */
export function presets(): PresetName[];
/** One preset, with its spring resolved. Throws for an unknown name, suggesting the nearest. */
export function preset(name: PresetName | string): Preset;

/**
 * A theme stylesheet for loading after tokens.css: a palette (from `accent`, else the direction's
 * seed, else the preset's accent), then the direction's overrides and fonts, then the preset's.
 */
export function theme(options: { accent?: Colour; direction?: string; preset?: PresetName | string }): string;

/** What `sn init` would write: tokens.css, base.css, kit.css, any extras, and theme.css. Writes nothing. */
export function initPlan(options: { dir?: string; with?: ('micro' | 'keywords' | 'calendar' | 'scroll')[]; accent?: Colour; direction?: string; preset?: string }): { dir: string; items: ({ path: string; from: string } | { path: string; content: string })[] };

/* ── effort and marks ───────────────────────────────────────────────────── */

export interface KLMResult {
  /** Predicted time in seconds for practised, error-free use. */
  seconds: number;
  /** Physical actions (thinking and waiting excluded). */
  actions: number;
  /** Seconds per operator letter. */
  totals: Record<string, number>;
}

/** Effort models from scripts/effort.mjs. Trust comparisons between designs, not absolute times. */
export const effort: {
  /** Keystroke-Level Model. Operators: K key 0.20 s, P point 1.10, B click 0.20, H reach 0.40, M think 1.35, T tap 0.45, S scroll 0.70, W<n> wait n s; repeat with *n. */
  klm(sequence: string): KLMResult;
  /** Fitts's law, Shannon form: seconds to hit a target `width` px wide `distance` px away; bits is the index of difficulty. */
  fitts(distance: number, width: number, constants?: { a?: number; b?: number }): { seconds: number; bits: number };
  /** Hick–Hyman law: seconds to choose among `options` familiar, equally likely choices. */
  hick(options: number, constants?: { a?: number; b?: number }): { seconds: number; bits: number };
  /** Steering law: seconds to move through a tunnel `length` px long and `width` px wide. */
  steer(length: number, width: number, constants?: { a?: number; b?: number }): { seconds: number; index: number };
};

/** Logo and icon helpers from scripts/mark.mjs. */
export const mark: {
  /** Keyline proportions as fractions of the canvas. */
  KEYLINES: Readonly<Record<string, number>>;
  /** A construction grid as SVG: 1024 canvas, or the 24-unit interface icon grid with icon: true. */
  gridSVG(options?: { size?: number; icon?: boolean }): string;
  /** Check SVG source against the authoring rules. */
  checkSVG(source: string): { level: 'fail' | 'warn' | 'ok'; message: string }[];
  /** The icon markup and manifest a site needs, as text. */
  KIT: string;
};

/* ── formats ────────────────────────────────────────────────────────────── */

/** One entry of assets/formats.json. Sizes are width × height in `unit` (mm, in or px). */
export interface FormatEntry {
  id: string;
  name: string;
  group: string;
  medium: string;
  width: number;
  height: number | null;
  unit: 'mm' | 'in' | 'px';
  aspect?: string;
  bleed: number | { top: number; right: number; bottom: number; left: number } | null;
  safe: number | { top: number; right: number; bottom: number; left: number } | null;
  dpi?: number;
  ppi?: number;
  colour?: string;
  file?: string;
  notes?: string;
  source: string;
  checked: string;
  /** documented, reported, convention or varies: how far to trust the numbers. */
  status: string;
  aka?: string[];
  [field: string]: unknown;
}

/** Every format entry. Throws ENOFORMATS when this copy has no formats.json. */
export function formats(): FormatEntry[];
/** Look up a format by id or search words ("a4", "instagram story", "1080x1920"). */
export function format(query: string): Promise<{ entry: FormatEntry; others: FormatEntry[] }>;
/** Formats in one group (print-paper, business-card, social, video, …), or all. */
export function formatList(group?: string): Promise<FormatEntry[]>;
/** The entry with size, bleed and safe area in mm, in, px or pt. px uses dpi (default: the entry's, else 300 for print, 96 for px). */
export function convertFormat(query: string, unit: 'mm' | 'in' | 'px' | 'pt', options?: { dpi?: number }): Promise<FormatEntry & { convertedAt: number }>;
/** An exact-size canvas: SVG (with bleed and labelled guides when asked) or a CSS @page stylesheet for print sizes. */
export function canvas(query: string, options?: { as?: 'svg' | 'css'; bleed?: boolean; guides?: boolean }): Promise<string>;
/** A format's page size for CSS @page, e.g. { css: '210mm 297mm' }. */
export function pageSize(query: string): Promise<{ id: string; width: number; height: number; unit: string; css: string; bleed: FormatEntry['bleed']; safe: FormatEntry['safe'] }>;

/* ── templates ──────────────────────────────────────────────────────────── */

export interface TemplateInfo {
  /** Path under templates/ without extension, e.g. "print/business-card". */
  id: string;
  file: string;
  path: string;
  kind: string;
  title: string;
  /** Whether it has an EDIT HERE block that fillTemplate() can fill. */
  editable: boolean;
}
export interface TemplateField {
  /** Where it lives: SETTINGS, TEXT, css (a :root custom property) or placeholder. */
  in: string;
  value: string | string[] | number | boolean;
  note?: string;
  /** Allowed values, when the template lists them. */
  options?: string[];
}
/** Every template in this copy. */
export function templates(): TemplateInfo[];
/** The fields a template takes, with their current values. */
export function templateFields(name: string): { template: string; fields: Record<string, TemplateField> };
/**
 * Fill a template's editable block. Unknown field names throw (a typo never passes silently);
 * a list field takes an array or "line one|line two". Returns the filled HTML; writes nothing.
 */
export function fillTemplate(name: string, values?: Record<string, string | string[]>): { template: string; file: string; html: string; applied: string[] };

/* ── render ─────────────────────────────────────────────────────────────── */

export interface RenderOptions {
  as?: 'pdf' | 'png';
  /** Output path; default beside the input with the new extension. */
  out?: string;
  /** PNG viewport in CSS px (16 to 16384); default 1200 × 800. */
  width?: number;
  height?: number;
  /** PNG device scale factor, above 0 and at most 4. */
  scale?: number;
  /** Query parameters for the page, e.g. { format: 'us', output: 'marks' } for a template. */
  params?: Record<string, string | number>;
  timeoutMs?: number;
}
/** The first Chrome, Edge, Chromium or Brave installed here (SN_BROWSER or CHROME_PATH win), or null. Never downloads. */
export function findBrowser(): { name: string; path: string; from: string } | null;
/** What render() would run, without running it. Throws ENOBROWSER when no browser is installed. */
export function renderPlan(file: string, options?: RenderOptions): { browser: { name: string; path: string }; args: string[]; out: string; url: string; as: 'pdf' | 'png' };
/** Render HTML or SVG to PDF or PNG with the local browser, headless, in a throwaway profile. Overwrites `out`. */
export function render(file: string, options?: RenderOptions): Promise<{ out: string; bytes: number; ms: number; browser: string }>;

/* ── the library ────────────────────────────────────────────────────────── */

export interface LibraryResult {
  /** Path under skills/second-nature/, e.g. "references/color.md". */
  path: string;
  title: string;
  /** The file's one-line purpose. */
  purpose: string;
  score: number;
  /** Headings that matched. */
  sections: string[];
}
/** Rank the reference library for a few words; best first. */
export function library(query: string, options?: { limit?: number }): LibraryResult[];

export interface PrincipleEntry {
  name: string;
  file: string;
  anchor: string;
  /** Evidence grade: A measured and replicated, B narrow or contested, C a maxim, D folklore or disproved. */
  grade: 'A' | 'B' | 'C' | 'D' | null;
  fields: { inOneLine?: string; origin?: string; evidence?: string; useItTo?: string; misuse?: string; see?: string };
  text: string;
}
/** Every principle in the encyclopedia, A to Z. */
export function principles(): PrincipleEntry[];
/** One principle by name (exact, prefix, contains, then nearest spelling). Throws with a suggestion. */
export function principle(name: string): PrincipleEntry & { alternatives: string[] };

export type Medium = 'identity' | 'poster' | 'editorial' | 'deck' | 'social' | 'packaging' | 'sign' | 'interface' | 'motion' | 'data';
/** The acceptance rubric for a medium from references/rubrics.md, with the criteria every piece shares. */
export function rubric(medium: Medium | string): { medium: Medium; title: string; text: string; shared: string | null; file: string };
/** Guess the medium of a file from its name, or null. */
export function mediumFromFile(file: string): Medium | null;

/* ── concepts, the gate, proof ──────────────────────────────────────────── */

export type Reach = 'finer' | 'ours' | 'memorable';
export interface Palette { id: string; name: string; theme: string; mode: 'light' | 'dark'; subject: string; ground: string; ink: string; main: string; support: string; accent: string }
export interface ConceptPart { id: string; name: string; how: string; [field: string]: any }
export interface Concept { letter: string; structure?: ConceptPart; type?: ConceptPart; colour?: ConceptPart; image?: ConceptPart; rhythm?: ConceptPart; mechanism?: ConceptPart; palettes?: Omit<Palette, 'theme'>[] }
/** Questions, the typical version, dealt concepts, component recasts and the board to choose from. */
export const concepts: {
  questions(medium?: string, options?: { redesign?: boolean }): { medium: string; redesign: boolean; round1: Record<string, any>[]; round2: Record<string, any>[] };
  typical(medium?: string): { medium: string; choices: string[] };
  deal(medium?: string, options?: { subject?: string; reach?: Reach; feel?: string[]; brand?: string | null; keep?: string[]; round?: number; count?: number; recent?: Record<string, string>[] }): { medium: string; subject: string; reach: Reach; round: number; change: number; kept: string[]; hand: Concept[] };
  recast(component?: string): Record<string, any>;
  /** One HTML page showing two to four sketches side by side. `from` is the folder it will be saved in. */
  board(files: string[], options?: { title?: string; from?: string; names?: string[] }): string;
};
export interface Idea { idea: string; from: string; chance: number }
/** Ideas past the first: the wording to ask with, the draw, and the worn looks it drops. */
export const widen: {
  prompt(what: string, options: { subject: string; k?: number; cap?: number }): string;
  draw(ideas: Idea[], options?: { n?: number; cap?: number; seed?: number; past?: string[]; first?: boolean }): { drawn: Idea[]; spare: Idea[]; dropped: { idea: string; because: string }[]; first: string | null };
  worn: readonly { name: string; order: 1 | 2; test: RegExp }[];
};
export interface PageView { name: string; width: number; height: number; facts: Record<string, any> }
/** Open a file or an address in an installed Chromium browser and return what is drawn, at desk and phone size. Rejects with code ENOBROWSER when there is none. */
export function measurePage(target: string, options?: { views?: { name: string; width: number; height: number }[]; shots?: string | null; screens?: number; timeoutMs?: number }): Promise<{ target: string; browser: string; views: PageView[]; shots: Record<string, string> }>;
/** How typical a drawn page is: 0 its own, 100 typical, with the choices that make it so. */
export function distinct(target: string, options?: Record<string, any>): Promise<{ score: number; band: string; found: { id: string; what: string; ask: string; weight: number }[]; [field: string]: any }>;
export interface GateResult { target: string; status: 'through' | 'needs eyes' | 'stopped'; door: 'floor' | 'sameness' | 'judgement' | null; sameness: number; limit: number; round: number; checks: { id: string; ok: boolean; stop: boolean; said: string }[]; found: Record<string, any>[]; judged?: { ok: boolean; mean: number; weakest: { id: string; score: number; because: string } } }
/** Doors one and two for each page; with `blind`, also a folder of numbered screenshots for a judge. */
export function gate(targets: string[], options?: { reach?: Reach; kind?: 'page' | 'tool' | 'poster'; blind?: string | null; film?: boolean; press?: string | null }): Promise<{ reach: Reach; kind: string; limit: number; results: GateResult[]; blind?: string; key?: string }>;
/** Door three: a judge's answers against the key gate() wrote. `void` says why a judge was set aside. */
export function settle(verdicts: Record<string, Record<string, { because: string; score: number }>>, key: Record<string, any>): { results: GateResult[]; void?: string; control?: number; [field: string]: any };
/** What changed between two versions of a page, measured. With `out`, writes a page showing both. */
export function proof(before: string, after: string, options?: { out?: string | null; title?: string }): Promise<{ rows: { group: string; name: string; before: number; after: number; unit: string; better: boolean | null }[]; better: number; worse: number; note: string; out: string | null; [field: string]: any }>;
export interface Check { id: string; ok: boolean; stop: boolean; said: string }
export interface Take { ms: number; beats: number[]; calls: number; script: number; draws: number; triangles: number }
/** Films a page in an installed browser: frames while scrolling, under the pointer and after a press, whether it rests, and what it shows people who asked for less motion. `out` saves a strip of frames. */
export function film(target: string, options?: { press?: string | null; phone?: boolean; out?: string | null; seconds?: number; timeoutMs?: number }): Promise<{ ok: boolean; checks: Check[]; found: { id: string; weight: number; what: string; ask: string }[]; typical: number; scroll?: Take; pointer?: Take; press?: Take; strip?: string; [field: string]: any }>;
/* ── the loop: start, look, fix, judge, measure ─────────────────────────── */

export type DesignKind = 'page' | 'app' | 'tool' | 'poster' | 'banner' | 'social' | 'slide' | 'document' | 'pack' | 'game' | 'mark' | 'still';
export interface Card { id: string; name: string; kind: 'element' | 'medium'; for: string; words: string[]; decide: { ask: string; pick: string }[]; stops: { fault: string; seen: string }[]; [field: string]: any }
export interface Beginning { task: string; read?: Reading; lead: string | null; others: string[]; parts: string[]; lane: 'in' | 'out' | null; because: string[]; named?: boolean; unsure: string | boolean; size: Record<string, any> | null; known: { lock: Record<string, any> | null; lessons: string[]; brand: string | null }; ask: { ask: string; else: string }[]; pack: Card | null; [field: string]: any }
/** Where to begin with a request: the kind of work, the lane, the size, what is already decided and the card to work from. */
export function start(request: string, options?: { dir?: string; as?: string | null; meant?: string }): Beginning;
/** One thing read from a request: a feeling, a reader, something pointed at, a colour, a part or a named look. `named` when the reader said it and not the words. */
export interface Meant { id: string; kind: 'feel' | 'reader' | 'like' | 'colour' | 'hue' | 'part' | 'style'; called: string; way: 'want' | 'away'; much: 'little' | 'lot' | null; strength: 1 | 2 | 3; named?: boolean }
/** What `start` understood of a vague request, in `Beginning.read`. `read` lists slips of spelling as [as said, as read]. */
export interface Reading { text: string; read: [string, string][]; feel: Meant[]; away: Meant[]; readers: Meant[]; like: Meant[]; styles: Meant[]; parts: Meant[]; points: string[]; colour: Meant[]; keep: string[]; not: string[]; far: { how: 'small' | 'large' | null; said: string }; torn: [Meant, Meant][]; own: string[]; named: boolean }
/** One card for each part of design and each kind of work. `dir` is the project whose own cards join in. */
export const cards: {
  get(id: string, options?: { dir?: string }): Card;
  list(options?: { kind?: 'element' | 'medium' | null; dir?: string }): { id: string; name: string; kind: string; for: string; [field: string]: any }[];
  text(card: Card, options?: { part?: 'card' | 'levels' | 'measure' | 'all' }): string;
  faults(card: Card, options?: Record<string, any>): string[];
  blank(id: string, kind?: 'element' | 'medium'): Card;
};
export interface LookCheck { id: string; ok: boolean; stop: boolean; said: string; value?: number }
export interface Look { target: string; kind: DesignKind; width: number; height: number; live: boolean; stopped: boolean; checks: LookCheck[]; facts: { first: string | null; second: string | null; [field: string]: any }; next: { verdict: 'move' | 'rebuild'; id: string; name: string; move: string; because: string[]; keep?: string[] } | null; [field: string]: any }
/** Look at designs as if from across the room: what is seen first, what is wrong, and the one repair to make now. Rejects with code ENOBROWSER when there is no browser. */
export function look(targets: string | string[], options?: { kind?: DesignKind; size?: [number, number] | null; full?: boolean; only?: string | null; media?: string | null; dark?: boolean; screen?: number; stops?: Record<string, any> | null; done?: string[]; sheets?: boolean }): Promise<Look[]>;
export interface Rung { id: string; order: number; name: string; signs: string[]; see: string[]; why: string; move: Record<string, string>; test: string; overdone: string; skip: string; [field: string]: any }
/** The ladder of repairs: list, search in plain words, and the next move for a look. */
export const repairs: {
  list(options?: { medium?: string }): Rung[]; get(id: string | number): Rung;
  search(words: string, options?: { medium?: string; count?: number }): Record<string, any>[];
  next(look: Look, options?: { medium?: string; done?: string[] }): { verdict: 'nothing' | 'move' | 'rebuild'; rung?: Rung; because?: string[]; rest: string[]; [field: string]: any };
};
/** The Design Judgement Scale: levels, places with their width, blind folders and what the answers mean. */
export const judgement: {
  levels: readonly Record<string, any>[]; faults: readonly { id: string; [field: string]: any }[];
  level(place: number): Record<string, any>;
  fit(results: any[], options?: Record<string, any>): Record<string, { place: number; low: number; high: number; [field: string]: any }>;
  prepare(targets: string[], options?: { kind?: DesignKind | 'card'; brief?: string; refs?: string | null; out?: string; rounds?: number; only?: string | null; media?: string | null; dark?: boolean }): Promise<{ dir: string; key: string; pairs: number; [field: string]: any }>;
  settle(answers: Record<string, any>[], key: Record<string, any>): { designs: Record<string, any>[]; top: string[]; [field: string]: any };
  ballot(key: Record<string, any>, options?: Record<string, any>): Promise<string>;
};
export interface Share { x: number; n: number; share: number; low: number; high: number }
/** Did it work? Shares, differences, preferences and times with their widths, and how many people to ask. */
export const measure: {
  plan(card: string, options?: { dir?: string }): string;
  share(yes: number, asked: number): Share;
  versus(first: [number, number], second: [number, number]): { a: Share; b: Share; diff: number; low: number; high: number; sure: 'first' | 'second' | null };
  prefer(yes: number, asked: number): Record<string, any>;
  times(first: number[], second?: number[] | null): Record<string, any>;
  sus(rows: number[][]): Record<string, any>;
  need(options: { margin?: number; from?: number; to?: number; split?: number; p?: number }): { people: number; [field: string]: any };
};
export interface TryFinding { rule: string; level: 'must' | 'should'; where: string; say: string; fix: string }
/** Use a page: every control, state and width, the keyboard, a server that does not answer. Only files and addresses of this machine. */
export function attempt(target: string, options?: { phone?: boolean; presses?: number; quick?: boolean; sheet?: string | null; flow?: Record<string, any> | null; budget?: number }): Promise<{ target: string; browser: string; at: number; controls: number; presses: number; states: string[]; widths: [number, number, number]; tabs: number; dark: boolean; cut: boolean; stopped: string[]; findings: TryFinding[]; sheet: string | null; seconds: number }>;
/** The one thing to do now, and whether the last change made it better. Keeps versions in .second-nature/next. */
export function nextStep(target: string, options?: { kind?: string; quick?: boolean; flow?: Record<string, any> | null; dir?: string }): Promise<{ e: Record<string, any>; list: { group: string; id: string; say: string; fix: string; where: string }[]; version: number; change: Record<string, any> | null; asks: string[]; verdict: 'DOES NOT WORK' | 'CANNOT BE READ' | 'WRONG ORDER' | 'SHOW' }>;
export interface PlanFinding { rule: string; level: 'must' | 'should'; at: string; say: string; why: string }
export interface FlowReport { id: string; states: number; places: number; steps: number; findings: PlanFinding[]; allowed: (PlanFinding & { reason: string })[]; cut: boolean }
export interface FlowStep { event: string; do: string; given: string[]; then: { states: string[]; sees: string[] } }
/** A flow as data (see 'second-nature-design/machine'): what is wrong with it, the walks that test it, a table, a diagram and a page of its states. */
export const flows: {
  check(definition: Record<string, any>, options?: { limit?: number }): FlowReport;
  paths(definition: Record<string, any>, options?: { sneak?: boolean; longest?: number; limit?: number }): { id: string; arrows: number; steps: number; walks: { start: { states: string[]; sees: string[] }; steps: FlowStep[] }[]; sneak?: { at: { states: string[]; sees: string[] }; by: string[]; send: string[] }[] };
  gaps(definition: Record<string, any>): { id: string; events: string[]; rows: { state: string; cells: string[] }[]; holes: number };
  draw(definition: Record<string, any>): string; sheet(definition: Record<string, any>): string;
  kinds(): { id: string; for: string }[]; kind(id: string): Record<string, any>;
  rules: Record<string, { level: 'must' | 'should'; why: string }>;
};
export interface PlanShape { waves: string[][]; total: number; longest: number; path: string[]; writers: number; time: number; gain: number; best: number; most: number; one: boolean }
/** A large application in parts: a plan to start from, its faults and its gain, where it stands, and a brief for each part. */
export const chains: {
  starter(name: string, tasks: string[]): Record<string, any>;
  check(plan: Record<string, any>, options?: { dir?: string; known?: Set<string> | null }): { findings: PlanFinding[]; shape: PlanShape | null };
  shape(plan: Record<string, any>, options?: { writers?: number }): PlanShape | null;
  status(plan: Record<string, any>, done?: Record<string, any>, options?: { dir?: string }): { id: string; state: 'done' | 'stale' | 'ready' | 'waiting'; can?: boolean; why?: string; blocked?: string[] }[];
  brief(plan: Record<string, any>, chain: string, options?: { dir?: string; file?: string }): string;
  decisions(contract: Record<string, any>): { things: number; open: { thing: string; key: string; ask: string; why: string }[] };
  rules: Record<string, { level: 'must' | 'should'; why: string }>;
};
export interface Owned { kind: string; state: 'ok' | 'ask' | 'stop'; licence?: string | null; why?: string; [field: string]: any }
/** Whose each font, picture and icon is: read from the files and from RIGHTS.md. */
export const rights: {
  scan(path: string, options?: { today?: string; most?: number }): { root: string; items: (Owned & { file: string })[]; links: { host: string; files: string[] }[]; cut: boolean; [field: string]: any };
  font(file: Uint8Array): Owned; picture(file: Uint8Array, name?: string): Owned; svg(source: string, name?: string): Owned;
  table(result: Record<string, any>, before?: string): string;
};
export interface Finding { id: string; level?: string; harm?: string; said?: string; say?: string; fix?: string; [field: string]: any }
/** One brand file: read it, check it, build themes and a guide from it, and look for the old look elsewhere. */
export const brand: {
  load(path: string): { raw: Record<string, any>; dir: string; file: string; lines: Record<string, any> };
  complete(raw: Record<string, any>): Record<string, any>;
  check(loaded: { raw: Record<string, any>; dir?: string; lines?: Record<string, any> }, options?: Record<string, any>): { findings: Finding[]; [field: string]: any };
  outputs(brand: Record<string, any>, options?: Record<string, any>): { files: any; notes: any };
  scan(targets: string[], loaded: { raw: Record<string, any>; dir?: string; file?: string }, options?: Record<string, any>): Promise<Record<string, any>>;
  theme(colour: string | Record<string, any>, options?: { brand?: Record<string, any> | null; name?: string }): { name: string; hex: string; themes: Record<string, any>; [field: string]: any };
};
/** PDF files: what is wrong with one for its use, mending what can be mended, and printing a page to one. */
export const pdf: {
  check(file: Uint8Array, options?: { uses?: any }): Finding[];
  mend(file: Uint8Array, options?: { title?: string; lang?: string; trim?: any; outline?: boolean }): Record<string, any>;
  print(target: string, options?: { paper?: any; outline?: boolean; title?: string; lang?: string; timeoutMs?: number }): Promise<Record<string, any>>;
};
/** Signs and banners: a spec from size, distance and speed, and the letters, resolution and seams that follow from it. */
export const signs: { spec(options: { size: string; distance?: string | number; [field: string]: any }): Record<string, any>; plan(spec: Record<string, any>): Record<string, any> };
/** What goes wrong with an HTML e-mail in real inboxes. */
export const mail: {
  check(html: string, options?: { text?: string | null; subject?: string | null; service?: boolean; dir?: string | null }): { findings: Finding[]; holds: string[]; [field: string]: any };
  clients(query?: string): { clients: Record<string, any>[]; features: Record<string, any>[] };
};
/** Panels and windows inside other programs: the facts of each host, and a check in its sizes and themes. */
export const hosts: { list(): Record<string, any>[]; find(name: string, hosts: Record<string, any>[]): Record<string, any>; check(target: string, options?: { host?: string; states?: any; timeoutMs?: number }): Promise<Record<string, any>> };
/** Icons: open sets by words, the picture people expect for an idea, a check that a folder is one family, and the files an app needs. */
export const icons: { sets(words?: string): Record<string, any>[]; ideas(word: string): { hits: Record<string, any>[]; [field: string]: any }; check(files: any, options?: { at?: number }): Record<string, any>; kit(options: { mark: string; small?: string | null; name?: string; ground?: string | null; dark?: string | null }): any };
/** Hard parts of pages and apps with every state worked out. */
export const snippets: { list(): Record<string, any>[]; find(wish: string, options?: { group?: string | null }): Record<string, any>[]; get(id: string): Record<string, any>; parts(snippet: Record<string, any>, options?: { set?: Record<string, any> }): Record<string, any> };
/** What a writing system needs from a page. */
export const writingSystems: { list(): Record<string, any>[]; find(query: string): Record<string, any> };
/** Many designs, cheapest check first, nothing measured twice. */
export function checkMany(targets: string[], options?: { stages?: string[] | null; reach?: Reach; kind?: 'page' | 'tool' | 'poster'; jobs?: number | null; budget?: number | null; firstGood?: number | null; fresh?: boolean; dir?: string }): Promise<{ results: { name: string; status: string; stops: LookCheck[]; looks: LookCheck[]; [field: string]: any }[]; [field: string]: any }>;

export interface MotionPiece { id: string; family: string; name: string; seen: string; from: string; how: string; ours: string | null; cost: 'low' | 'medium' | 'high'; fits: string[]; still: string }
export interface MotionCase { id: string; name: string; words: string[]; lead: string; support: string[]; tempo: string; never: string; budget: string }
/** Choosing how something moves: pieces, kinds of work, a dealt set, and a curve from what it should feel like. */
export const motion: {
  pieces: MotionPiece[]; cases: MotionCase[]; families: { id: string; name: string; say: string }[];
  find(words: string, options?: { cost?: 'low' | 'medium' | 'high' | null; family?: string | null; limit?: number }): MotionPiece[];
  for(words: string): MotionCase | null;
  /** A lead that is not the expected one, a handoff, something to handle and a way to wait. Same subject and seed, same set. */
  deal(kind: string, options?: { subject?: string; seed?: number }): { kind: string; name: string; subject: string; lead: MotionPiece; handoff: MotionPiece; touch: MotionPiece; wait: MotionPiece; tempo: string; never: string; budget: string; usual: MotionPiece };
  /** `overshoot` and `anticipate` in percent. `ms` in the result is the whole curve, settling included. */
  ease(options?: { ms?: number; overshoot?: number; anticipate?: number }): { css: string; ms: number; overshoot: number; peakAt: number };
};
export interface LogoFinding { level: 'fail' | 'warn' | 'note' | 'ok'; id: string; say: string; fix?: string }
export interface LogoReport { passes: boolean; found: LogoFinding[]; kind: 'symbol' | 'wordmark'; box: number[]; parts: number; holes: number; anchors: number; smallest: number | null; weight: number; usual: { id: string; name: string; score: number; how: string }[]; [field: string]: any }
export interface LogoWord { text: string; font: string; d: string; letters: { char: string; x: number; d: string }[]; gaps: ({ pair: string; white: number; kern: number } | null)[]; box: number[]; [field: string]: any }
/** Logos from the first idea to the files. Shapes to draw with are in 'second-nature-design/logo'. SVG goes in and out as text. */
export const logo: {
  kinds: Record<string, any>[]; moves: Record<string, any>[]; fields: Record<string, any>[]; usual: { id: string; name: string; used: string }[];
  /** Five starting points of different kinds; the last goes further than was asked. Same words and seed, same five. */
  deal(field: string, options?: { name?: string; subject?: string; seed?: number }): { field: Record<string, any>; cards: { kind: Record<string, any>; move: Record<string, any>; look: string; letters: string | null; stretch: boolean }[]; [field: string]: any };
  /** What the letters of a name offer. */
  study(name: string): { name: string; length: number; initials: string; kinds: string[]; finds: { say: string; move: string; letters: string }[]; trouble: string[]; [field: string]: any };
  cross(words: string[], name?: string): [string, string, number][];
  /** Runs a drawing file whose default export takes the shapes and returns one. */
  draw(file: string, options?: { title?: string; fill?: string }): Promise<string>;
  openFont(file: Uint8Array, options?: { axes?: Record<string, number> }): Record<string, any>;
  setWord(font: Record<string, any>, text: string, options?: { size?: number; track?: number; even?: number; nudge?: Record<number, number>; kern?: boolean }): LogoWord;
  setLines(font: Record<string, any>, text: string, options?: { lead?: number; align?: 'start' | 'middle'; [field: string]: any }): LogoWord;
  tidyWord(word: LogoWord, options?: { stencil?: number }): LogoWord & { joined: number; bridged: number };
  wordSVG(word: LogoWord, options?: { title?: string }): string;
  measure(svg: string, options?: { rivals?: { name: string; source: string }[]; small?: number }): LogoReport;
  lockup(symbol: string, name: string, options?: { form?: 'beside' | 'stacked'; ratio?: number; space?: number }): { layers: any[]; box: number[]; cap: number; clear: number; [field: string]: any };
  sheet(marks: { name: string; source: string; report?: LogoReport }[], options?: { title?: string; word?: string; rivals?: { name: string; source: string }[] }): string;
  recall(svg: string, others?: { name: string; source: string }[], options?: { title?: string; closest?: string[] }): string;
  /** Every file to hand over, by path. Text for SVG, PDF, HTML, JSON and Markdown; bytes for PNG and ICO. */
  kit(options: { symbol?: string | null; name?: string | null; small?: string | null; title?: string; back?: string; dark?: string; favicon?: 'plain' | 'tile'; contact?: string }): Record<string, string | Uint8Array>;
};
/** A GLB or glTF file, measured and checked against a budget (default product). */
export function mesh(file: string, use?: 'hero' | 'product' | 'small' | 'many'): { ok: boolean; facts: Record<string, any>; checks: Check[] };
/** The palette library and the tools that make any palette usable. */
export const palettes: {
  find(options?: { words?: string; theme?: string; mode?: 'light' | 'dark'; near?: string; count?: number }): Palette[];
  get(id: string): Palette;
  recipe(words?: string): Record<string, any>;
  adapt(colours: string | string[], options?: { mode?: 'light' | 'dark' | 'auto' }): { ground: string; ink: string; main: string; support: string; accent: string; extras: string[]; changes: any[]; measure: Record<string, any> };
  readColours(input: string | string[]): string[];
  theme(palette: Record<string, any>, mode?: 'light' | 'dark'): Record<string, string>;
  css(palette: Record<string, any>, options?: { prefix?: string; selector?: string }): string;
  range(palette: Record<string, any>): { name: string; ground: string; ink: string; accent: string; second: string; ratio: number }[];
  categorical(options?: { count?: number; character?: string; ground?: string; first?: string; ratio?: number }): { colours: string[]; closest: number };
  sequential(options?: { hue?: number; drift?: number; steps?: number; chroma?: number; dark?: boolean }): string[];
  diverging(options?: { low?: number; high?: number; steps?: number; chroma?: number }): string[];
};

/* ── review ─────────────────────────────────────────────────────────────── */

export interface AuditFinding {
  rule: string;
  severity: 'trust' | 'cheap' | 'polish' | 'generic';
  file: string;
  line: number;
  excerpt: string;
  title: string;
  why: string;
  fix: string;
}
/** Scan files and folders for the machine-detectable tells. exitCode is 1 with strict when something breaks trust or feels cheap. */
export function audit(paths: string | string[], options?: { strict?: boolean; all?: boolean; cwd?: string }): Promise<{ scanned: number; counts: Record<'trust' | 'cheap' | 'polish' | 'generic', number>; findings: AuditFinding[]; exitCode: number }>;

/**
 * Find (and with write: true, fix) what makes existing UI code feel unfinished, with scripts/improve.mjs.
 * Resolves to its JSON report (schemaVersion, score 0 to 100, summary, files, findings, notes) and exitCode
 * (0 nothing found, 1 findings). write keeps a .bak beside each changed file unless backup is false.
 * Throws ENOSCRIPT when this copy has no improve script.
 */
export function improve(paths: string | string[], options?: { write?: boolean; backup?: boolean; only?: string[]; skip?: string[]; audit?: boolean; cwd?: string }): Promise<{ schemaVersion: number; score: number; summary: Record<string, number>; files: Record<string, any>[]; findings: Record<string, any>[]; notes: Record<string, any>[]; exitCode: number }>;

/**
 * The improve engine on one text, in memory: findings, the fixed text (output), a unified diff and a
 * score from 0 to 100. Reads and writes no files. `file` picks the reader by its extension (.css, .tsx, .vue, …).
 */
export function improveText(source: string, options?: { file?: string; reader?: string; only?: string[]; skip?: string[] }): { file: string; reader: string; findings: Record<string, any>[]; remaining: Record<string, any>[]; notes: Record<string, any>[]; output: string; changed: boolean; diff: string; score: number; [field: string]: any };

/* ── files ──────────────────────────────────────────────────────────────── */

/** Absolute path of a file in the package's assets folder, e.g. assetPath('tokens.css'). */
export function assetPath(name: string): string;
/** Where the package, the skill and its assets live on disk. */
export const paths: { readonly root: string; readonly skill: string; readonly assets: string };
