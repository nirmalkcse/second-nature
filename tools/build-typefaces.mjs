#!/usr/bin/env node
/**
 * Build the type library from tools/typefaces.src.mjs (judgement) and tools/typefaces.measured.json (facts).
 *
 *   node tools/build-typefaces.mjs            write assets/typefaces.json, the two catalogue pages and templates/type/browse.html
 *   node tools/build-typefaces.mjs --check    exit 1 if any of them is out of date, or a rule is broken
 *
 * Needs no network. New faces are measured first with tools/measure-typefaces.mjs.
 *
 * Rules: every face has a checked open licence · every weight, axis and italic a set asks for exists · no set
 * uses an overused face · at most a quarter of the sets are a serif headline over a neutral sans · each set
 * has 3 to 5 real palettes and no two sets open with the same one · figures that must line up can line up.
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FEELINGS, VOICES, INSTEAD, WORN_SETS, PAIRS, ALSO } from './typefaces.src.mjs';
import { stylesOf, styleKey } from './typefaces-style.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = join(root, 'skills', 'second-nature');
const check = process.argv.includes('--check');
const slug = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const measured = JSON.parse(readFileSync(join(root, 'tools', 'typefaces.measured.json'), 'utf8'));
const paletteIds = new Set(JSON.parse(readFileSync(join(SKILL, 'assets', 'palettes.json'), 'utf8')).palettes.map((p) => p.id));
const failures = [];
const need = (ok, message) => { if (!ok) failures.push(message); return ok; };

/* ── faces ─────────────────────────────────────────────────────────────── */

const LICENCES = ['OFL-1.1', 'Apache-2.0'];
const has = (m, tag) => (m.served.includes(tag) ? 'linked' : m.features.includes(tag) ? 'self-hosted' : false);
const names = VOICES.flatMap((v) => v.faces.trim().split('\n').map((l) => l.split('|')[0].trim()));

const faces = VOICES.flatMap((v) => v.faces.trim().split('\n').map((line) => {
  const [family, worn, note] = line.split('|').map((s) => s.trim());
  need(['fresh', 'familiar', 'overused'].includes(worn) && note, `${family}: write "Family | fresh, familiar or overused | note"`);
  const m = measured[family];
  if (!need(m, `${family}: not measured yet. Run node tools/measure-typefaces.mjs`)) return null;
  need(LICENCES.includes(m.licence), `${family}: licence ${m.licence} is not on the list`);
  const sibling = names.find((n) => n === `${family} SC`);
  const { oldstyle, tabular, italicFeatures, ...rest } = m;
  return {
    id: slug(family), family, voice: v.id, worn, note, ...rest, ...(italicFeatures?.length ? { italicFeatures } : {}),
    opticalSize: Boolean(m.axes.opsz), smallCaps: / SC$/.test(family) ? 'default' : has(m, 'smcp'), ...(sibling ? { smallCapsFamily: sibling } : {}),
    oldstyle: oldstyle ? 'default' : has(m, 'onum'), tabular: tabular ? 'default' : has(m, 'tnum'),
    system: v.cls === 'mono' ? 'mono' : v.cls === 'serif' || v.id === 'blackletter' ? 'serif' : 'sans',
  };
}).filter(Boolean));
const face = (family) => faces.find((f) => f.family === family);
for (const f of faces) need(faces.filter((x) => x.id === f.id).length === 1, `${f.family}: listed twice`);

const voices = VOICES.map(({ faces: _, ...v }) => {
  need(faces.filter((f) => f.voice === v.id && f.worn !== 'overused').length >= 2, `${v.name}: needs two faces that are not overused`);
  return v;
});
const voiceOf = (family) => voices.find((v) => v.id === face(family).voice);

for (const f of faces) need((f.worn === 'overused') === Boolean(INSTEAD[f.family]), `${f.family}: overused faces and the INSTEAD list disagree`);
for (const [n, [, list]] of Object.entries(INSTEAD)) for (const other of list.split(', ').filter((x) => !/^the |^or /.test(x))) need(face(other) && face(other).worn !== 'overused', `${n}: "${other}" is not a face in the library, or is overused itself`);

/* ── sets ──────────────────────────────────────────────────────────────── */

const NEUTRAL = ['systematic-grotesque', 'uneven-grotesque', 'signage-geometric', 'engineered-small', 'inscriptional-sans'];
function buildKind(d, t) {
  const kin = (a, b) => a === b || a.startsWith(`${b} `) || b.startsWith(`${a} `) || a.split(' ').slice(0, 2).join(' ') === b.split(' ').slice(0, 2).join(' ');
  if (kin(d, t)) return 'one family';
  const word = (n) => ({ display: 'display', serif: 'serif', sans: 'sans', mono: 'mono' })[voiceOf(n).cls];
  return `${word(d)} over ${word(t)}`;
}
const pairs = PAIRS.map((p) => {
  const roles = stylesOf(p);
  for (const [role, s] of Object.entries(roles)) {
    const f = face(s.family), at = `${p.id} ${role}`;
    if (!need(f, `${at}: ${s.family} is not in the library`)) continue;
    need(f.worn !== 'overused', `${at}: ${s.family} is overused`);
    need(f.weights.includes(s.weight), `${at}: ${s.family} has no weight ${s.weight}`);
    need(!s.italic || f.italic, `${at}: ${s.family} has no italic`);
    for (const [k, v] of Object.entries(s.axes)) need(f.axes[k] && v >= f.axes[k][0] && v <= f.axes[k][2], `${at}: ${s.family} cannot do ${k}=${v}`);
    need(f.width[styleKey(s)] !== undefined, `${at}: ${styleKey(s)} is not measured yet. Run node tools/measure-typefaces.mjs`);
  }
  if (Object.values(roles).some((s) => !face(s.family))) return null;
  need(p.palettes.length >= 3 && p.palettes.length <= 5, `${p.id}: needs 3 to 5 palettes`);
  for (const id of p.palettes) need(paletteIds.has(id), `${p.id}: no palette "${id}"`);
  for (const f of p.feels) need(FEELINGS[f], `${p.id}: no feeling "${f}"`);
  need(p.ratio >= 2.5 && p.ratio <= 8, `${p.id}: ratio ${p.ratio} is outside 2.5 to 8`);
  const { voice: tv } = face(roles.text.family);
  need(voices.find((v) => v.id === tv).px[0] <= 20 && !voiceOf(roles.text.family).contrast || face(roles.text.family).opticalSize, `${p.id}: ${roles.text.family} is not a text face`);
  if (p.layout === 'list') need(['default', 'linked'].includes(face(roles.data.family).tabular), `${p.id}: figures of ${roles.data.family} do not line up`);
  for (const s of WORN_SETS) need(!(s.display === roles.display.family && s.with.includes(roles.text.family)), `${p.id}: is the stock set ${s.id}`);
  return { ...p, ...roles, build: buildKind(roles.display.family, roles.text.family) };
}).filter(Boolean);

const once = (list, what) => list.forEach((x, i) => need(list.indexOf(x) === i, `${x}: ${what}`));
once([...pairs, ...faces, ...voices].map((x) => x.id), 'id used twice');
once(pairs.map((p) => p.palettes[0]), 'two sets open with this palette');
once(pairs.map((p) => p.display.family), 'two sets share this headline face');
for (const f of faces) need(pairs.filter((p) => p.text.family === f.family).length <= 3, `${f.family}: carries the text of more than three sets`);
const stock = pairs.filter((p) => voiceOf(p.display.family).cls === 'serif' && NEUTRAL.includes(voiceOf(p.text.family).id) && p.build !== 'one family');
need(stock.length <= pairs.length / 4, `${stock.length} of ${pairs.length} sets are a serif headline over a neutral sans: ${stock.map((p) => p.id).join(', ')}`);
for (const s of WORN_SETS) for (const id of s.instead) need(pairs.some((p) => p.id === id), `${s.id}: no set "${id}"`);
for (const s of WORN_SETS) for (const n of [s.display, ...s.with]) need(face(n), `${s.id}: ${n} is not in the library`);

/* ── output ────────────────────────────────────────────────────────────── */

// Arial, Georgia and Courier New: installed on Windows and macOS, close matches elsewhere. Widths measured the same way.
const FALLBACKS = {
  sans: { local: ['Arial', 'Liberation Sans'], boldLocal: ['Arial Bold', 'Arial-BoldMT', 'Liberation Sans Bold'], width: 0.4419, boldWidth: 0.4777, capsWidth: 0.596, boldCapsWidth: 0.6024, stack: 'Arial, sans-serif' },
  serif: { local: ['Georgia', 'Gelasio'], boldLocal: ['Georgia Bold', 'Georgia-Bold', 'Gelasio Bold'], width: 0.4396, boldWidth: 0.5121, capsWidth: 0.595, boldCapsWidth: 0.664, stack: 'Georgia, serif' },
  mono: { local: ['Courier New', 'Liberation Mono'], boldLocal: ['Courier New Bold', 'CourierNewPS-BoldMT', 'Liberation Mono Bold'], width: 0.6001, boldWidth: 0.6001, capsWidth: 0.6001, boldCapsWidth: 0.6001, stack: 'ui-monospace, monospace' },
};
const rows = (list) => `[\n${list.map((x) => JSON.stringify(x)).join(',\n')}\n]`;
const jsonText = `{
"version": 1,
"about": "Openly licensed typefaces and ready sets, checked by tools/build-typefaces.mjs. Edit tools/typefaces.src.mjs, not this file. No font files are included.",
"feelings": ${JSON.stringify(FEELINGS)},
"fallbacks": ${JSON.stringify(FALLBACKS)},
"voices": ${rows(voices)},
"faces": ${rows(faces)},
"pairs": ${rows(pairs)},
"instead": ${JSON.stringify(INSTEAD)},
"sets": ${rows(WORN_SETS)},
"also": ${JSON.stringify(ALSO)}
}
`;

const GROUPS = [...new Set(voices.map((v) => v.group))];
const list = (xs) => xs.join(', ');
const styleText = (s) => `${s.family} ${s.weight}${s.italic ? ' italic' : ''}`;
const made = 'Generated by `node tools/build-typefaces.mjs` from `tools/typefaces.src.mjs`. Do not edit by hand.';

function voicesPage() {
  const sections = ['How to choose', ...GROUPS, 'Ready sets', 'Tired sets', 'Checks'];
  const out = ['# Type voices', '', '*Twenty-eight kinds of letter sorted by what they say, with open faces for each and ready sets of two or three, so a typeface is chosen for the subject and not by habit.*', '',
    `${made} Facts about every face are in [faces.md](faces.md); see the sets drawn in \`templates/type/browse.html\`.`, '', '## Contents', '', ...sections.map((s, i) => `${i + 1}. ${s}`), ''];
  out.push('## 1. How to choose', '',
    '1. Ask what the letters will sit on, how small they get and how they will be lit. A label, a phone in the sun and a shop window need different drawings.', '2. Pick two voices that fit the subject. Then pick one face from each and set the real words.', '3. Give the headline the character. Let the text face be plain in the same direction: dark with dark, narrow with narrow.', '4. Change the build before you change the font. One family in two widths, or a sans headline over serif text, moves a page further from the average than another serif over another sans.', '',
    '```bash', 'node scripts/type.mjs pair "harbour museum"      # sets for a subject', 'node scripts/type.mjs find bakery --fresh        # faces for a subject', 'node scripts/type.mjs show tide-tables --css     # link, fallbacks, sizes, line height, tracking', 'node scripts/type.mjs check src/styles.css       # tired sets, fake bold, lost features', '```', '',
    '**A link is not the whole font.** The files Google Fonts sends keep kerning, common ligatures and most aligned figures, and drop nearly everything else: swashes, small capitals, stylistic sets, and old-style figures unless they are the default (measured across the library). If the design needs one of those, host the file yourself, or load a separate small-capitals family where one exists.', '',
    'What a voice says, what it suits and how worn a face is are judgements (suggestion). Licence, axes, features and widths are measured.', '');
  GROUPS.forEach((g, i) => {
    out.push(`## ${i + 2}. ${g}`, '');
    for (const v of voices.filter((x) => x.group === g)) {
      const mine = faces.filter((f) => f.voice === v.id);
      const by = (w) => list(mine.filter((f) => f.worn === w).map((f) => f.family));
      out.push(`### ${v.name}`, '', `\`${v.id}\`. ${v.look} ${v.does}`, '',
        `- **Suits** ${v.subjects}. **Works at** ${v.sizes}.`, `- **Avoid** ${v.cliche.replace(/^(.)/, (c) => c.toLowerCase())}`,
        `- **Faces** ${by('fresh')}${by('familiar') ? `; familiar: ${by('familiar')}` : ''}${by('overused') ? `; overused: ${by('overused')}` : ''}.`, '');
    }
  });
  const n = GROUPS.length + 2;
  out.push(`## ${n}. Ready sets`, '', 'Ratio is headline size over text size. Palettes are in the [colour library](../color/palettes-quiet.md).', '', '| Set | Headline | Text | Data | Ratio | Feels | For | Palettes |', '| --- | --- | --- | --- | --- | --- | --- | --- |',
    ...pairs.map((p) => `| \`${p.id}\` | ${styleText(p.display)} | ${styleText(p.text)} | ${styleText(p.data)} | ${p.ratio} | ${list(p.feels)} | ${p.subjects.split(', ').slice(0, 4).join(', ')} | ${p.palettes.slice(0, 2).join(', ')} |`), '',
    `## ${n + 1}. Tired sets`, '', 'All good typefaces. They say nothing any more because so many pages arrive with them (suggestion).', '', '| Headline | With | Try instead |', '| --- | --- | --- |',
    ...WORN_SETS.map((s) => `| ${s.display} | ${list(s.with)} | ${s.instead.map((id) => `\`${id}\``).join(', ')} |`), '',
    `## ${n + 2}. Checks`, '', '- [ ] The voice was chosen from the subject, and you can say which words of the brief it answers', '- [ ] The headline face is used at a size inside its range, and the text face at a size inside its own', '- [ ] Every weight and italic on the page is loaded, and `node scripts/type.mjs check` reports nothing broken', '- [ ] Any swash, small capital or stylistic set comes from a file you host', '- [ ] The set was tried with the real words, in the languages the page needs', '- [ ] Nothing in the tired table was used by default', '');
  return out.join('\n');
}

function facesPage() {
  const yes = { default: 'default', linked: 'yes', 'self-hosted': 'hosted' };
  const out = ['# Typefaces', '', `*Facts about ${faces.length} openly licensed families in 28 voices: licence, axes, italics, small capitals, figures and the fallback that matches each one.*`, '', `${made} Which voice to choose is in [voices.md](voices.md).`, '', '## Contents', '', '1. Reading the tables', ...GROUPS.map((g, i) => `${i + 2}. ${g}`), `${GROUPS.length + 2}. Checks`, '',
    '## 1. Reading the tables', '',
    'Licence was read in each family’s folder in the `google/fonts` repository. All are the SIL Open Font License 1.1 unless the note says Apache. Axes, features and widths were measured from the files.', '',
    '- **Axes** give the range you can use; without axes, the weights that exist.', '- **SC, OSF, Col** are small capitals, old-style figures and figures of one width for columns. *default*: always on. *yes*: works from a link. *hosted*: only when you host the file yourself. A dash: not in the font.', '- **Adjust** is `size-adjust` for Arial, Georgia or Courier New, so the page does not move when the face arrives. `show <id> --css` prints the full rule.', ''];
  GROUPS.forEach((g, i) => {
    out.push(`## ${i + 2}. ${g}`, '');
    for (const v of voices.filter((x) => x.group === g)) {
      out.push(`### ${v.name}`, '', '| Family | Worn | Axes or weights | Italic | SC | OSF | Col | Adjust | Note |', '| --- | --- | --- | --- | --- | --- | --- | --- | --- |');
      for (const f of faces.filter((x) => x.voice === v.id)) {
        const w = f.weights.reduce((a, b) => (Math.abs(b - 400) < Math.abs(a - 400) ? b : a)), sys = FALLBACKS[f.system];
        const axes = Object.entries(f.axes).map(([t, [a, , b]]) => `${t} ${a}–${b}`).join(', ') || list(f.weights);
        out.push(`| ${f.family} | ${f.worn} | ${axes} | ${f.italic ? 'yes' : '-'} | ${f.smallCapsFamily ? f.smallCapsFamily : yes[f.smallCaps] ?? '-'} | ${yes[f.oldstyle] ?? '-'} | ${yes[f.tabular] ?? '-'} | ${Math.round((f.width[w] / (v.dark ? sys.boldWidth : sys.width)) * 100)}% | ${f.licence.startsWith('Apache') ? 'Apache. ' : ''}${f.note} |`);
      }
      out.push('');
    }
  });
  out.push(`## ${GROUPS.length + 2}. Checks`, '', '- [ ] The licence file travels with any font you host', '- [ ] Every script and accent the product needs is in the file', '- [ ] Columns of numbers use a face marked yes or default under Col', '- [ ] The fallback was looked at with the web font blocked', '');
  return out.join('\n');
}

if (!failures.length) {
  const outputs = [
    [join(SKILL, 'assets', 'typefaces.json'), () => jsonText],
    [join(SKILL, 'references', 'type', 'voices.md'), voicesPage],
    [join(SKILL, 'references', 'type', 'faces.md'), facesPage],
  ];
  let stale = 0;
  const put = (path, text) => {
    const now = existsSync(path) ? readFileSync(path, 'utf8').replace(/\r\n/g, '\n') : null;
    if (now === text) return;
    stale++;
    if (check) return console.error(`out of date: ${path.slice(root.length + 1)}`);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, text);
    console.log(`wrote ${path.slice(root.length + 1)}`);
  };
  for (const [path, make] of outputs) put(path, make());
  // The page is drawn with the shipped script, which reads the JSON just written.
  const { browsePage } = await import('./typefaces-browse.mjs');
  put(join(SKILL, 'templates', 'type', 'browse.html'), browsePage(JSON.parse(jsonText)));
  if (check && stale) process.exitCode = 1;
}
if (failures.length) {
  console.error(failures.map((f) => `FAIL  ${f}`).join('\n'));
  process.exitCode = 1;
}
console.log(`${voices.length} voices, ${faces.length} faces (${faces.filter((f) => f.worn === 'fresh').length} fresh), ${pairs.length} sets, ${stock.length} of them serif over neutral sans, ${failures.length} failing.`);
