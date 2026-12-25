#!/usr/bin/env node
/**
 * second-nature · real.mjs
 *
 * For a thing that has to look as if it were there. It gives the facts a picture gives away when they are wrong: the real size, what it is
 * made of in numbers, what it weighs and when it tips, how its edges and its wear look, where the lamp goes, what lens to stand behind.
 * And it says what in a scene, a model or a picture cannot be.
 *
 *   node real.mjs object "mug"                                   a sheet for a known thing: size, mass, materials, lamp, lens, a scene to start from
 *   node real.mjs object "vase" --size 120x260x120 --of porcelain --wall 5 --shape cylinder     a thing of your own, in mm
 *   node real.mjs material porcelain [--as trace|three|gltf|openpbr]   one material in numbers, and as the code of one tool
 *   node real.mjs list [materials|objects]
 *   node real.mjs check model.glb [--is mug]                      materials that cannot be, and a size that is not this thing's
 *   node real.mjs check materials.json                            a list of your own: [{ name, color, metal, rough, ior, transmission, thickness }]
 *   node real.mjs check render.png                                burnt whites, drowned blacks, grain, a picture with no dark and no light
 *   --dir <folder>  the project, whose own .second-nature/materials.json and objects.json join in        --json   data
 *
 * What it knows is in assets/materials.json and assets/objects.json, and each entry says how far to trust it. Optics marked "estimate" and
 * every figure for grip and bounce are ours and unmeasured. It cannot say that a picture looks real: that takes people who have not seen it
 * made (sn judge). It says what would stop them.
 *
 * Exits: 0 ok, 1 something cannot be, 2 not usable as asked. Exports: load, material, object, volume, sheet, as, checkMaterials,
 * checkModel, checkPicture, rig, text. Importing runs nothing.
 */
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const asset = (f) => fileURLToPath(new URL(`../assets/${f}`, import.meta.url)), json = (f) => { try { return JSON.parse(readFileSync(f, 'utf8')); } catch { return {}; } };
const usage = (message) => Object.assign(new Error(message), { code: 'EUSAGE' }), plain = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const r3 = (n) => Number(n.toPrecision(3)), mm = (m) => (m >= 1000 ? `${r3(m / 1000)} m` : `${r3(m)} mm`), grams = (g) => (g >= 1000 ? `${r3(g / 1000)} kg` : `${r3(g)} g`);
/** Linear light to the 0–255 of a colour picker, and back. */
const toSRGB = (v) => Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)), toLinear = (c) => { const v = c / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
const hex = (c) => `#${c.map((v) => toSRGB(v).toString(16).padStart(2, '0')).join('')}`, light = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];

/** Everything known: { classes, materials, objects }. A project's own entries come first and replace ours of the same name. */
export function load({ dir = '.' } = {}) {
  const ours = json(asset('materials.json')), things = json(asset('objects.json')), mine = json(join(resolve(dir), '.second-nature', 'materials.json')), own = json(join(resolve(dir), '.second-nature', 'objects.json'));
  const first = (a = [], b = []) => [...a, ...b.filter((x) => !a.some((y) => y.id === x.id))];
  return { classes: { ...ours.classes, ...mine.classes }, materials: first(mine.materials, ours.materials), objects: first(own.objects, things.objects) };
}
const find = (list, name) => { const n = plain(name); if (!n) return null; const said = (x) => [x.id, x.name, ...(x.words || [])].map(plain); return list.find((x) => said(x).includes(n)) || list.filter((x) => said(x).some((w) => ` ${n} `.includes(` ${w} `))).sort((a, b) => Math.max(...said(b).filter((w) => ` ${n} `.includes(` ${w} `)).map((w) => w.length)) - Math.max(...said(a).filter((w) => ` ${n} `.includes(` ${w} `)).map((w) => w.length)))[0] || null; };
/** One material by its name or one of the names people give it. Null when nobody wrote it down. */
export const material = (name, o) => find(load(o).materials, name);
/** One everyday thing by its name. Null when nobody wrote it down. */
export const object = (name, o) => find(load(o).objects, name);

/**
 * How much stuff is in a thing: { solid, material, comHeight } in cubic metres and metres, from its shape, its size in mm (width, height, depth;
 * for a cylinder and a sphere the width is the diameter) and, when it is hollow, the thickness of its wall. A hollow cylinder is open at the top.
 */
export function volume(shape, [w, h, d = w], wall = null) {
  const t = wall && wall > 0 ? wall : null, m3 = 1e-9;
  if (shape === 'cylinder') { const R = w / 2, full = Math.PI * R * R * h; if (!t || t >= R) return { solid: full * m3, material: full * m3, comHeight: h / 2000 }; const side = Math.PI * h * (R * R - (R - t) ** 2), base = Math.PI * (R - t) ** 2 * t; return { solid: full * m3, material: (side + base) * m3, comHeight: (side * h / 2 + base * t / 2) / (side + base) / 1000 }; }
  if (shape === 'sphere') { const full = Math.PI / 6 * w * h * d, inner = t && 2 * t < Math.min(w, h, d) ? Math.PI / 6 * (w - 2 * t) * (h - 2 * t) * (d - 2 * t) : 0; return { solid: full * m3, material: (full - inner) * m3, comHeight: h / 2000 }; }
  if (shape === 'box') { const full = w * h * d, inner = t && 2 * t < Math.min(w, h, d) ? (w - 2 * t) * (h - 2 * t) * (d - 2 * t) : 0; return { solid: full * m3, material: (full - inner) * m3, comHeight: h / 2000 }; }
  throw usage(`A shape is a cylinder, a box or a sphere, not "${shape}".`);
}

/** One material as the code of one tool: 'trace' (assets/trace.js), 'three' (MeshPhysicalMaterial), 'gltf' (a glTF 2.0 material), 'openpbr'. */
export function as(m, tool = 'trace') {
  const rough = r3((m.rough[0] + m.rough[1]) / 2), col = m.color || (m.metal ? [0.9, 0.9, 0.9] : [0.5, 0.5, 0.5]), clear = !m.color && !m.metal && ['glass', 'liquid', 'gem'].includes(m.class), tint = m.tint || [1, 1, 1], per = (m.per || 10) / 1000, v = (a) => `[${a.map(r3).join(', ')}]`, deep = m.scatter >= 1.5; // in trace.js light that goes in a millimetre costs four times the samples and reads as wax: left out below 1.5 mm
  if (tool === 'trace') return m.metal ? `metal(${v(col)}, ${rough})` : clear ? `glass({ ior: ${m.ior}${rough ? `, rough: ${rough}` : ''}${m.tint ? `, tint: ${v(tint)}, per: ${per}` : ''}${m.dispersion ? `, dispersion: ${m.dispersion}` : ''} })` : m.coat ? `glaze(${v(col)}, ${m.coat}${deep ? `, { scatter: ${m.scatter / 1000}, rough: ${rough} }` : `, { rough: ${rough} }`})` : `matte(${v(col)}, { rough: ${rough}${m.ior && m.ior !== 1.5 ? `, ior: ${m.ior}` : ''}${deep ? `, scatter: ${m.scatter / 1000}` : ''} })`;
  if (tool === 'three') return `new THREE.MeshPhysicalMaterial({ color: '${hex(clear ? [1, 1, 1] : col)}', metalness: ${m.metal ? 1 : 0}, roughness: ${rough}${m.ior ? `, ior: ${m.ior}` : ''}${m.coat ? `, clearcoat: 1, clearcoatRoughness: ${m.coat}` : ''}${clear ? `, transmission: 1, thickness: /* the real wall, in metres */ 0.003${m.tint ? `, attenuationColor: '${hex(tint)}', attenuationDistance: ${per}` : ''}` : ''}${m.sheen ? `, sheen: ${m.sheen}` : ''}${m.dispersion ? `, dispersion: ${m.dispersion}` : ''} })`;
  if (tool === 'gltf') { const ext = {}; if (m.ior && m.ior !== 1.5) ext.KHR_materials_ior = { ior: m.ior }; if (m.coat) ext.KHR_materials_clearcoat = { clearcoatFactor: 1, clearcoatRoughnessFactor: m.coat }; if (clear) { ext.KHR_materials_transmission = { transmissionFactor: 1 }; ext.KHR_materials_volume = { thicknessFactor: 0.003, ...(m.tint ? { attenuationColor: tint.map(r3), attenuationDistance: per } : {}) }; } if (m.sheen) ext.KHR_materials_sheen = { sheenColorFactor: [m.sheen, m.sheen, m.sheen].map(r3), sheenRoughnessFactor: 0.5 }; if (m.dispersion) ext.KHR_materials_dispersion = { dispersion: m.dispersion }; return JSON.stringify({ name: m.name, pbrMetallicRoughness: { baseColorFactor: [...(clear ? [1, 1, 1] : col).map(r3), 1], metallicFactor: m.metal ? 1 : 0, roughnessFactor: rough }, ...(Object.keys(ext).length ? { extensions: ext } : {}) }, null, 2); }
  if (tool === 'openpbr') return JSON.stringify({ base_color: (clear ? [1, 1, 1] : col).map(r3), base_metalness: m.metal ? 1 : 0, specular_roughness: rough, ...(m.ior ? { specular_ior: m.ior } : {}), ...(m.coat ? { coat_weight: 1, coat_roughness: m.coat } : {}), ...(clear ? { transmission_weight: 1, ...(m.tint ? { transmission_color: tint.map(r3), transmission_depth: per } : {}) } : {}), ...(m.scatter ? { subsurface_weight: 1, subsurface_radius: m.scatter / 1000 } : {}), ...(m.sheen ? { fuzz_weight: m.sheen } : {}) }, null, 2);
  throw usage(`--as takes trace, three, gltf or openpbr, not "${tool}".`);
}

/** The lamp set-up of references/motion/light.md, section 4, that suits a class of material, in a line. */
const LAMPS = {
  'Product, matt': 'a large box 45° to the side and 45° up, as wide as the thing is far, and a white card opposite. About 3:1. The form turns from light to dark once.',
  'Product, glossy': 'a long strip at 100° to 120° round from the camera, so that its reflection runs down one edge, and a thinner strip on the other side. About 4:1. Clean lines with soft ends.',
  'Clear glass, dark edges': 'a bright panel behind it, only as big as the frame, nothing in front, and black cards just out of frame. The outline is drawn in black.',
  'Clear glass, bright edges': 'black behind it and a large light behind that, reaching past it on all sides. The outline is drawn in light.',
  'Metal, round': 'a white tent with one dark strip. It shows its surroundings and nothing else: the dark strip gives the roundness.',
  Food: 'a window from 120° to 150° round from the camera, low, and a white card in front. About 3:1. Shine on wet parts, light through thin ones.',
  Fabric: 'a hard light at 80° to 90° round from the camera and only 10° to 20° up, with a weak fill. About 5:1. The weave casts shadows.',
};

/** Each set-up as lamps: [degrees round from the camera, degrees up, width, height, distance (all in sizes of the thing), strength against the key]. */
const RIGS = {
  'Product, matt': [[45, 45, 5, 5, 5, 1]],
  'Product, glossy': [[110, 20, 1.6, 6, 5, 1], [-100, 15, 0.8, 5, 5, 0.25]],
  'Clear glass, dark edges': [[180, 8, 6, 6, 5, 1]],
  'Clear glass, bright edges': [[140, 10, 2, 6, 5, 1], [-140, 10, 2, 6, 5, 1]],
  'Metal, round': [[0, 80, 10, 10, 6, 1], [95, 15, 6, 6, 6, 0.5], [180, 35, 10, 8, 6, 0.6]],
  Food: [[135, 30, 5, 4, 5, 1]],
  Fabric: [[85, 15, 1, 1, 8, 1]],
};
/**
 * The lamps of a set-up as `softboxes` for trace.js: rectangles that face the thing. `big` is the size of the thing in metres, `from` where the
 * camera stands. Each is as bright as the lamp of the demo scene at its distance, so that exposure 0.5 holds: a larger or nearer lamp is dimmer per area.
 */
export function rig(name, big, from = [0.42, 0.3, 0.86]) {
  const rad = Math.PI / 180, cam = Math.atan2(from[0], from[2]), unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  return (RIGS[name] || RIGS['Product, matt']).map(([round, up, w, h, far, strength]) => {
    const a = cam + round * rad, e = up * rad, W = w * big, H = h * big, D = far * big, c = [D * Math.cos(e) * Math.sin(a), D * Math.sin(e) + big / 2, D * Math.cos(e) * Math.cos(a)], n = unit([-c[0], big / 2 - c[1], -c[2]]), t = [-Math.cos(a), 0, Math.sin(a)], u = cross(n, t);
    const e1 = t.map((x) => x * W), e2 = u.map((x) => x * H), origin = c.map((x, i) => x - e1[i] / 2 - e2[i] / 2), level = 0.54 / (W * H / (D * D)) * strength; // 0.54: the demo's lamp, its area over its distance squared
    return { rect: [origin, e1, e2].map((v) => v.map(r3)), light: [9, 8.6, 8].map((x) => r3(x * level)) };
  });
}

/**
 * Everything a picture of one thing has to get right. `what` is a name from objects.json or your own; size in mm; `of` material names.
 * Returns { name, known, shape, size, wall, materials, mass, tips, edge, marks, lamp, lens, scene, unsure }.
 */
export function sheet(what, { dir = '.', size = null, of = null, wall, shape = null } = {}) {
  const all = load({ dir }), known = find(all.objects, what), dims = size || known?.size, form = shape || known?.shape || 'box', names = of?.length ? of : known?.of || [], unsure = [];
  if (!dims) throw usage(`"${what}" is not among the things written down (sn real list objects). Give its size in mm: --size 120x260x120, and --of <material>.`);
  if (!names.length) throw usage(`Say what it is made of: --of porcelain (sn real list materials).`);
  const mats = names.map((n) => { const m = find(all.materials, n); if (!m) throw usage(`"${n}" is not among the materials written down (sn real list materials).`); return m; }), first = mats[0], cls = all.classes[first.class] || {};
  const t = wall === undefined ? known?.wall ?? null : wall, v = volume(form, dims, t), [w, h, d = w] = dims, foot = form === 'sphere' ? 0 : Math.min(w, d) / 2000;
  const worked = first.density ? v.material * first.density * 1000 : null, mass = { table: known?.mass || null, worked: worked ? r3(worked) : null };
  if (!first.density) unsure.push(`${first.name} has no density written down: its mass cannot be worked out.`);
  if (known?.source === 'typical' && !size) unsure.push('The size is a common one, remembered and not measured: measure yours.');
  if (mats.some((m) => m.optics === 'estimate')) unsure.push(`The optics of ${mats.filter((m) => m.optics === 'estimate').map((m) => m.name).join(', ')} are our estimate: photograph a sample.`);
  if (mass.table && mass.worked && (mass.worked < mass.table[0] * 0.6 || mass.worked > mass.table[1] * 1.5)) unsure.push(`Worked out from its shape it is ${grams(mass.worked)}, which is far from the ${grams(mass.table[0])} to ${grams(mass.table[1])} such things weigh: the shape here is a plain ${form}, the real one is not.`);
  // a lens as a photographer of small things would use it: 85 mm on a 36 by 24 mm frame, the thing filling six tenths of the height
  const focal = 85, tall = Math.max(h, w, d || 0), far = focal * tall / (0.6 * 24), blur = (stop) => 2 * stop * 0.03 * far * far / (focal * focal), edge = cls.edge || null;
  const px = edge ? edge.map((e) => r3(e * 0.6 * 1000 / tall)) : null, com = v.comHeight, tip = foot && com ? r3(Math.atan(foot / com) * 180 / Math.PI) : null;
  const R = w / 2000, H = h / 1000, T = (t || 0) / 1000, er = edge ? r3(edge[0] / 1000) : 0, mcode = as(first, 'trace');
  const solid = form === 'cylinder' ? (t ? `revolve([[0, 0], [${r3(R)}, 0], [${r3(R)}, ${r3(H)}], [${r3(R - T)}, ${r3(H)}], [${r3(R - T)}, ${r3(T)}], [0, ${r3(T)}]])` : `cylinder(${r3(R)}, ${r3(H)}, ${er})`) : form === 'sphere' ? `ellipsoid(${r3(R)}, ${r3(H / 2)}, ${r3(d / 2000)}).at(0, ${r3(H / 2)}, 0)` : `box(${r3(w / 1000)}, ${r3(H)}, ${r3(d / 1000)}, ${er}).at(0, ${r3(H / 2)}, 0)`;
  const D = far / 1000, big = tall / 1000, scene = [
    `import { tracer, box, cylinder, ellipsoid, revolve, matte, glaze, metal, glass } from './trace.js'; // metres, y up`,
    `const scene = {`,
    `  camera: { from: [${r3(D * 0.42)}, ${r3(H * 0.5 + D * 0.3)}, ${r3(D * 0.86)}], at: [0, ${r3(H * 0.5)}, 0], focal: ${focal}, fstop: 11, exposure: 0.5 },`,
    `  objects: [`,
    `    { name: 'table', shape: box(${r3(big * 14)}, 0.04, ${r3(big * 14)}).at(0, -0.02, 0), material: matte([0.46, 0.28, 0.125], { rough: 0.6 }) },`,
    `    { name: '${plain(known?.name || what).replace(/ /g, '-')}', shape: ${solid}, material: ${mcode} },`,
    `  ],`,
    `  softboxes: ${JSON.stringify(rig(cls.lamp, big)).replace(/"/g, '').replace(/,/g, ', ').replace(/:/g, ': ')}, // ${cls.lamp || 'Product, matt'}: each faces the thing`,
    `  sky: { zenith: [0.25, 0.27, 0.3], horizon: [0.3, 0.3, 0.3], ground: [0.1, 0.1, 0.1] },`,
    `};`,
  ];
  return {
    name: known?.name || what, known: known ? { id: known.id, source: known.source, note: known.note || '' } : null, shape: form, size: dims, wall: t, materials: mats.map((m) => ({ id: m.id, name: m.name, class: m.class, color: m.color, metal: m.metal, ior: m.ior, rough: m.rough, density: m.density, coat: m.coat || null, scatter: m.scatter || null, optics: m.optics, note: m.note || '' })),
    mass, tips: tip, comHeight: r3(com * 1000), grip: cls.grip || null, bounce: cls.bounce || null, edge, edgePx: px, marks: cls.marks || [], lamp: { name: cls.lamp || 'Product, matt', how: LAMPS[cls.lamp] || LAMPS['Product, matt'] }, lens: { focal, far: r3(far), sharp: { 8: r3(blur(8)), 16: r3(blur(16)) } }, scene, unsure,
  };
}

/** The sheet as lines for a person. */
export function text(s) {
  const m = s.materials[0], out = [`${s.name[0].toUpperCase()}${s.name.slice(1)}, as it is`, `  Size      ${s.size.map((x) => r3(x)).join(' × ')} mm (width, height, depth)${s.shape === 'cylinder' || s.shape === 'sphere' ? ', the width being the diameter' : ''}${s.wall ? `; the wall ${s.wall} mm thick` : ''}. Model it in metres: ${s.size.map((x) => r3(x / 1000)).join(' × ')}.`];
  if (s.known?.note) out.push(`            ${s.known.note[0].toUpperCase()}${s.known.note.slice(1)}.`);
  out.push(`  Mass      ${s.mass.table ? `${s.mass.table[0] === s.mass.table[1] ? grams(s.mass.table[0]) : `${grams(s.mass.table[0])} to ${grams(s.mass.table[1])}`}${s.mass.worked ? `; from this shape in ${m.name}: ${grams(s.mass.worked)}` : ''}` : s.mass.worked ? `${grams(s.mass.worked)}, from this shape in ${m.name} at ${m.density} kg per cubic metre` : 'not known'}.${s.tips ? ` Its weight sits ${mm(s.comHeight)} up; it tips over when leaned more than ${s.tips}°.` : s.shape === 'sphere' ? ' It rolls: something has to stop it, and that shows.' : ''}`);
  if (s.grip) out.push(`  In motion It keeps ${s.bounce[0]} to ${s.bounce[1]} of its speed off a hard floor and grips a wooden table at ${s.grip[0]} to ${s.grip[1]} (orders of size, ours: tune by eye).`);
  for (const x of s.materials) out.push(`  Made of   ${x.name}: ${x.metal ? `metal, reflecting ${x.color.join(' ')}` : x.color ? `colour ${x.color.join(' ')} (${hex(x.color)} on a screen)` : ['glass', 'liquid', 'gem'].includes(x.class) ? 'clear' : 'colour by pigment or dye'}${x.ior ? `, index ${x.ior}` : ''}, roughness ${x.rough[0] === x.rough[1] ? x.rough[0] : `${x.rough[0]} to ${x.rough[1]}`}${x.coat ? `, under a clear coat of roughness ${x.coat}` : ''}${x.scatter ? `, light goes ${x.scatter} mm in` : ''}.${x.note ? ` ${x.note[0].toUpperCase()}${x.note.slice(1)}.` : ''}`);
  if (s.edge) out.push(`  Edges     No edge is sharp: ${s.edge[0]} to ${s.edge[1]} mm here, which is ${s.edgePx[0]} to ${s.edgePx[1]} px in a picture 1,000 px high. ${s.edgePx[1] < 1.5 ? 'Too fine to see at that size: keep the line of light it catches, by a normal or a bump.' : 'Wide enough to catch a line of light: model it.'}`);
  out.push(`  Wear      ${s.marks.join('; ')}.`, `  Lamp      ${s.lamp.name}: ${s.lamp.how}`, `  Lens      ${s.lens.focal} mm from ${mm(s.lens.far)} away. A photograph taken so is sharp over ${mm(s.lens.sharp[8])} at f/8 and ${mm(s.lens.sharp[16])} at f/16: blur what lies beyond that, and no more. More blur makes a miniature, none makes a drawing.`);
  out.push('', 'A scene to start from (assets/trace.js; references/motion/light.md, section 13):', ...s.scene.map((l) => `  ${l}`));
  if (s.unsure.length) out.push('', 'Not sure:', ...s.unsure.map((u) => `  ${u}`));
  out.push('', 'Then: sn real check <what you made>, and people who did not see it made (sn judge). Nothing here can say that it looks real.');
  return out.join('\n');
}

/**
 * What cannot be in a list of materials: [{ name, color: [r, g, b] linear, metal: 0 to 1, rough, ior, transmission, thickness, textured }].
 * Returns [{ id, stop, name, says, do }]. `stop` findings are things light does not do; the others are habits that give a drawing away.
 */
export function checkMaterials(list) {
  const out = [], add = (id, stop, name, says, fix) => out.push({ id, stop, name, says, do: fix });
  for (const m of list) {
    const name = m.name || 'unnamed', c = Array.isArray(m.color) ? m.color.slice(0, 3) : null, y = c ? light(c) : null, metal = Number(m.metal ?? 0), rough = m.rough ?? null, glassy = Number(m.transmission || 0) > 0.5;
    if (c && c.some((v) => v < 0 || v > 1)) add('range', true, name, `a colour of ${c.map(r3).join(' ')}: a part is outside 0 to 1`, 'Colours are linear and between 0 and 1.');
    else if (c && metal < 0.5 && !glassy && y > 0.9) add('too-bright', true, name, `sends back ${Math.round(y * 100)}% of the light. Fresh snow sends back 85, white paint 80`, 'Keep base colour under 0.9. If it has to be brighter, add light.');
    else if (c && metal < 0.5 && !glassy && y < 0.02 && !m.textured) add('too-dark', false, name, `sends back ${r3(y * 100)}% of the light. Charcoal and tyre rubber send back 2`, 'Nothing is darker than soot. Lift it to 0.02 or more and let the shadow make it dark.');
    if (metal > 0.1 && metal < 0.9 && !m.textured) add('half-metal', true, name, `is ${Math.round(metal * 100)}% metal`, 'A thing is metal or it is not. Rust, paint and dust lie on top with a hard mask.');
    if (c && metal >= 0.9 && y < 0.45) add('dark-metal', true, name, `is a metal that reflects ${Math.round(y * 100)}% straight on. Iron, the darkest common one, reflects 51`, 'For a metal the colour is its reflection: 0.5 to 1. A dark metal is a dirty or coated one: put that on top.');
    if (rough !== null && (rough < 0 || rough > 1)) add('range', true, name, `a roughness of ${rough}`, 'Roughness is between 0 and 1.');
    else if (rough === 0 && !glassy && metal < 0.9) add('mirror', false, name, 'has a roughness of exactly 0', 'Only still water and new glass are that smooth. Try 0.05 to 0.15, and let it vary.');
    else if (rough !== null && !m.textured && !glassy) add('even', false, name, `is evenly ${rough} rough all over`, 'Nothing real is evenly shiny. Let roughness wander by 0.05 to 0.15 with wear and touch.');
    if (m.ior != null && (m.ior < 1 || m.ior > 2.6)) add('index', true, name, `an index of ${m.ior}`, 'Water is 1.33, glass 1.5, diamond 2.42. Nothing common is outside 1 to 2.6.');
    if (glassy && !(Number(m.thickness) > 0)) add('thin-glass', false, name, 'is see-through and has no thickness', 'Glass drawn as a skin does not bend light. Give it its real wall, and model the liquid as a solid of its own.');
    if (glassy && metal >= 0.5) add('glass-metal', true, name, 'is both see-through and metal', 'Metal lets no light through.');
  }
  return out;
}

/** A model file (.glb, .gltf): its materials, and its size against the thing it is said to be (`is`). Returns { size, findings }. */
export async function checkModel(file, { is = null, dir = '.' } = {}) {
  const { readModel, inspect } = await import('./mesh.mjs'), model = readModel(file), facts = inspect(model), g = model.json;
  const list = (g.materials || []).map((m) => { const p = m.pbrMetallicRoughness || {}, e = m.extensions || {}; return { name: m.name || 'unnamed', color: p.baseColorFactor ? p.baseColorFactor.slice(0, 3) : p.baseColorTexture ? null : [1, 1, 1], metal: p.metallicFactor ?? 1, rough: p.roughnessFactor ?? 1, ior: e.KHR_materials_ior?.ior ?? null, transmission: e.KHR_materials_transmission?.transmissionFactor || 0, thickness: e.KHR_materials_volume?.thicknessFactor || 0, textured: !!(p.baseColorTexture || p.metallicRoughnessTexture) }; });
  const findings = checkMaterials(list), size = facts.size || [0, 0, 0], big = Math.max(...size);
  if (big > 0 && (big < 0.002 || big > 200)) findings.push({ id: 'scale', stop: true, name: facts.file, says: `is ${r3(big)} m across`, do: 'A glTF is in metres. This looks like millimetres or inches left as they were: scale it on export.' });
  const thing = is ? object(is, { dir }) : null; if (is && !thing) throw usage(`"${is}" is not among the things written down (sn real list objects).`);
  if (thing && big > 0) { const real = Math.max(...thing.size) / 1000, by = big / real; if (by > 1.5 || by < 0.67) findings.push({ id: 'size', stop: true, name: facts.file, says: `is ${r3(big * 1000)} mm across, and a ${thing.name} is ${r3(real * 1000)}`, do: `Scale it by ${r3(1 / by)}. Blur, shadow softness and how far light goes in all give the size away.` }); }
  return { file: facts.file, size, materials: list.length, findings };
}

/** A rendered picture (.png): what a photograph of a real thing does not have. Returns { width, height, facts, findings }. */
export async function checkPicture(file) {
  const { decodePNG } = await import('./eye/raster.mjs'), { width, height, data } = decodePNG(readFileSync(file)), n = width * height, findings = [];
  let white = 0, black = 0, sum = 0, lo = 255, hi = 0, seen = 0; const L = new Float32Array(n);
  for (let i = 0; i < n; i++) { const a = data[i * 4 + 3]; if (a < 8) { L[i] = -1; continue; } const r = data[i * 4], g = data[i * 4 + 1], b = data[i * 4 + 2], y = 0.2126 * r + 0.7152 * g + 0.0722 * b; L[i] = y; seen++; sum += y; if (r >= 254 && g >= 254 && b >= 254) white++; if (r <= 1 && g <= 1 && b <= 1) black++; if (y < lo) lo = y; if (y > hi) hi = y; }
  if (!seen) throw usage('The picture is empty.');
  // grain: the middle value of how far each pixel stands from its four neighbours. Edges are few and do not move a middle value; noise is everywhere and does.
  // For noise of spread s that difference has a middle value of 3.02 s (Immerkaer 1996 uses the same mask; the constant is worked out here, not taken from the paper).
  // Taken in tiles of 24 px, because a render is often clean on the table and noisy on the one thing that matters: `grain` is the whole picture, `worst` its grainiest tenth.
  const TILE = 24, tiles = new Map(), laps = []; for (let y = 1; y < height - 1; y++) for (let x = 1; x < width - 1; x++) { const i = y * width + x, c = L[i], a = L[i - 1], b = L[i + 1], u = L[i - width], d = L[i + width]; if (c < 0 || a < 0 || b < 0 || u < 0 || d < 0) continue; const v = Math.abs(4 * c - a - b - u - d), k = Math.floor(y / TILE) * 4096 + Math.floor(x / TILE); laps.push(v); if (!tiles.has(k)) tiles.set(k, []); tiles.get(k).push(v); }
  const mid = (l) => { l.sort((a, b) => a - b); return l.length ? l[l.length >> 1] / 3.02 : 0; }, each = [...tiles.values()].filter((l) => l.length >= TILE * TILE / 2).map(mid).sort((a, b) => a - b), grain = mid(laps), worst = each.length ? each[Math.floor(each.length * 0.9)] : grain, flat = laps.length;
  const facts = { burnt: r3(100 * white / seen), drowned: r3(100 * black / seen), mean: r3(sum / seen / 255), range: [Math.round(lo), Math.round(hi)], grain: r3(grain), worst: r3(worst) };
  const add = (id, stop, says, fix) => findings.push({ id, stop, name: file, says, do: fix });
  if (facts.burnt > 2) add('burnt', true, `${facts.burnt}% of it is pure white`, 'A sensor keeps detail up to the brightest thing but the lamp itself. Lower the exposure or use a tone curve that rolls off (PBR Neutral, AgX), and let only the small highlights burn.');
  if (facts.drowned > 5) add('drowned', false, `${facts.drowned}% of it is pure black`, 'Shadows in a room are lit by the room. Add a weak fill or a sky, or lift the ground.');
  if (hi - lo < 120) add('flat', false, `its darkest and its lightest are only ${Math.round(hi - lo)} of 255 apart`, 'One clear light: a side that is lit, a side that is not, and a dark line where the thing stands.');
  if (facts.grain > 2.5 || facts.worst > 6) add('grainy', false, `${facts.grain > 2.5 ? 'it' : 'its grainiest tenth'} flickers by about ${facts.grain > 2.5 ? facts.grain : facts.worst} of 255 from pixel to pixel`, 'If that is noise and not a texture you put there: take more samples, or light the scene through a window so that paths find the light. Do not smooth it until cloth looks like wax.');
  else if (facts.grain < 0.45 && flat > 2000) add('too-clean', false, 'neighbouring pixels are perfectly even', 'A photograph has a little grain and its flat areas are never one value: add a hair of noise after everything else, and let roughness vary.');
  return { file, width, height, facts, findings };
}

const isMain = () => { try { return import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href; } catch { return false; } };
if (isMain()) {
  const argv = process.argv.slice(2), VALUE = ['--dir', '--as', '--size', '--of', '--wall', '--shape', '--is'], take = (n) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : null; }, asJson = argv.includes('--json'), words = argv.filter((a, i) => !a.startsWith('--') && !VALUE.includes(argv[i - 1])), dir = take('--dir') || '.';
  const told = (found, head) => { const stops = found.filter((f) => f.stop); console.log([head, ...found.map((f) => `  ${f.stop ? 'CANNOT BE' : 'gives it away'}  ${f.name} ${f.says}.\n      ${f.do}`), found.length ? '' : '  Nothing here that cannot be. That is not the same as looking real: sn judge.'].join('\n').trimEnd()); process.exitCode = stops.length ? 1 : 0; };
  try {
    const odd = argv.find((a) => a.startsWith('--') && !['--json', '--help', '--solid', ...VALUE].includes(a)); if (odd) throw usage(`${odd} is not an option of this command.`);
    const [verb, ...rest] = words, name = rest.join(' ');
    if (!verb || argv.includes('--help')) { console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').match(/\/\*\*([\s\S]*?)\*\//)[1].replace(/^ \* ?/gm, '').trim()); process.exitCode = argv.includes('--help') ? 0 : 2; }
    else if (verb === 'list') { const all = load({ dir }), show = { materials: () => Object.keys(all.classes).map((c) => `${c.padEnd(9)} ${all.materials.filter((m) => m.class === c).map((m) => m.name).join(', ')}`).join('\n'), objects: () => all.objects.map((o) => `${o.name.padEnd(16)} ${o.size.join(' × ')} mm${o.mass ? `, ${o.mass[0] === o.mass[1] ? grams(o.mass[0]) : `${grams(o.mass[0])} to ${grams(o.mass[1])}`}` : ''} (${o.source})`).join('\n') }; if (name && !show[name]) throw usage('list takes materials or objects.'); console.log(asJson ? JSON.stringify(name ? all[name] : { materials: all.materials, objects: all.objects }, null, 2) : name ? show[name]() : `Materials\n${show.materials()}\n\nObjects\n${show.objects()}`); }
    else if (verb === 'material') { const m = material(name, { dir }); if (!m) throw usage(`"${name}" is not among the materials written down (sn real list materials).`); const tool = take('--as'); console.log(asJson ? JSON.stringify(m, null, 2) : tool ? as(m, tool) : [`${m.name} (${m.class}${m.optics === 'estimate' ? '; optics are our estimate' : ''})`, `  ${m.metal ? `metal, reflecting ${m.color.join(' ')}` : m.color ? `colour ${m.color.join(' ')}, ${hex(m.color)} on a screen` : 'clear, or coloured by pigment'}${m.ior ? ` · index ${m.ior}` : ''} · roughness ${m.rough.join(' to ')}${m.density ? ` · ${m.density} kg per cubic metre` : ''}`, ...(m.note ? [`  ${m.note[0].toUpperCase()}${m.note.slice(1)}.`] : []), `  Wear: ${(load({ dir }).classes[m.class]?.marks || []).join('; ')}.`, '', `  trace.js   ${as(m, 'trace')}`, `  three.js   ${as(m, 'three')}`, '  glTF, OpenPBR: --as gltf, --as openpbr'].join('\n')); }
    else if (verb === 'object') { if (!name) throw usage('Say which thing: sn real object "mug".'); const size = take('--size') ? take('--size').replace(/mm$/i, '').split(/[x×]/i).map(Number) : null; if (size && (size.length < 2 || size.some((v) => !(v > 0)))) throw usage('--size is width x height x depth in mm: 120x260x120.'); const s = sheet(name, { dir, size, of: take('--of') ? take('--of').split(',') : null, wall: argv.includes('--solid') ? null : take('--wall') ? Number(take('--wall')) : undefined, shape: take('--shape') }); console.log(asJson ? JSON.stringify(s, null, 2) : text(s)); }
    else if (verb === 'check') { const file = rest[0]; if (!file || !existsSync(file)) throw usage(`No such file: ${file || ''}`); const kind = extname(file).toLowerCase(); let r;
      if (kind === '.glb' || kind === '.gltf') r = await checkModel(file, { is: take('--is'), dir }); else if (kind === '.png') r = await checkPicture(file); else if (kind === '.json') { const list = JSON.parse(readFileSync(file, 'utf8')); r = { file, findings: checkMaterials(Array.isArray(list) ? list : list.materials || []) }; } else throw usage('check takes a .glb or .gltf model, a .json list of materials, or a .png picture.');
      if (asJson) { console.log(JSON.stringify(r, null, 2)); process.exitCode = r.findings.some((f) => f.stop) ? 1 : 0; } else told(r.findings, `${r.file}${r.size ? `: ${r.size.map((x) => r3(x * 1000)).join(' × ')} mm, ${r.materials} materials` : r.facts ? `: ${r.width} × ${r.height}, ${r.facts.burnt}% pure white, ${r.facts.drowned}% pure black, grain ${r.facts.grain}, in its grainiest tenth ${r.facts.worst}` : ''}`); }
    else throw usage(`"${verb}" is not a part of this command: object, material, list, check.`);
  } catch (e) { if (e.code !== 'EUSAGE' && e.code !== 'EPICTURE' && e.code !== 'ENOENT') throw e; console.error(e.message); process.exitCode = 2; }
}
