/**
 * second-nature · brand/build.mjs
 *
 * Everything that is written from one brand file, and the check of what was written.
 *
 *   outputs(brand, options)      { files: { path: text | bytes }, notes }   nothing touches the disk
 *   brandCSS tokenFiles contrastTable designDoc switchList adcp seasonsJS   one output each
 *   checkOutputs(brand, files)   [{ id, ok, say }]   reads the files back and holds them against the brand file
 *
 * The files are read back by code that does not share a line with the code that wrote them: variables are followed,
 * light-dark() is taken apart, aliases are resolved, and every pair is measured again from what is on paper.
 */
import { basename, posix } from 'node:path';
import { readFileSync } from 'node:fs';
import { contrast, difference, parse } from '../../assets/color.js';
import { dtcgColor, flattenTokens, resolveValue } from '../tokens.mjs';
import { readLock, writeLock } from '../lock.mjs';
import { HEX, languagesOf, pairs, quoteFont, scriptOf, stackFor } from './file.mjs';
import { dateSay, facts, guide, mainLogo } from './guide.mjs';

const kebab = (s) => String(s).replace(/_/g, '-'), human = (s) => String(s).replace(/[_-]+/g, ' '), cap = (s) => String(s).replace(/^\p{Ll}/u, (c) => c.toUpperCase());
const NOTE = (b) => `${b.title}, version ${b.version}${b.updated ? `, ${b.updated}` : ''}. Written by "sn brand build" from brand.json: change that file, not this one.`;
const plain = (t) => Object.fromEntries(Object.entries(t.roles).map(([k, v]) => [k, v.hex])), unquoted = (s) => String(s).replace(/\*\//g, '* /');
const extra = (b) => Object.values(b.themes).filter((t) => !['light', 'dark', 'contrast', 'contrast_dark'].includes(t.name));

/* ── CSS ── */

export function brandCSS(b, { prefix = '' } = {}) {
  const id = kebab(b.id), v = (role) => `--${prefix}${kebab(role)}`, paint = (x) => (x.name ? `var(--${id}-${kebab(x.name)})` : x.hex), { light, dark, contrast: more, contrast_dark: moreDark } = b.themes, roles = [...new Set(Object.values(b.themes).flatMap((t) => Object.keys(t.roles)))], any = Object.values(b.themes), at = (t, k) => t.roles[k] || (k === 'action_edge' ? t.roles.action : light.roles[k] || dark.roles[k] || any.find((x) => x.roles[k]).roles[k]);
  // Low weight for the page, one attribute for a region that names its brand, so two brands can share a page
  const on = (attr = '') => (attr ? `:where(${attr}),\n[data-brand="${id}"]:where(${attr}, ${attr} *)` : `:where(:root),\n[data-brand="${id}"]`), block = (sel, lines, pad = '') => (lines.length ? `${pad}${sel.replace(/\n/g, `\n${pad}`)} {\n${lines.map((l) => `${pad}  ${l}`).join('\n')}\n${pad}}\n` : '');
  const one = (t, keys = roles) => keys.map((k) => `${v(k)}: ${paint(at(t, k))};`), two = (l, d, keys = roles) => keys.filter((k) => at(l, k).hex !== at(d, k).hex).map((k) => `${v(k)}: light-dark(${paint(at(l, k))}, ${paint(at(d, k))});`);
  const out = [`/*\n * ${unquoted(NOTE(b))}\n *\n * Use the roles (${v('page')}, ${v('text')}, ${v('action')}), not the paints (--${id}-…). The page follows the system between light and dark;\n * data-theme="light" or "dark" on any element decides it for everything inside.${extra(b).length ? `\n * ${extra(b).map((t) => `${t.region ? `data-region="${t.region}"` : `data-season="${t.name}"`}: ${t.why ? unquoted(t.why).replace(/\.$/, '') : human(t.name)}${t.dated ? ` (${span(t)})` : ''}`).join('.\n * ')}.` : ''}\n */\n`];
  const font = b.type.fonts, shape = b.shape;
  out.push(block(':where(:root)', ['color-scheme: light;']), block(on(), [
    ...Object.entries(b.colors).map(([k, c]) => `--${id}-${kebab(k)}: ${c.hex};${c.only ? ` /* only ${unquoted(c.only)} */` : ''}`), ...one(light),
    ...['display', 'text', 'data'].map((r) => `${v(`font-${r}`)}: ${stackFor(b, r).map(quoteFont).join(', ')};`), ...b.type.scale.map((px, i) => `${v(`size-${i + 1}`)}: ${+(px / 16).toFixed(4)}rem;`),
    `${v('corner')}: ${shape.corner}px;`, `${v('line-width')}: ${shape.line}px;`, ...(shape.band ? [shape.band.fill && b.colors[shape.band.fill] && `${v('band')}: var(--${id}-${kebab(shape.band.fill)});`, shape.band.stripe && b.colors[shape.band.stripe] && `${v('band-stripe')}: var(--${id}-${kebab(shape.band.stripe)});`].filter(Boolean) : []), ...(shape.cut ? [`${v('cut-at')}: ${+(shape.cut.at * 100).toFixed(2)}%;`, `${v('cut-by')}: ${+(shape.cut.by * 100).toFixed(2)}%;`] : []),
    ...Object.entries(b.motion || {}).filter(([, m]) => m && typeof m === 'object').flatMap(([k, m]) => ['duration', 'easing'].filter((q) => m[q]).map((q) => `${v(`${k}-${q}`)}: ${m[q]};`)),
  ]));
  const wide = Object.entries(b.colors).filter(([, c]) => c.p3); if (wide.length) out.push(`@media (color-gamut: p3) {\n${block(on(), wide.map(([k, c]) => `--${id}-${kebab(k)}: ${c.p3};`), '  ')}}\n`);
  // Another script: the same roles, other letters
  for (const s of [...new Set(languagesOf(b).map(scriptOf))].filter((x) => x && x !== 'Latn')) { const langs = languagesOf(b).filter((l) => scriptOf(l) === s), diff = ['display', 'text', 'data'].filter((r) => stackFor(b, r, { script: s }).join() !== stackFor(b, r).join()); if (diff.length) out.push(langs.map((l) => block(`:where(:lang(${l})),\n[data-brand="${id}"]:lang(${l}),\n[data-brand="${id}"] :lang(${l})`, diff.map((r) => `${v(`font-${r}`)}: ${stackFor(b, r, { script: s }).map(quoteFont).join(', ')};`))).join('')); }
  // Seasons and regions change the side they were made for, and nothing else
  const change = (t) => { const base = b.themes[t.base], keys = roles.filter((k) => at(t, k).hex !== at(base, k).hex); return { keys, l: t.base === 'dark' ? light : t, d: t.base === 'dark' ? t : dark }; }, attr = (t) => (t.region ? `[data-region="${t.region}"]` : `[data-season="${t.name}"]`);
  for (const t of extra(b)) { const c = change(t); if (c.keys.length) out.push(block(on(attr(t)), one(c.l, c.keys))); }
  const strong = (l, d) => roles.filter((k) => at(l, k).hex !== at(light, k).hex || at(d, k).hex !== at(dark, k).hex), keysMore = strong(more, moreDark);
  const grounds = roles.filter((k) => extra(b).some((t) => at(t, k).hex !== at(b.themes[t.base], k).hex)), all = [...new Set([...keysMore, ...grounds])];
  // More contrast is stronger than a season or a region, wherever on the page those are named
  const strongOn = `:where(${[':root', ...extra(b).map(attr)].join(', ')}),\n[data-brand="${id}"]`, strongBy = extra(b).length ? `:where([data-contrast="more"], [data-contrast="more"] :is(${extra(b).map(attr).join(', ')})),\n[data-brand="${id}"]:where([data-contrast="more"], [data-contrast="more"] *)` : on('[data-contrast="more"]');
  out.push(`@media (prefers-contrast: more) {\n${block(strongOn, one(more, all), '  ')}}\n`, block(strongBy, one(more, all)));
  out.push(`@supports (color: light-dark(#000, #fff)) {\n  :where(:root) { color-scheme: light dark; }\n${block(on(), two(light, dark), '  ')}${extra(b).map((t) => { const c = change(t); return block(on(attr(t)), c.keys.map((k) => `${v(k)}: light-dark(${paint(at(c.l, k))}, ${paint(at(c.d, k))});`), '  '); }).join('')}  @media (prefers-contrast: more) {\n${block(strongOn, all.map((k) => `${v(k)}: light-dark(${paint(at(more, k))}, ${paint(at(moreDark, k))});`), '    ')}  }\n${block(strongBy, all.map((k) => `${v(k)}: light-dark(${paint(at(more, k))}, ${paint(at(moreDark, k))});`), '  ')}}\n[data-theme="light"] { color-scheme: light; }\n[data-theme="dark"] { color-scheme: dark; }\n`);
  // Forced colours replace ours, but not inside a drawing that uses the variables: give those the system's own
  const system = (k) => (/^on_(action)$/.test(k) ? 'ButtonText' : k.startsWith('on_') ? 'Canvas' : k === 'page' || k === 'surface' ? 'Canvas' : k === 'link' ? 'LinkText' : k === 'action' ? 'ButtonFace' : k === 'action_edge' ? 'ButtonBorder' : k === 'focus' ? 'Highlight' : 'CanvasText');
  out.push(`@media (forced-colors: active) {\n${block(on(), [...new Set([...roles, 'action_edge'])].map((k) => `${v(k)}: ${system(k)};`), '  ')}}\n`);
  const moves = Object.entries(b.motion || {}).filter(([, m]) => m?.duration); if (moves.length) out.push(`@media (prefers-reduced-motion: reduce) {\n${block(on(), moves.map(([k]) => `${v(`${k}-duration`)}: 0ms;`), '  ')}}\n`);
  return out.filter(Boolean).join('\n');
}
const span = (t) => (t.every === 'year' ? `every year, ${dateSay(t.from)} to ${dateSay(t.until)}` : [t.from && `from ${dateSay(t.from)}`, t.until && `to ${dateSay(t.until)}`].filter(Boolean).join(' '));

/** Sets data-season by the visitor's own calendar. Small enough to stand in the head, before anything is painted. */
export function seasonsJS(b) {
  const s = extra(b).filter((t) => t.dated && !t.region).map((t) => [t.name, t.from || '', t.until || '', t.every === 'year' ? 1 : 0]); if (!s.length) return null;
  return `/* ${unquoted(NOTE(b))}\n   Put it in the head, before the styles: <script src="seasons.js"></script>. A season that is over takes itself off. */\n(() => {\n  const d = new Date(), two = (n) => String(n).padStart(2, '0'), day = two(d.getMonth() + 1) + '-' + two(d.getDate()), now = d.getFullYear() + '-' + day;\n  const on = ${JSON.stringify(s)}.find(([, from, until, yearly]) => {\n    if (!yearly) return (!from || now >= from) && (!until || now <= until);\n    const a = from || '01-01', z = until || '12-31';\n    return a <= z ? day >= a && day <= z : day >= a || day <= z;\n  });\n  if (on) document.documentElement.dataset.season = on[0]; else delete document.documentElement.dataset.season;\n})();\n`;
}

/* ── Tokens ── */

/** DTCG 2025.10: one file of facts, one per theme with only aliases to it, and a resolver that joins them. */
export function tokenFiles(b) {
  const files = {}, color = (hex) => dtcgColor(parse(hex), { srgb: true }), group = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
  const p3 = (c) => { const m = /^color\(display-p3\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*\)$/.exec(c.p3 || ''); return m ? { colorSpace: 'display-p3', components: [+m[1], +m[2], +m[3]], alpha: 1, hex: c.hex } : color(c.hex); };
  const loose = [...new Set(Object.values(b.themes).flatMap((t) => Object.values(t.roles).filter((x) => !x.name).map((x) => x.hex)))], nameLoose = (hex) => `d${hex.slice(1)}`;
  const base = { $description: NOTE(b), color: { $type: 'color', ...Object.fromEntries(Object.entries(b.colors).map(([k, c]) => [k, group({ $value: p3(c), $description: [c.use, c.only && `Only ${c.only}`].filter(Boolean).join('. ') || undefined, $extensions: c.cmyk || c.spot ? { 'second-nature.brand': group({ cmyk: c.cmyk, spot: c.spot, proofed: !!c.proofed }) } : undefined })])), ...(loose.length ? { derived: { $description: 'Worked out from the colours above, not given in brand.json', ...Object.fromEntries(loose.map((h) => [nameLoose(h), { $value: color(h) }])) } } : {}) },
    font: { family: { $type: 'fontFamily', ...Object.fromEntries(['display', 'text', 'data'].map((r) => [r, { $value: stackFor(b, r) }])) } }, size: { $type: 'dimension', ...Object.fromEntries(b.type.scale.map((px, i) => [`s${i + 1}`, { $value: { value: +(px / 16).toFixed(4), unit: 'rem' } }])) }, shape: { $type: 'dimension', corner: { $value: { value: b.shape.corner, unit: 'px' } }, line: { $value: { value: b.shape.line, unit: 'px' } } } };
  const motion = {}; for (const [k, m] of Object.entries(b.motion || {})) { const d = /^([\d.]+)(ms|s)$/.exec(m?.duration || ''), e = /^cubic-bezier\(\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*\)$/.exec(m?.easing || ''); if (d || e) motion[k] = group({ duration: d ? { $type: 'duration', $value: { value: +d[1], unit: d[2] } } : undefined, easing: e ? { $type: 'cubicBezier', $value: e.slice(1).map(Number) } : undefined }); } if (Object.keys(motion).length) base.motion = motion;
  files['tokens/base.tokens.json'] = base; const file = (t) => `theme.${kebab(t.name)}.tokens.json`;
  for (const t of Object.values(b.themes)) files[`tokens/${file(t)}`] = { $description: `${b.title}: the ${human(t.name)} theme${t.dated ? `, ${span(t)}` : ''}${t.region ? `, for the region ${t.region}` : ''}. Whole, so it needs nothing but the base file.`, role: { $type: 'color', ...Object.fromEntries(Object.entries(t.roles).map(([k, x]) => [k, { $value: x.name ? `{color.${x.name}}` : `{color.derived.${nameLoose(x.hex)}}` }])) } };
  files['tokens/brand.resolver.json'] = { version: '2025.10', name: b.id, description: NOTE(b), sets: { base: { sources: [{ $ref: 'base.tokens.json' }] } }, modifiers: { theme: { contexts: Object.fromEntries(Object.values(b.themes).map((t) => [t.name, [{ $ref: file(t) }]])), default: 'light' } }, resolutionOrder: [{ $ref: '#/sets/base' }, { $ref: '#/modifiers/theme' }] };
  return files;
}

/* ── Contrast ── */

const VERDICT = { text: 'words', large: 'large words only', no: 'neither' };
export function contrastTable(b) {
  const rows = Object.values(b.themes).flatMap((t) => pairs(t).map((p) => ({ t, p }))), lowest = (t) => Math.min(...pairs(t).map((p) => p.ratio));
  return [`# ${b.title}: which colour may stand on which`, '', `${NOTE(b)}`, '', 'Words need 4.5:1, words of 24 px and over (or 18.7 px bold) and the edges of controls need 3:1 (WCAG 2.2, 1.4.3 and 1.4.11). The two high-contrast themes ask for 7:1 and 4.5:1. Ratios are cut, not rounded up.', '',
    ...Object.values(b.themes).flatMap((t) => [`## ${cap(human(t.name))}`, '', `${t.dated ? `${cap(span(t))}. ` : ''}${t.region ? `Region: ${t.region}. ` : ''}Lowest pair ${lowest(t)}:1.`, '', '| What | On | Ratio | Needs | Good for | |', '| --- | --- | ---: | ---: | --- | --- |', ...rows.filter((r) => r.t === t).map(({ p }) => `| ${human(p.fg)} \`${p.fgHex}\` | ${human(p.bg)} \`${p.bgHex}\` | ${p.ratio.toFixed(2)} | ${p.need} | ${p.shape ? (p.ratio >= 3 ? 'edges and shapes' : 'neither') : VERDICT[p.grade]} | ${p.ok ? 'passes' : '**fails**'} |`), '']),
    '## The paints with each other', '', 'Every colour in the file as words on every other. w: words. l: large words and shapes only. A point: neither.', '', `| | ${Object.keys(b.colors).map(human).join(' | ')} |`, `| --- |${Object.keys(b.colors).map(() => ' :---: |').join('')}`, ...Object.entries(b.colors).map(([k, c]) => `| **${human(k)}** | ${Object.values(b.colors).map((d) => { if (c === d) return ' '; const r = contrast(c.hex, d.hex); return r >= 4.5 ? 'w' : r >= 3 ? 'l' : '·'; }).join(' | ')} |`), ''].join('\n');
}

/* ── DESIGN.md ── */

const yaml = (s) => JSON.stringify(String(s));
export function designDoc(b, logos, { now }) {
  const f = facts(b, { now }), { light, dark } = b.themes, r = light.roles, sizes = b.type.scale, fam = (role) => b.type.roles[role], weight = (role, most) => { const w = b.type.fonts.find((x) => x.family === fam(role))?.weights || [most ? 700 : 400]; return most ? Math.max(...w) : Math.min(...w); }, names = ['caption', 'body', 'lead', 'heading', 'title', 'display', 'poster'], use = (i) => (i === 0 ? 'text' : sizes[i] >= 20 ? 'display' : 'text'), typeName = (i) => (sizes.length <= names.length ? names[i] : `size-${i + 1}`), radius = `${b.shape.corner}px`;
  const parts = [['button', 'action', 'on_action'], ['badge', 'brand', 'on_brand'], ...Object.keys(r).filter((k) => !['on_action', 'on_brand'].includes(k) && k.startsWith('on_') && r[k.slice(3)]).map((k) => [kebab(k.slice(3)), k.slice(3), k]), ['page', 'page', 'text'], ...(r.surface ? [['card', 'surface', 'text']] : [])];
  const front = ['---', 'version: alpha', `name: ${yaml(b.title)}`, `description: ${yaml(`${f.line} Version ${b.version}.`)}`, 'colors:', `  primary: ${yaml(r.action.hex)}`, ...Object.entries(r).map(([k, x]) => `  ${kebab(k)}: ${yaml(x.hex)}`), ...Object.entries(dark.roles).map(([k, x]) => `  dark-${kebab(k)}: ${yaml(x.hex)}`),
    'typography:', ...sizes.flatMap((px, i) => [`  ${typeName(i)}:`, `    fontFamily: ${yaml(fam(use(i)))}`, `    fontSize: ${px}px`, `    fontWeight: ${weight(use(i), use(i) === 'display')}`, `    lineHeight: ${px >= 40 ? 1 : px >= 20 ? 1.15 : 1.45}`]), 'rounded:', `  default: ${radius}`,
    'components:', ...parts.flatMap(([n, bg, fg]) => [`  ${n}:`, `    backgroundColor: "{colors.${kebab(bg)}}"`, `    textColor: "{colors.${kebab(fg)}}"`, ...(n === 'page' ? [] : ['    rounded: "{rounded.default}"'])]), '---'];
  const list = (a) => a.filter(Boolean).map((x) => `- ${x}`), files = b.logos.map((l) => `\`${l.file}\`: ${(l.use || (l.slots || []).map(human).join(', ') || human(l.id)).replace(/\.$/, '')}${l.background ? `; for ${l.background.replace('-bg', '')} grounds` : ''}${l.minimum ? `; at least ${[l.minimum.px && `${l.minimum.px} px`, l.minimum.mm && `${l.minimum.mm} mm`].filter(Boolean).join(' or ')} high` : ''}${l.clear ? `; clear space ${l.clear}` : ''}.`), secs = [], sec = (t, body) => { const lines = body.flat(3).filter((x) => x !== null && x !== undefined && x !== false); if (lines.length) secs.push(`## ${t}`, '', ...lines, ''); };
  sec('Overview', [f.line, b.idea?.proof ? ['', `Proof: ${b.idea.proof}.`] : [], b.idea?.poles?.length ? ['', `Between two words: ${b.idea.poles.join(' and ')}.`] : [], b.derived.length ? ['', `Not everything here was decided by a person. ${b.derived.length} values were worked out from the rest: ${b.derived.slice(0, 6).map((x) => `\`${x}\``).join(', ')}${b.derived.length > 6 ? ' and more' : ''}.`] : []]);
  sec('Colors', [list(Object.entries(b.colors).map(([k, c]) => `**${human(k)}** ${c.hex}${c.use ? `: ${c.use.replace(/\.$/, '')}` : ''}${c.only ? `${c.use ? '; ' : ': '}only ${c.only}` : ''}${b.share?.[k] ? `; ${b.share[k].map((x) => Math.round(x * 100)).join(' to ')}% of a surface` : ''}.`)), '', 'Use the roles in `brand.css`, not these values. Each theme was checked pair by pair: see `contrast.md`.', extra(b).length ? ['', ...list(extra(b).map((t) => `**${human(t.name)}**${t.dated ? `, ${span(t)}` : ''}${t.region ? `, region ${t.region}` : ''}${t.why ? `: ${t.why.replace(/\.$/, '')}` : ''}.`))] : []]);
  sec('Typography', [list(b.type.fonts.map((x) => `**${x.family}**${x.weights ? ` ${x.weights.join(', ')}` : ''}: ${['display', 'text', 'data'].filter((q) => fam(q) === x.family).join(', ') || 'no role'}.${x.licence?.name ? ` Licence: ${x.licence.name}.` : ' No licence on file.'}${x.licence?.note ? ` ${x.licence.note}.` : ''}${x.instead ? ` Instead: ${Object.entries(x.instead).map(([k, y]) => `${k}: ${[y].flat().join(', ')}`).join('; ')}.` : ''}`)), '', 'If a font does not load, say so. Do not put another in its place without writing it down.']);
  sec('Layout', [list([b.partners?.note, ...(b.regions || []).map((x) => x.rule && `${cap(x.id)}${x.where ? ` (${x.where})` : ''}: ${x.rule}`)].filter(Boolean).map((x) => `${x.replace(/\.$/, '')}.`))]);
  sec('Shapes', [list([`Corners ${radius}, lines ${b.shape.line}px.`, b.shape.band && `One band at the ${b.shape.band.edge || 'foot'}: ${b.shape.band.is || 'the band'}${b.shape.band.fill ? `, in ${human(b.shape.band.fill)}` : ''}.`, b.shape.cut && `Letters and pictures may be cut by one level line. What is under it moves sideways by ${+(b.shape.cut.by * 100).toFixed(1)}% of the height. The line stands between ${b.shape.cut.low * 100}% and ${b.shape.cut.high * 100}%.`, b.shape.note]), ...(files.length ? ['', '**Logos**', '', ...list(files), '', 'Never redraw, stretch, turn, mirror or recolour one. Use the file.'] : [])]);
  sec('Motion & Micro-interaction', [list(Object.entries(b.motion || {}).filter(([, m]) => m && typeof m === 'object').map(([k, m]) => `**${human(k)}**: ${[m.duration, m.easing].filter(Boolean).join(', ')}${m.note ? `. ${m.note.replace(/\.$/, '')}` : ''}.`))]);
  const v = b.voice || {}; sec('Voice & Content Strategy', [list([...(v.traits || []).flatMap((t) => [`**${cap(t.is)}**${t.not ? `, not ${t.not}` : ''}.${t.yes ? ` Write: "${t.yes}"` : ''}${t.no ? ` Not: "${t.no}"` : ''}`]), ...(v.terms || []).map((t) => `Say "${t.use}", not ${(t.not || []).map((x) => `"${x}"`).join(' or ')}.`), v.prohibited_terms?.length && `Never: ${v.prohibited_terms.map((x) => `"${x}"`).join(', ')}.`, v.casing && `Headings in ${v.casing} case.`])]);
  sec("Do's and Don'ts", [list([...(b.rules || []), ...(b.idea?.never || []).map((x) => `Never: ${x}.`), f.old && `The old mark${f.old.name ? `, ${f.old.name},` : ''} stops on ${dateSay(f.old.ends)}. Do not use it in anything new.`, f.owner && `Ask ${f.owner.role || 'the owner'}${f.owner.contact ? `: ${f.owner.contact}` : ''}.`])]);
  const lock = { colours: [...new Set([...Object.values(b.colors).map((c) => c.hex), ...Object.values(light.roles).map((x) => x.hex), ...Object.values(dark.roles).map((x) => x.hex)])], faces: [...new Set(b.type.fonts.map((x) => x.family))], sizes, corners: b.shape.corner ? [`${b.shape.corner}px`] : [], typical: [], ...(b.idea?.is ? { concept: b.idea.is } : {}), ...(b.idea?.never?.length ? { never: b.idea.never } : {}) };
  return writeLock(`${front.join('\n')}\n\n${secs.join('\n').trim()}\n`, lock);
}

/* ── Switch list ── */

/** One cell of CSV. A cell that a spreadsheet would run as a formula gets an apostrophe before it. */
export const cell = (v) => { let s = v === null || v === undefined ? '' : String(v); if (typeof v !== 'number' && /^[=+\-@\t\r]/.test(s)) s = `'${s}`; return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
export function switchList(b, { scan = null, now } = {}) {
  const re = b.rebrand; if (!re || (!re.places?.length && !scan)) return null; const phases = Object.fromEntries((re.phases || []).map((p, i) => [p.id, { ...p, i }]));
  const rows = (re.places || []).map((p) => { const ph = phases[p.phase]; return { first: p.misleads ? 0 : 1, by: ph?.until || re.old_ends || '9999', from: ph?.from || '9999', cells: [p.place, p.owner, p.count, p.unit_cost, typeof p.count === 'number' && typeof p.unit_cost === 'number' ? Math.round(p.count * p.unit_cost * 100) / 100 : '', p.currency, human(p.phase || ''), ph?.from, ph?.until, p.renewed, p.if_old, p.misleads ? 'yes' : '', re.old_ends, 'to do', 'brand.json'] }; });
  for (const s of scan?.places || []) if (s.old) rows.push({ first: 1, by: re.old_ends || '9999', from: '9999', cells: [s.target, '', s.old, '', '', '', '', '', '', '', s.what, '', re.old_ends, 'to do', `scan of ${scan.date || now}`] });
  rows.sort((x, y) => x.first - y.first || (x.from < y.from ? -1 : x.from > y.from ? 1 : 0) || (x.by < y.by ? -1 : x.by > y.by ? 1 : 0));
  return `\ufeff${[['Place', 'Owner', 'Count', 'Unit cost', 'Cost', 'Currency', 'Phase', 'Begins', 'Done by', 'Renewed anyway', 'If it stays old', 'Misleads', 'Old mark ends', 'State', 'Source'], ...rows.map((r) => r.cells)].map((r) => r.map(cell).join(',')).join('\r\n')}\r\n`;
}

/* ── AdCP ── */

const SLOTS = { app_icon: ['app_icon'], favicon: ['favicon'], profile_mark: ['profile_mark', 'social_profile_mark'], avatar: ['profile_mark', 'social_profile_mark'], social_profile_mark: ['social_profile_mark'], nav_header: ['nav_header'], header: ['nav_header'], footer: ['footer'], email_header: ['email_header'], watermark: ['watermark'], ad_end_card: ['ad_end_card'], co_brand_lockup: ['co_brand_lockup'], marketplace_listing: ['marketplace_listing'], logo_card_light: ['logo_card_light'], logo_card_dark: ['logo_card_dark'] };
/** The published brand.json of AdCP 3.3, as one brand. What it has no word for is left out, and said. */
export function adcp(b, { assets = null } = {}) {
  const notes = [], r = b.themes.light.roles, up = (x) => x.hex.toUpperCase(), dropped = new Set(), id = b.id.toLowerCase().replace(/[^a-z0-9_]/g, '_'), url = (f) => { try { return new URL(f.split('/').map(encodeURIComponent).join('/'), assets).href; } catch { return null; } };
  const logos = !assets ? [] : b.logos.filter((l) => url(l.file)).map((l) => { const slots = [...new Set((l.slots || []).flatMap((s) => SLOTS[s] || (dropped.add(s), [])))]; return { url: url(l.file), id: l.id.toLowerCase().replace(/[^a-z0-9_-]/g, '-'), ...(VARIANTS_.has(l.variant) ? { variant: l.variant } : {}), ...(l.orientation ? { orientation: l.orientation } : {}), ...(l.background ? { background: l.background } : {}), ...(slots.length ? { slots } : {}), ...(l.use ? { usage: l.use } : {}) }; });
  if (!assets) notes.push('The logos are left out of the AdCP file: it needs a web address for each. Give --assets https://… where the logo folder is served.'); if (dropped.size) notes.push(`AdCP has no word for these slots, so its file leaves them out: ${[...dropped].join(', ')}.`);
  const colors = { primary: [up(r.brand)], accent: [up(r.action)], background: [up(r.page)], text: [up(r.text)], ...(r.surface ? { surface_1: [up(r.surface)] } : {}), ...Object.fromEntries(Object.entries(b.colors).filter(([k]) => !['primary', 'secondary', 'accent', 'background', 'text', 'heading', 'body', 'label', 'border', 'divider'].includes(k)).map(([k, c]) => [kebab(k).replace(/-/g, '_'), [c.hex.toUpperCase()]])) };
  const fonts = Object.fromEntries([['primary', 'text'], ['heading', 'display']].map(([k, role]) => [k, { family: b.type.roles[role], fallbacks: stackFor(b, role).filter((x) => x !== b.type.roles[role]).slice(0, 10) }]));
  const v = b.voice, tone = v?.traits?.length ? { voice: v.traits.map((t) => t.is).join(', '), attributes: v.traits.map((t) => t.is), dos: v.traits.filter((t) => t.yes).map((t) => t.yes), donts: [...v.traits.filter((t) => t.no).map((t) => t.no), ...(v.prohibited_terms || []).map((t) => `Never "${t}"`)] } : null;
  const usage = logos.map((l) => { const src = b.logos.find((x) => x.id.toLowerCase().replace(/[^a-z0-9_-]/g, '-') === l.id); return src?.minimum || src?.clear ? { logo_id: l.id, ...(src.minimum?.px ? { minimum_size: { height: `${src.minimum.px}px` } } : {}), ...(src.clear ? { clear_space: String(src.clear) } : {}), severity: 'must' } : null; }).filter(Boolean);
  const guide_ = { ...(usage.length ? { logo_usage_rules: usage } : {}), colorways: ['light', 'dark'].map((m) => { const q = b.themes[m].roles; return { name: m, foreground: up(q.text), background: up(q.page), accent: up(q.brand), cta_foreground: up(q.on_action), cta_background: up(q.action) }; }), ...(b.rules?.length || b.idea?.never?.length ? { restrictions: [...(b.rules || []), ...(b.idea?.never || []).map((x) => `Never: ${x}`)] } : {}) };
  const marks = (b.trademarks || []).filter((t) => t.registry && t.number && t.mark).map((t) => ({ registry: t.registry, number: t.number, mark: t.mark, ...(['active', 'pending', 'abandoned', 'cancelled', 'expired'].includes(t.status) ? { status: t.status } : {}), ...(t.countries ? { countries: t.countries } : {}), ...(t.nice_classes ? { nice_classes: t.nice_classes } : {}) }));
  notes.push('Themes for high contrast, inks, retired marks, end dates and font licences have no place in the AdCP file. They stay in brand.json.');
  return { notes, doc: { version: b.version, ...(b.updated ? { last_updated: `${b.updated}T00:00:00Z` } : {}), id, names: b.names.flatMap((n) => Object.entries(n).map(([k, x]) => ({ [k]: x }))), ...(b.architecture?.kind ? { keller_type: b.architecture.kind } : {}), ...(b.url ? { url: b.url } : {}), ...(b.idea?.is ? { tagline: b.idea.is } : {}), ...(logos.length ? { logos } : {}), colors, fonts, ...(tone ? { tone } : {}), visual_guidelines: guide_, ...(v?.prohibited_terms?.length ? { prohibited_terms: v.prohibited_terms } : {}), ...(marks.length ? { trademarks: marks } : {}) } };
}
const VARIANTS_ = new Set(['primary', 'secondary', 'icon', 'wordmark', 'full-lockup']);

/* ── All of it ── */

/** `logos` comes from marks.mjs: { id: { layers, box, ratio, hash, path } }. Retired marks are never copied, whatever the list says. */
export function outputs(b, { logos = {}, now, prefix = '', assets = null, scan = null, retired = [] } = {}) {
  const files = {}, notes = [], gone = new Set(retired.map((x) => x.hash).filter(Boolean));
  files['brand.css'] = brandCSS(b, { prefix }); const js = seasonsJS(b); if (js) files['seasons.js'] = js;
  Object.assign(files, tokenFiles(b)); files['contrast.md'] = contrastTable(b);
  for (const l of b.logos) { const got = logos[l.id]; if (!got?.path) continue; if (gone.has(got.hash)) { notes.push(`${l.file} is a retired mark, so it was not copied.`); continue; } files[inside(l.file)] = got.source ?? readFileSync(got.path); }
  files['DESIGN.md'] = designDoc(b, logos, { now }); files['guide.html'] = guide(b, { logos, now });
  const list = switchList(b, { scan, now }); if (list) files['switch-list.csv'] = list;
  const a = adcp(b, { assets }); files['adcp.brand.json'] = a.doc; notes.push(...a.notes); if (!mainLogo(b, logos)) notes.push('No logo could be read as a drawing, so the guide shows none.');
  return { files, notes };
}
/** Where a logo goes in the output: its own path, without climbing out of the folder. */
const inside = (f) => { const p = posix.normalize(String(f).replace(/\\/g, '/').replace(/^([a-z]:)?\/+/i, '')); return p.startsWith('..') ? `logo/${basename(p)}` : p; };

/* ── Reading it back ── */

/** The declarations of a stylesheet as [{ media, selector, name, value }]. Small on purpose: it reads what brandCSS writes and any CSS as plain as that. */
export function readDeclarations(css) {
  const out = [], stack = [], text = css.replace(/\/\*[\s\S]*?\*\//g, ''); let from = 0; const take = (raw) => { const m = /^\s*([\w-]+)\s*:\s*([\s\S]+?)\s*$/.exec(raw); if (m) out.push({ media: stack.filter((s) => s.startsWith('@')).join(' '), selector: stack.at(-1) || '', name: m[1], value: m[2] }); };
  for (let i = 0; i < text.length; i++) { const c = text[i]; if (c === '{') { stack.push(text.slice(from, i).trim()); from = i + 1; } else if (c === ';') { take(text.slice(from, i)); from = i + 1; } else if (c === '}') { take(text.slice(from, i)); stack.pop(); from = i + 1; } } return out;
}
/** What a property comes to for somebody: { dark, more, season, region }. */
export function resolveCSS(declared, { id, dark = false, more = false, season = null, region = null } = {}) {
  const has = (one, name, want) => { const m = new RegExp(`data-${name}="([^"]+)"`).exec(one); return !m || m[1] === want; }, holds = (one) => !/:lang|data-theme/.test(one) && has(one, 'season', season) && has(one, 'region', region) && has(one, 'brand', id) && (more || !one.includes('data-contrast'));
  // Every way a selector can match: the parts between commas, with :where() and :is() written out
  const ways = (sel) => { const m = /:(?:where|is)\(([^()]*)\)/.exec(sel); return m ? m[1].split(',').flatMap((a) => ways(sel.slice(0, m.index) + a.trim() + sel.slice(m.index + m[0].length))) : sel.split(','); };
  const now = {}; for (const d of declared) if (!/forced-colors|reduced-motion|color-gamut/.test(d.media) && (more || !/prefers-contrast/.test(d.media)) && ways(d.selector).some(holds)) now[d.name] = d.value;
  const follow = (v, n = 0) => { if (n > 12) throw new Error('a variable that points at itself'); const m = /^light-dark\(\s*(var\([^)]*\)|[^,]+)\s*,\s*(var\([^)]*\)|[^)]+)\s*\)$/.exec(v); if (m) return follow(dark ? m[2] : m[1], n + 1); const r = /^var\((--[\w-]+)\)$/.exec(v); if (r) { if (!(r[1] in now)) throw new Error(`${r[1]} is used and never set`); return follow(now[r[1]], n + 1); } return v; };
  return Object.fromEntries(Object.entries(now).filter(([k]) => k.startsWith('--')).map(([k, v]) => [k, follow(v)]));
}

export function checkOutputs(b, files, { prefix = '', retired = [] } = {}) {
  const out = [], test = (id, say, fn) => { try { const wrong = fn(); out.push({ id, ok: !wrong, say: wrong ? `${say}: ${wrong}` : say }); } catch (e) { out.push({ id, ok: false, say: `${say}: ${e.message}` }); } }, id = kebab(b.id), css = readDeclarations(files['brand.css']), text = (f) => (typeof files[f] === 'string' ? files[f] : JSON.stringify(files[f])), role = (k) => `--${prefix}${kebab(k)}`;
  const looks = Object.values(b.themes).map((t) => ({ t, at: { id, dark: t.name === 'contrast_dark' || t.base === 'dark', more: !!t.more, season: t.region || t.more || ['light', 'dark'].includes(t.name) ? null : t.name, region: t.region || null } }));
  test('css', `brand.css gives every role in ${looks.length} themes the value in the file`, () => { for (const { t, at } of looks) { const got = resolveCSS(css, at); for (const [k, x] of Object.entries(t.roles)) if (got[role(k)] !== x.hex) return `${t.name} ${k} comes out as ${got[role(k)]}, not ${x.hex}`; } });
  test('css-contrast', 'every pair measured again from brand.css still passes', () => { for (const { t, at } of looks) { const got = resolveCSS(css, at), again = pairs({ ...t, roles: Object.fromEntries(Object.keys(t.roles).map((k) => [k, { hex: got[role(k)] }])) }).find((p) => !p.ok); if (again) return `${t.name}: ${again.fg} on ${again.bg} is ${again.ratio}:1`; } });
  test('css-more', 'high contrast holds in every season and region', () => { for (const t of extra(b)) for (const dark of [false, true]) { const got = resolveCSS(css, { id, dark, more: true, season: t.region ? null : t.name, region: t.region || null }), theme = b.themes[dark ? 'contrast_dark' : 'contrast'], bad = pairs({ ...theme, roles: Object.fromEntries(Object.keys(theme.roles).map((k) => [k, { hex: got[role(k)] }])) }).find((p) => !p.ok); if (bad) return `${t.name}: ${bad.fg} on ${bad.bg} is ${bad.ratio}:1`; } });
  test('tokens', 'every token alias resolves to the value in the file, theme by theme', () => { const base = files['tokens/base.tokens.json'], res = files['tokens/brand.resolver.json']; if (res.version !== '2025.10' || !res.resolutionOrder?.length) return 'the resolver lacks version or resolutionOrder'; for (const [name, [{ $ref }]] of Object.entries(res.modifiers.theme.contexts)) { const doc = files[`tokens/${$ref}`]; if (!doc) return `${$ref} is named and not written`; const whole = { ...base, ...doc }; for (const { path, token, type } of flattenTokens(whole)) { if (!type) return `${path.join('.')} has no type`; if (path.some((p) => /^\$|[{}.]/.test(p))) return `"${path.join('.')}" is not an allowed name`; const v = resolveValue(whole, token.$value); if (path[0] === 'role' && v.hex !== b.themes[name].roles[path[1]].hex) return `${name} ${path[1]} is ${v.hex}`; } } });
  test('design', 'DESIGN.md has one heading of each name, one key of each name, and references that lead somewhere', () => { const t = files['DESIGN.md'], front = /^---\n([\s\S]*?)\n---\n/.exec(t)?.[1]; if (!front) return 'no front matter'; const heads = [...t.matchAll(/^## (.+)$/gm)].map((m) => m[1]), twice = heads.find((h, i) => heads.indexOf(h) !== i); if (twice) return `"${twice}" is there twice`; const keys = [], path = []; for (const l of front.split('\n')) { const m = /^( *)([\w-]+):/.exec(l); if (!m) return `"${l}" is not a key`; path.length = m[1].length / 2; path.push(m[2]); keys.push(path.join('.')); } const k2 = keys.find((k, i) => keys.indexOf(k) !== i); if (k2) return `${k2} is there twice`; for (const m of front.matchAll(/\{([\w.-]+)\}/g)) if (!keys.includes(m[1])) return `{${m[1]}} leads nowhere`; if (!keys.includes('colors.primary')) return 'no primary colour'; const lock = readLock(t); return lock?.colours?.length ? null : 'its lock block cannot be read'; });
  test('retired', 'nothing written for new work carries an old colour or an old mark', () => { const old = (b.rebrand?.from?.colors || []).filter((h) => HEX.test(h) && !Object.values(b.colors).some((c) => difference(c.hex, h) < 0.5)).map((h) => h.toLowerCase()); for (const f of Object.keys(files).filter((x) => x !== 'switch-list.csv' && !/\.(png|jpe?g|webp|pdf|pptx|docx)$/i.test(x))) { const t = text(f).toLowerCase(), hit = old.find((h) => t.includes(h)); if (hit) return `${f} has ${hit}`; } const hash = new Set(retired.map((r) => r.source).filter(Boolean)); const mark = Object.keys(files).find((f) => /\.svg$/i.test(f) && hash.has(files[f])); return mark ? `${mark} is a retired mark` : null; });
  test('guide', 'every file the guide names was written', () => { const t = files['guide.html']; for (const l of b.logos.slice(0, 4)) if (l.file && t.includes(`>${l.file}<`) && !(inside(l.file) in files)) return l.file; if (/undefined|NaN|\[object/.test(t)) return 'a value is missing on the page'; });
  if (files['switch-list.csv']) test('list', 'the switch list has a row for every place, and no cell a spreadsheet would run', () => { const rows = files['switch-list.csv'].slice(1).trim().split('\r\n'); if (rows.length - 1 < (b.rebrand.places || []).length) return `${rows.length - 1} rows for ${b.rebrand.places.length} places`; const bad = rows.find((l) => /(^|,)"?[=+@]/.test(l)); return bad ? bad.slice(0, 60) : null; });
  test('adcp', 'the AdCP file has what its schema asks for', () => { const d = files['adcp.brand.json']; if (!/^[a-z0-9_]+$/.test(d.id)) return `id "${d.id}"`; if (!d.names?.length || d.names.some((n) => Object.keys(n).length !== 1)) return 'names'; for (const [k, a] of Object.entries(d.colors)) if (!Array.isArray(a) || a.some((h) => !/^#[0-9A-F]{6}$/.test(h))) return `colour ${k}`; for (const l of d.logos || []) if (!/^https?:\/\//.test(l.url)) return `${l.id} has no web address`; return JSON.stringify(d).includes('null') ? 'an empty value' : null; });
  return out;
}
