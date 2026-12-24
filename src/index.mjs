/**
 * second-nature · the library API (Node 20+, ES modules, no dependencies).
 *
 *   import { palette, contrast, spring, preset, theme, format } from 'second-nature-design';
 *
 *   palette('#D11F41')                 a checked light and dark palette, as hex, with its CSS
 *   checkContrast('#6b7280', '#fff')   ratio, APCA Lc, level and which uses pass
 *   spring('snappy') · springCSS(0.35) a spring with its settle time, and as a CSS transition value
 *   preset('calm') · theme({ preset: 'calm' })   a named starting point, and the stylesheet for it
 *   await format('a4') · await canvas('a4', { as: 'svg' })   format specs and exact-size canvases
 *   await audit(['src'])               the machine-detectable tells, as data
 *
 * Every function that takes a colour accepts #rgb, #rrggbb, "oklch(L C H)", white, black or an
 * { l, c, h } object. Problems the caller can fix throw SecondNatureError with a stable `code`
 * and a `hint`. Browser modules (tactile, fidget, micro, physics, feedback, calendar, scroll, craft, transitions, color,
 * shapes, squircle) are subpaths: 'second-nature-design/tactile' and so on, and the stylesheets are
 * 'second-nature-design/tokens.css' and friends.
 *
 * The arithmetic lives in skills/second-nature/assets and scripts; this file names it and checks
 * its inputs. It adds no second implementation.
 */
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { existsSync } from 'node:fs';
import { ASSETS, SKILL, ROOT, SecondNatureError, version as packageVersion, runScript, usageError, parseScriptJSON, optional, envError } from './core.mjs';

export { SecondNatureError };
/** The package version, e.g. "3.0.0-alpha.0". */
export const version = packageVersion();

/* ── colour ─────────────────────────────────────────────────────────────── */
export { palette, scale, contrast, apca, checkContrast, level as contrastLevel, onColor, ensureContrast, harmony, hex, SCHEMES, readColour as parseColour, color } from './colour.mjs';

/* ── concepts, the gate, proof ──────────────────────────────────────────── */
import * as conceptScript from '../skills/second-nature/scripts/concept.mjs';
import * as widenScript from '../skills/second-nature/scripts/widen.mjs';
import * as palettesScript from '../skills/second-nature/scripts/palettes.mjs';
import * as motionScript from '../skills/second-nature/scripts/motion.mjs';
import * as logoScript from '../skills/second-nature/scripts/logo.mjs';
import * as meshScript from '../skills/second-nature/scripts/mesh.mjs';
import * as palettesModule from '../skills/second-nature/assets/palettes.js';
export { measure as measurePage } from '../skills/second-nature/scripts/browser.mjs';
export { distinct } from '../skills/second-nature/scripts/distinct.mjs';
export { gate, settle } from '../skills/second-nature/scripts/gate.mjs';
export { proof } from '../skills/second-nature/scripts/proof.mjs';

/* ── the loop: start, look, fix, judge, measure ─────────────────────────── */
import * as eyeScript from '../skills/second-nature/scripts/eye.mjs';
import * as repairScript from '../skills/second-nature/scripts/repair.mjs';
import * as packScript from '../skills/second-nature/scripts/pack.mjs';
import * as judgeScript from '../skills/second-nature/scripts/judge.mjs';
import * as measureScript from '../skills/second-nature/scripts/measure.mjs';
import * as nextScript from '../skills/second-nature/scripts/next.mjs';
import { attempt as tryPage } from '../skills/second-nature/scripts/try.mjs';
import * as statesScript from '../skills/second-nature/scripts/states.mjs';
import * as chainsScript from '../skills/second-nature/scripts/chains.mjs';
import * as rightsScript from '../skills/second-nature/scripts/rights.mjs';
import { start as startScript } from '../skills/second-nature/scripts/start.mjs';
/** Where to begin with a request: the kind of work, the lane, the size, what is already decided and the card to work from. */
export const start = (request, options) => { const { packs, ...answer } = startScript(request, options); return answer; };
/** One card for each part of design and each kind of work. `dir` is the project whose own cards join in. */
export const cards = Object.freeze({ get: packScript.card, list: packScript.list, text: packScript.text, faults: packScript.faults, blank: packScript.blank });
/** Look at designs as if from across the room: what is seen first, what is wrong, and the one repair to make now. */
export const look = (targets, options) => eyeScript.see([targets].flat(), options);
/** The ladder of repairs: list, search in plain words, and the next move for a look. */
export const repairs = Object.freeze({ list: repairScript.list, get: repairScript.rung, search: repairScript.search, next: repairScript.next });
/** The Design Judgement Scale: levels, places with their width, blind folders and what the answers mean. */
export const judgement = Object.freeze({ levels: judgeScript.LEVELS, faults: judgeScript.FAULTS, level: judgeScript.level, fit: judgeScript.fit, prepare: judgeScript.prepare, settle: judgeScript.settle, ballot: judgeScript.ballot });
/** Did it work? Shares, differences, preferences and times with their widths, and how many people to ask. */
export const measure = Object.freeze({ plan: measureScript.plan, share: measureScript.share, versus: measureScript.versus, prefer: measureScript.prefer, times: measureScript.times, sus: measureScript.sus, need: measureScript.need });
/** Use a page: every control, state and width, the keyboard, a server that does not answer. Only files and addresses of this machine. */
export const attempt = (target, options) => tryPage(target, options);
/** The one thing to do now, and whether the last change made it better. Keeps versions in .second-nature/next. */
export const nextStep = (target, options) => nextScript.next(target, options);
/** A flow as data: what is wrong with it, the walks that test it, a table, a diagram and a page of its states. Run it with 'second-nature-design/machine'. */
export const flows = Object.freeze({ check: statesScript.check, paths: statesScript.paths, gaps: statesScript.gaps, draw: statesScript.draw, sheet: statesScript.sheet, kinds: statesScript.kinds, kind: (id) => JSON.parse(statesScript.kind(id)), rules: statesScript.RULES });
/** A large application in parts: a plan to start from, its faults and its gain, where it stands, and a brief for each part. */
export const chains = Object.freeze({ starter: chainsScript.starter, check: chainsScript.check, shape: chainsScript.shape, status: chainsScript.status, brief: chainsScript.brief, decisions: chainsScript.decisions, rules: chainsScript.RULES });
/** Whose each font, picture and icon is: read from the files and from RIGHTS.md. */
export const rights = Object.freeze({ scan: rightsScript.scan, font: rightsScript.fontFacts, picture: rightsScript.pictureFacts, svg: rightsScript.svgFacts, table: rightsScript.writeTable });
/* ── work with rules of its own ─────────────────────────────────────────── */
import * as brandScript from '../skills/second-nature/scripts/brand.mjs';
import * as hostScript from '../skills/second-nature/scripts/host.mjs';
import * as iconScript from '../skills/second-nature/scripts/icons.mjs';
import * as mailScript from '../skills/second-nature/scripts/mail.mjs';
import * as pdfScript from '../skills/second-nature/scripts/pdf.mjs';
import { readPDF } from '../skills/second-nature/scripts/eye/pdf-read.mjs';
import * as signScript from '../skills/second-nature/scripts/sign.mjs';
import * as snippetScript from '../skills/second-nature/scripts/snippet.mjs';
import * as systemScript from '../skills/second-nature/scripts/scripts.mjs';
/** One brand file: read it, check it, build themes and a guide from it, and look for the old look elsewhere. */
export const brand = Object.freeze({ load: brandScript.load, complete: brandScript.complete, check: brandScript.checkFile, outputs: brandScript.outputs, scan: brandScript.scan, theme: brandScript.customerTheme });
/** PDF files: what is wrong with one for its use, mending what can be mended, and printing a page to one. */
export const pdf = Object.freeze({ check: (file, options) => pdfScript.checkPDF(readPDF(file), options), mend: pdfScript.mendPDF, print: pdfScript.printPDF });
/** Signs and banners: a spec from size, distance and speed, and the letters, resolution and seams that follow from it. */
export const signs = Object.freeze({ spec: signScript.makeSpec, plan: signScript.plan });
/** What goes wrong with an HTML e-mail in real inboxes. */
export const mail = Object.freeze({ check: mailScript.judge, clients: mailScript.clients });
/** Panels and windows inside other programs: the facts of each host, and a check in its sizes and themes. */
export const hosts = Object.freeze({ list: () => hostScript.load().hosts, find: hostScript.find, check: hostScript.check });
/** Icons: open sets by words, the picture people expect for an idea, a check that a folder is one family, and the files an app needs. */
export const icons = Object.freeze({ sets: iconScript.findSets, ideas: iconScript.findIdeas, check: iconScript.checkAll, kit: iconScript.iconKit });
/** Hard parts of pages and apps with every state worked out. */
export const snippets = Object.freeze({ list: () => [...snippetScript.load().values()], find: (wish, options) => snippetScript.find(wish, options).fits, get: snippetScript.snippet, parts: snippetScript.parts });
/** What a writing system needs from a page. */
export const writingSystems = Object.freeze({ list: () => systemScript.load().systems, find: systemScript.find });
/** Many designs, cheapest check first, nothing measured twice. */
export { run as checkMany } from '../skills/second-nature/scripts/run.mjs';

/** Films a page in an installed browser and says what stutters, never rests, or moves the way everything moves. */
export { film } from '../skills/second-nature/scripts/film.mjs';
/** Choosing how something moves: pieces, kinds of work, a dealt set, and a curve from what it should feel like. */
export const motion = Object.freeze({ pieces: motionScript.PIECES, cases: motionScript.CASES, families: motionScript.FAMILIES, find: motionScript.find, for: motionScript.caseFor, deal: motionScript.deal, ease: motionScript.ease });
/** A GLB or glTF, measured and checked against a budget. */
export const mesh = (file, use = 'product') => { const facts = meshScript.inspect(meshScript.readModel(file)), checks = meshScript.check(facts, use); return { ok: checks.every((c) => c.ok || !c.stop), facts, checks }; };
/** Logos: starting points, letters, measurements, lockups and the files to hand over. Shapes to draw with are in 'second-nature-design/logo'. */
export const logo = Object.freeze({ kinds: logoScript.KINDS, moves: logoScript.MOVES, fields: logoScript.FIELDS, usual: logoScript.USUAL.map(({ id, name, used }) => ({ id, name, used })), deal: logoScript.deal, study: logoScript.study, cross: logoScript.cross, draw: logoScript.draw, openFont: logoScript.openFont, setWord: logoScript.setWord, setLines: logoScript.setLines, tidyWord: logoScript.tidyWord, wordSVG: logoScript.wordSVG, measure: logoScript.measure, lockup: logoScript.lockup, sheet: logoScript.sheet, recall: logoScript.recall, kit: logoScript.kit });
/** Questions, the typical version, dealt concepts, component recasts and the board to choose from. */
export const concepts = Object.freeze({ questions: conceptScript.questions, typical: conceptScript.typical, deal: conceptScript.deal, recast: conceptScript.recast, board: conceptScript.board });
/** Ideas past the first: the wording to ask with, the draw, and the worn looks it drops. */
export const widen = Object.freeze({ prompt: widenScript.prompt, draw: widenScript.draw, worn: widenScript.WORN });
/** The palette library and the tools that make any palette usable. */
export const palettes = Object.freeze({ find: palettesScript.find, get: palettesScript.get, recipe: palettesScript.recipe, adapt: palettesModule.adapt, readColours: palettesModule.readColours, theme: palettesModule.themeFrom, css: palettesModule.themeCSS, range: palettesModule.range, categorical: palettesModule.categorical, sequential: palettesModule.sequential, diverging: palettesModule.diverging });

/* ── tokens ─────────────────────────────────────────────────────────────── */
import * as tokenScript from '../skills/second-nature/scripts/tokens.mjs';
import { readColour } from './colour.mjs';

/**
 * Token formats tokens() can write, read from scripts/tokens.mjs's own usage line, so a format the
 * script gains appears here without a change.
 */
export const TOKEN_FORMATS = Object.freeze((tokenScript.run([]).match(/--format ([\w|-]+)/)?.[1] || '').split('|').filter(Boolean));

/**
 * Design tokens from one accent colour, by scripts/tokens.mjs, which owns the formats and their
 * validation. Text formats (css, tailwind, swift, android, scss, less, js, ts, react-native, flutter,
 * compose) return a string; JSON formats (dtcg, resolver, json, tokens-studio, style-dictionary)
 * return an object. style-dictionary returns a map of file path to content; nothing is written.
 */
export function tokens(accent, { format = 'css', prefix, status = true, mode, srgb = false, hex: asHex = false, dtcg = false, packageName } = {}) {
  if (format !== 'resolver') readColour(accent, 'accent');
  const argv = [...(format !== 'resolver' ? [String(accent)] : []), '--format', String(format),
    ...(prefix !== undefined ? ['--prefix', prefix] : []), ...(status ? [] : ['--no-status']), ...(mode ? ['--mode', mode] : []),
    ...(srgb ? ['--srgb'] : []), ...(asHex ? ['--hex'] : []), ...(dtcg ? ['--dtcg'] : []), ...(packageName ? ['--package', packageName] : [])];
  let text;
  try { text = tokenScript.run(argv); } catch (e) { throw usageError(e.message, `Formats: ${TOKEN_FORMATS.join(', ')}.`); }
  if (/^[[{]/.test(text.trim())) { try { return JSON.parse(text); } catch { /* a text format that starts with a brace */ } }
  return text;
}

/** Non-colour scales as DTCG tokens: space, radius, type, or motion (durations, easings, springs). */
export function scaleTokens(kind) {
  const argv = ['--scale', String(kind)];
  try { return JSON.parse(tokenScript.run(argv)); } catch (e) { throw usageError(e.message, 'Scales: space, radius, type, motion.'); }
}

/* ── motion ─────────────────────────────────────────────────────────────── */
export { spring, springCSS, springCurve, rubberBand, rubberBandClamp, momentum, SPRINGS, physics } from './motion.mjs';
import * as physicsModule from '../skills/second-nature/assets/physics.js';
/** Commit on intent: (distance + lookahead × velocity) / track, 0 to 1 and beyond. */
export const projectedProgress = physicsModule.projectedProgress;
/** The point in `points` nearest `value`: pick a snap point from a projected landing. */
export const nearest = physicsModule.nearest;

/* ── geometry ───────────────────────────────────────────────────────────── */
import * as squircleModule from '../skills/second-nature/assets/squircle.js';
export * as shapes from '../skills/second-nature/assets/shapes.js';
export { squircleModule as squircles };

/** SVG path data for a rectangle with continuous (squircle) corners. Sizes in px; smoothing 0 to 1. */
export function squircle(width, height, radius, smoothing = 0.6) {
  if (![width, height].every((n) => n > 0) || !(radius >= 0)) throw usageError('squircle() needs a positive width and height and a radius of 0 or more.');
  return squircleModule.continuousCornerPath(width, height, radius, smoothing);
}
/** Inner radius for a shape nested `gap` px inside one of `outer` px: outer − gap, never below `minimum`. */
export const concentric = (outer, gap, minimum = 0) => squircleModule.concentricRadius(outer, gap, minimum);

/* ── directions, presets, themes ────────────────────────────────────────── */
export { directions, deal, directionCSS, direction, dateSeed } from './directions.mjs';
export { preset, presets, theme, initPlan } from './theme.mjs';

/* ── effort and marks ───────────────────────────────────────────────────── */
export { effort, mark } from './effort.mjs';

/* ── formats, templates, render ─────────────────────────────────────────── */
export { format, formats, formatList, convertFormat, canvas, pageSize } from './formats.mjs';
export { templates, templateFields, fillTemplate } from './templates.mjs';
export { render, renderPlan, findBrowser } from './render.mjs';

/* ── the library ────────────────────────────────────────────────────────── */
export { searchLibrary as library, principle, principles, rubric, mediumFromFile } from './library.mjs';

/* ── review ─────────────────────────────────────────────────────────────── */

/**
 * Scan files and folders for the machine-detectable tells (scripts/audit.mjs). Resolves to
 * { scanned, counts, findings: [{ rule, severity, file, line, excerpt, title, why, fix }] }.
 * `strict` only changes `exitCode` (1 when something breaks trust or feels cheap).
 */
export async function audit(paths, { strict = false, all = true, cwd = process.cwd() } = {}) {
  const list = Array.isArray(paths) ? paths : [paths];
  if (!list.length || list.some((x) => typeof x !== 'string' || !x)) throw usageError('audit() needs one or more paths.');
  const r = await runScript('audit.mjs', [...list, '--json', ...(strict ? ['--strict'] : []), ...(all ? ['--all'] : [])], { cwd });
  return { ...parseScriptJSON('audit.mjs', r.stdout), exitCode: r.status };
}

/**
 * Find (and, with write: true, fix) what makes existing UI code feel unfinished, with
 * scripts/improve.mjs over files and folders. Resolves to its JSON report (schemaVersion 1: score,
 * summary, files, findings, notes) plus exitCode (0 nothing found, 1 findings). write keeps a .bak
 * beside each changed file unless backup is false. Throws ENOSCRIPT when this copy has no improve script.
 */
export async function improve(paths, { write = false, backup = true, only, skip, audit: withAudit = true, cwd = process.cwd() } = {}) {
  const list = Array.isArray(paths) ? paths : [paths];
  if (!list.length || list.some((x) => typeof x !== 'string' || !x)) throw usageError('improve() needs one or more paths.');
  if (!optional('scripts', 'improve.mjs')) throw envError('scripts/improve.mjs is not part of this copy of Second Nature.', 'Update the package.', 'ENOSCRIPT');
  const args = [...list, '--json', ...(write ? ['--write', '--yes'] : []), ...(write && !backup ? ['--no-backup'] : []),
    ...(only?.length ? ['--only', only.join(',')] : []), ...(skip?.length ? ['--skip', skip.join(',')] : []), ...(withAudit ? [] : ['--no-audit'])];
  const r = await runScript('improve.mjs', args, { cwd });
  if (r.status === 2) throw usageError((r.stderr || r.stdout).trim().split('\n')[0]);
  return { ...parseScriptJSON('improve.mjs', r.stdout), exitCode: r.status };
}

const engineFile = optional('scripts', 'improve', 'engine.mjs');
const engine = engineFile ? await import(pathToFileURL(engineFile).href) : null;

/**
 * The improve engine on one text, in memory: findings, the fixed text (output), its unified diff
 * and a score from 0 to 100. Pure: reads and writes no files. `file` picks the reader by extension.
 */
export function improveText(source, { file = 'input.css', reader, only, skip } = {}) {
  if (typeof source !== 'string') throw usageError('improveText() needs the source as a string.');
  if (!engine) throw envError('scripts/improve/engine.mjs is not part of this copy of Second Nature.', 'Update the package.', 'ENOSCRIPT');
  try { return engine.improve(source, { file, reader, only, skip }); } catch (e) { throw usageError(e.message); }
}

/* ── files ──────────────────────────────────────────────────────────────── */

/** Absolute path of a file in the package's assets folder (tokens.css, physics.js, …), or throw. */
export function assetPath(name) {
  const p = join(ASSETS, String(name));
  if (String(name).includes('..') || !existsSync(p)) throw usageError(`No asset "${name}".`, 'Assets live in skills/second-nature/assets/.');
  return p;
}

/** Where the package and its skill live on disk. */
export const paths = Object.freeze({ root: ROOT, skill: SKILL, assets: ASSETS });
