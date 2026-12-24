#!/usr/bin/env node
/**
 * second-nature · tools/build-logos.mjs
 *
 * Writes assets/logos.json and references/logo/ideas.md from tools/logos.src.mjs, and checks them.
 *
 *   node tools/build-logos.mjs           write both
 *   node tools/build-logos.mjs --check   fail if either is out of date, or the source has a fault
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { KINDS, GROUPS, MOVES, FIELDS } from './logos.src.mjs';
import { USUAL } from '../skills/second-nature/scripts/logo/usual.mjs';
import * as Logo from '../skills/second-nature/assets/logo.js';

const root = fileURLToPath(new URL('../skills/second-nature/', import.meta.url)), faults = [], ids = (l) => new Set(l.map((x) => x.id)), kinds = ids(KINDS), shapes = ids(USUAL);
for (const [name, l] of Object.entries({ KINDS, GROUPS, MOVES, FIELDS, USUAL })) if (ids(l).size !== l.length) faults.push(`${name}: an id is used twice`);
for (const m of MOVES) { for (const s of m.suits) if (!kinds.has(s)) faults.push(`move ${m.id}: no kind "${s}"`); for (const [, fn] of m.how.matchAll(/\b([a-z]+)\(/gi)) if (typeof Logo[fn] !== 'function') faults.push(`move ${m.id}: logo.js has no ${fn}()`); }
for (const k of KINDS) if (MOVES.filter((m) => m.suits.includes(k.id)).length < (k.id === 'combination' ? 0 : 3)) faults.push(`kind ${k.id}: fewer than three moves`);
for (const f of FIELDS) { for (const u of f.usual) if (!shapes.has(u)) faults.push(`field ${f.id}: no usual shape "${u}"`); if (f.look.length < 6) faults.push(`field ${f.id}: fewer than six places to look`); }
const all = JSON.stringify([KINDS, GROUPS, MOVES, FIELDS]); if (/[\u2013\u2014]/.test(all)) faults.push('a dash that is not a hyphen');

const cap = (s) => s[0].toUpperCase() + s.slice(1), usual = new Map(USUAL.map((u) => [u.id, u.name]));
const md = `# Ideas for marks

*${KINDS.length} kinds of mark, ${MOVES.length} ways to draw an idea in one colour, ${FIELDS.length} fields with what everybody in them already uses, and the ${USUAL.length} shapes that belong to nobody.*

Built from \`tools/logos.src.mjs\`: change it there. \`node scripts/logo.mjs deal <field> --name "…"\` draws from these lists and gives five starting points that differ; \`logo.mjs test\` holds a drawing against the last list. How to go from an idea to a drawing is in [drawing.md](drawing.md), and the order of work in [process.md](process.md). The function names are from [\`assets/logo.js\`](../../assets/logo.js).

## Contents

1. Kinds of mark
2. Ways to draw an idea
3. Fields: what is used up, and where to look
4. Shapes that belong to nobody
5. Checks

## 1. Kinds of mark

| Kind | What it is | Choose it when | Not when | Begin by |
| --- | --- | --- | --- | --- |
${KINDS.map((k) => `| **${k.name}** | ${cap(k.is)} | ${cap(k.when)} | ${cap(k.not)} | ${cap(k.first)} |`).join('\n')}

## 2. Ways to draw an idea

Each is a way of making one point in one colour. Choose by what the subject does, not by which looks clever. The limits are ours (convention).
${GROUPS.map((g) => `
### ${g.name}

${g.say}

| Move | What is seen | How | What goes wrong |
| --- | --- | --- | --- |
${MOVES.filter((m) => m.group === g.id).map((m) => `| **${m.name}** \`${m.id}\` | ${cap(m.seen)} | ${cap(m.how)} | ${cap(m.risk)} |`).join('\n')}
`).join('')}
## 3. Fields: what is used up, and where to look

"Used up" is not forbidden. It is where a competitor's mark already is, so it needs a second idea to be yours. The places to look are real things: find a photograph or the object itself before drawing (suggestion).

| Field | Used up | Look at | Tone | Judge it on |
| --- | --- | --- | --- | --- |
${FIELDS.map((f) => `| **${f.name}** \`${f.id}\` | ${cap(f.also)}${f.usual.length ? `; ${f.usual.map((u) => usual.get(u)).join(', ')}` : ''} | ${cap(f.look.join('; '))} | ${cap(f.tone)} | ${cap(f.place)} |`).join('\n')}

## 4. Shapes that belong to nobody

\`logo.mjs test\` compares a mark with each of these. Above 90% alike it fails, above 80% it asks what the difference is.

${USUAL.map((u) => `- **${cap(u.name)}** (\`${u.id}\`): ${u.used}`).join('\n')}

## 5. Checks

- [ ] The idea can be said in one sentence that has no adjective in it
- [ ] It came from something real in this subject, and you can point at it
- [ ] It is not on the field's used-up line, or it carries a second idea
- [ ] At least three starting points of different kinds were drawn before one was chosen
`;
const json = `${JSON.stringify({ kinds: KINDS, groups: GROUPS, moves: MOVES, fields: FIELDS }, null, 1)}\n`, files = [[join(root, 'assets/logos.json'), json], [join(root, 'references/logo/ideas.md'), md]];
if (faults.length) { console.error(faults.join('\n')); process.exitCode = 1; }
if (process.argv.includes('--check')) { for (const [f, t] of files) if (!existsSync(f) || readFileSync(f, 'utf8').replace(/\r\n/g, '\n') !== t) { console.error(`${f} is out of date. Run node tools/build-logos.mjs`); process.exitCode = 1; } }
else { mkdirSync(join(root, 'references/logo'), { recursive: true }); for (const [f, t] of files) writeFileSync(f, t); }
console.log(`${KINDS.length} kinds, ${MOVES.length} moves, ${FIELDS.length} fields, ${USUAL.length} usual shapes, ${faults.length} faults.`);
