// count.mjs <file with one code a line>: how often a render was called a photograph, and a photograph a photograph
import { readFileSync } from 'node:fs';
const key = JSON.parse(readFileSync(new URL('key.json', import.meta.url), 'utf8')), IDS = key.map((k) => k.id).sort(), kind = Object.fromEntries(key.map((k) => [k.id, k.kind]));
const rng = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const order = (seed) => { const rnd = rng(seed), l = IDS.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const check = (s) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 1296; return h.toString(36).padStart(2, '0'); };
let people = 0, bad = 0; const t = { made: [0, 0], photograph: [0, 0] }, per = {};
for (const line of readFileSync(process.argv[2], 'utf8').split('\n').map((l) => l.trim()).filter(Boolean)) { const m = /^PH-([0-9a-z]+)-([pm]+)-([0-9a-z]{2})$/.exec(line); if (!m || m[2].length !== IDS.length || check(`${m[1]}-${m[2]}`) !== m[3]) { bad++; continue; } people++; const l = order(parseInt(m[1], 36)); [...m[2]].forEach((c, i) => { const k = kind[l[i]]; t[k][1]++; if (c === 'p') t[k][0]++; (per[l[i]] ||= [0, 0])[1]++; if (c === 'p') per[l[i]][0]++; }); }
const pc = ([a, b]) => `${a} of ${b}${b ? ` (${Math.round(a / b * 100)}%)` : ''}`; console.log(`${people} people${bad ? `, ${bad} codes not readable` : ''}. Renders called photographs: ${pc(t.made)}. Photographs called photographs: ${pc(t.photograph)}.`);
for (const k of key) console.log(`  ${k.kind.padEnd(10)} ${k.thing.padEnd(14)} called a photograph ${pc(per[k.id] || [0, 0])}`);
