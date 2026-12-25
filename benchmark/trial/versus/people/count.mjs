// count.mjs <file with one code a line>: what people chose on the page made from page.html. pairs.json is what the page holds; key.json says which pictures were made with the skill and is not in the page.
import { readFileSync } from 'node:fs';
const here = (f) => new URL(f, import.meta.url), key = JSON.parse(readFileSync(here('key.json'), 'utf8')), R = JSON.parse(readFileSync(here('pairs.json'), 'utf8'));
const rng = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const plan = (seed) => { const rnd = rng(seed), a = [], b = [], mix = (l) => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  R.forEach((r, i) => { const cross = rnd() < 0.5, two = [[r.g[0][0], r.g[1][cross ? 1 : 0]], [r.g[0][1], r.g[1][cross ? 0 : 1]]].map(([x, y]) => (rnd() < 0.5 ? { r: i, one: x, two: y } : { r: i, one: y, two: x })); a.push(two[0]); b.push(two[1]); }); return [...mix(a), ...mix(b)]; };
const check = (s) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 1296; return h.toString(36).padStart(2, '0'); };
const withIds = new Set(key.flatMap((k) => k.with)), people = [], perReq = Array.from({ length: R.length }, () => [0, 0]); let first = 0, total = 0, bad = 0;
for (const line of readFileSync(process.argv[2], 'utf8').split('\n').map((l) => l.trim()).filter(Boolean)) { const m = /^SN-([0-9a-z]+)-([12]{16})-([0-9a-z]{2})$/.exec(line); if (!m || check(`${m[1]}-${m[2]}`) !== m[3]) { bad++; continue; } const pairs = plan(parseInt(m[1], 36)); let w = 0;
  [...m[2]].forEach((c, i) => { const p = pairs[i], chosen = c === '1' ? p.one : p.two, ok = withIds.has(chosen); if (ok) { w++; perReq[p.r][0]++; } perReq[p.r][1]++; if (c === '1') first++; total++; }); people.push(w); }
const sum = people.reduce((a, b) => a + b, 0), ahead = people.filter((w) => w > 8).length, behind = people.filter((w) => w < 8).length;
console.log(`${people.length} people, ${total} choices${bad ? `, ${bad} codes not readable` : ''}. The design made with the skill was chosen ${sum} of ${total} (${total ? Math.round(sum / total * 100) : 0}%). People who chose it more than half the time: ${ahead}; less than half: ${behind}; exactly half: ${people.length - ahead - behind}. The first shown was chosen ${first} of ${total}.`);
perReq.forEach(([w, n], i) => console.log(`  ${R[i].say}: ${w} of ${n}`)); console.log('each person, of 16:', people.join(' '));
