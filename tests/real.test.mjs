// Run: node tests/real.test.mjs  A thing that has to look real: its size, mass, materials, lamp and lens, and what in a model or a picture cannot be
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { as, checkMaterials, checkModel, checkPicture, kelvin, load, material, object, rig, sheet, text, volume } from '../skills/second-nature/scripts/real.mjs';
import { encodePNG } from '../skills/second-nature/scripts/eye/raster.mjs';
import { route } from '../skills/second-nature/scripts/start.mjs';

let passed = 0; const test = async (name, fn) => { await fn(); passed++; console.log(`  ok  ${name}`); };
const script = fileURLToPath(new URL('../skills/second-nature/scripts/real.mjs', import.meta.url)), run = (...a) => { const r = spawnSync(process.execPath, [script, ...a], { encoding: 'utf8' }); return { code: r.status, out: r.stdout + r.stderr }; };
const dir = mkdtempSync(join(tmpdir(), 'sn-real-')), near = (a, b, by = 0.02) => Math.abs(a - b) <= Math.abs(b) * by;
const picture = (file, width, height, at) => { const data = Buffer.alloc(width * height * 4); for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) { const v = Math.max(0, Math.min(255, Math.round(at(x, y)))), i = (y * width + x) * 4; data[i] = data[i + 1] = data[i + 2] = v; data[i + 3] = 255; } writeFileSync(join(dir, file), encodePNG({ width, height, data })); return join(dir, file); };
let seed = 7; const rand = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }, bell = () => { let s = 0; for (let i = 0; i < 6; i++) s += rand(); return (s - 3) / Math.sqrt(0.5); }; // a spread of about 1

console.log('What is written down');
await test('every material is whole, physically possible, and says how far its optics can be trusted', () => {
  const { classes, materials } = load(), ids = new Set(); assert.ok(materials.length >= 60);
  for (const m of materials) {
    assert.ok(!ids.has(m.id), `${m.id} stands twice`); ids.add(m.id); assert.ok(classes[m.class], `${m.id}: no class ${m.class}`); assert.match(m.optics, /^(table|estimate)$/, m.id);
    assert.ok(m.rough.length === 2 && m.rough[0] >= 0 && m.rough[0] <= m.rough[1] && m.rough[1] <= 1, `${m.id} roughness`); if (m.density !== null) assert.ok(m.density > 50 && m.density < 23000, `${m.id} density`);
    if (m.metal) { assert.ok(m.color && m.ior === null, `${m.id}: a metal has a reflection and no index`); } else assert.ok(m.ior >= 1.3 && m.ior <= 2.5, `${m.id} index`);
    if (m.color) assert.ok(m.color.every((v) => v >= 0 && v <= 1), `${m.id} colour`);
    for (const w of m.words) assert.equal(w, w.toLowerCase());
  }
  // our own table has to pass our own check: nothing in it is brighter than snow, half a metal or a dark metal
  assert.deepEqual(checkMaterials(materials.filter((m) => m.color).map((m) => ({ name: m.name, color: m.color, metal: m.metal ? 1 : 0, rough: (m.rough[0] + m.rough[1]) / 2, ior: m.ior, textured: true }))).filter((f) => f.stop), []);
  for (const c of Object.values(classes)) { assert.ok(c.marks.length >= 3 && c.lamp); if (c.edge) assert.ok(c.edge[0] > 0 && c.edge[0] <= c.edge[1]); }
});
await test('every thing has a size, a material that exists, and says whether its size is a standard or a common one', () => {
  const { objects, materials } = load(); assert.ok(objects.length >= 40);
  for (const o of objects) { assert.match(o.shape, /^(cylinder|box|sphere)$/, o.id); assert.ok(o.size.length === 3 && o.size.every((v) => v > 0), o.id); assert.match(o.source, /^(standard|typical)$/, o.id); for (const m of o.of) assert.ok(materials.some((x) => x.id === m), `${o.id} is made of "${m}", which is not written down`); if (o.mass) assert.ok(o.mass[0] > 0 && o.mass[0] <= o.mass[1], o.id); if (o.source === 'standard') assert.ok(o.note, `${o.id} names its standard`); }
  assert.deepEqual(object('credit card').size, [85.6, 0.76, 53.98]); assert.equal(object('a mug of tea').id, 'mug'); assert.equal(object('xyzzy'), null);
  assert.equal(material('glass').id, 'window-glass'); assert.equal(material('Stainless').id, 'stainless-steel'); assert.equal(material('a wooden thing').id, 'oak'); assert.equal(material('xyzzy'), null);
});
await test('a project adds its own, and they come first', () => {
  mkdirSync(join(dir, '.second-nature')); writeFileSync(join(dir, '.second-nature', 'materials.json'), JSON.stringify({ materials: [{ id: 'porcelain', name: 'porcelain', class: 'ceramic', words: [], color: [0.6, 0.6, 0.6], metal: false, ior: 1.5, rough: [0.3, 0.4], density: 2000, optics: 'estimate' }] }));
  assert.equal(material('porcelain', { dir }).density, 2000); assert.equal(material('porcelain').density, 2400); assert.equal(load({ dir }).materials.length, load().materials.length);
});

console.log('The sheet');
await test('how much stuff is in a thing: solid and hollow, and where its weight sits', () => {
  assert.ok(near(volume('box', [100, 100, 100]).material, 1e-3)); assert.ok(near(volume('cylinder', [100, 100, 100]).material, Math.PI * 0.05 * 0.05 * 0.1)); assert.ok(near(volume('sphere', [100, 100, 100]).material, Math.PI / 6 * 1e-3));
  const mug = volume('cylinder', [82, 95, 82], 4); assert.ok(near(mug.material, 1.1032e-4)); assert.ok(mug.comHeight < 0.0475 && mug.comHeight > 0.035); // an open cup is heavier at its base
  assert.ok(near(volume('box', [100, 100, 100], 10).material, 1e-3 - 0.512e-3)); assert.equal(volume('box', [10, 10, 10], 20).material, volume('box', [10, 10, 10]).material); // a wall thicker than the thing is no wall
  assert.throws(() => volume('pyramid', [1, 1, 1]), /cylinder, a box or a sphere/);
});
await test('a known thing: size, mass both ways, tipping, edges in pixels, wear, lamp, lens and a scene', () => {
  const s = sheet('mug'), t = text(s);
  assert.deepEqual([s.size, s.wall, s.mass.table, s.mass.worked, s.tips, s.materials[0].id, s.lamp.name], [[82, 95, 82], 4, [300, 380], 265, 45.4, 'porcelain', 'Product, glossy']);
  assert.equal(s.lens.far, 561); assert.ok(near(s.lens.sharp[8], 20.9, 0.01) && near(s.lens.sharp[16], 41.8, 0.01)); // 2 N c d² / f², c 0.03 mm
  assert.match(t, /Size {6}82 × 95 × 82 mm[^\n]*Model it in metres: 0\.082 × 0\.095 × 0\.082/); assert.match(t, /Mass {6}300 g to 380 g; from this shape in porcelain: 265 g\. Its weight sits 40\.4 mm up; it tips over when leaned more than 45\.4°/);
  assert.match(t, /Edges {5}No edge is sharp: 1 to 2 mm here, which is 6\.32 to 12\.6 px in a picture 1,000 px high\. Wide enough to catch a line of light: model it/); assert.match(t, /Wear {6}glaze pools in hollows/); assert.match(t, /More blur makes a miniature, none makes a drawing/);
  assert.match(t, /name: 'mug', shape: revolve\(\[\[0, 0\], \[0\.041, 0\], \[0\.041, 0\.095\], \[0\.037, 0\.095\], \[0\.037, 0\.006\], \[0, 0\.006\]\]\)\.round\(0\.0012\)\.union\(torus\(/, 'a mug has a handle'); assert.match(t, /material: glaze\(\[0\.75, 0\.75, 0\.72\], 0\.05, \{ rough: 0\.55, paint: '[^']+coatRough[^']+', bump: '[^']+' \}\)/, 'and a glaze that is not evenly shiny');
  assert.match(t, /name: 'ground', [^\n]*paint: '[^']*fbm[^\n]*\/\/ (white paper|linen|pale wood|concrete|slate):[^\n]*\n[^\n]*name: 'wall'/, 'it stands on a ground with its own surface, before a wall'); assert.match(t, /fstop: 8, exposure: (0\.8|0\.88|0\.95|1\.05|1\.3) \}/); assert.match(t, /const film = \{ glare: 0\.06, vignette: 0\.3 \};/); assert.match(t, /softboxes: \[\{rect: [^\n]*\}\], \/\/ Product, glossy: each faces the thing/); assert.match(t, /Not sure:\n {2}The size is a common one, remembered and not measured/); assert.match(t, /Nothing here can say that it looks real/);
});
await test('a thing of your own, a sphere that rolls, a fine edge, and what is not sure', () => {
  const vase = sheet('vase', { size: [120, 260, 120], of: ['porcelain'], wall: 5, shape: 'cylinder' }); assert.equal(vase.known, null); assert.ok(near(vase.mass.worked, 1240, 0.01)); assert.ok(vase.tips < 30); // tall and narrow: it tips sooner than the mug
  assert.match(text(sheet('tennis ball')), /It rolls: something has to stop it, and that shows/); assert.match(text(sheet('sheet of paper')), /Too fine to see at that size: keep the line of light it catches/);
  assert.match(text(sheet('pencil')), /The optics of pine are our estimate: photograph a sample/); assert.match(text(sheet('laptop')), /Worked out from its shape it is 2\.61 kg, which is far from the 1\.2 kg to 1\.4 kg such things weigh: the shape here is a plain box/); // a solid block of aluminium is not a laptop
  assert.throws(() => sheet('xyzzy'), /not among the things written down[^\n]*--size/); assert.throws(() => sheet('vase', { size: [1, 1, 1] }), /Say what it is made of/); assert.throws(() => sheet('vase', { size: [1, 1, 1], of: ['unobtainium'] }), /not among the materials/);
});
await test('one material as the code of four tools', () => {
  assert.equal(as(material('brass'), 'trace'), 'metal([0.9, 0.78, 0.42], 0.275)'); assert.equal(as(material('glass'), 'trace'), 'glass({ ior: 1.52, tint: [0.87, 0.95, 0.95], per: 0.01 })'); assert.match(as(material('oak'), 'trace'), /^matte\(\[0\.46, 0\.28, 0\.125\], \{ rough: 0\.65 \}\)$/);
  assert.match(as(material('brass'), 'three'), /MeshPhysicalMaterial\(\{ color: '#f3e5ad', metalness: 1, roughness: 0\.275 \}\)/); assert.match(as(material('glass'), 'three'), /transmission: 1, thickness: .{0,40}0\.003, attenuationColor/);
  const g = JSON.parse(as(material('porcelain'), 'gltf')); assert.deepEqual(g.pbrMetallicRoughness.baseColorFactor, [0.75, 0.75, 0.72, 1]); assert.equal(g.extensions.KHR_materials_clearcoat.clearcoatRoughnessFactor, 0.05); const d = JSON.parse(as(material('diamond'), 'gltf')); assert.deepEqual([d.extensions.KHR_materials_ior.ior, d.extensions.KHR_materials_transmission.transmissionFactor, d.extensions.KHR_materials_dispersion.dispersion], [2.417, 1, 0.04]);
  assert.deepEqual(JSON.parse(as(material('wax'), 'openpbr')), { base_color: [0.85, 0.82, 0.75], base_metalness: 0, specular_roughness: 0.4, specular_ior: 1.44, subsurface_weight: 1, subsurface_radius: 0.004 }); assert.throws(() => as(material('wax'), 'unity'), /trace, three, gltf or openpbr/);
});

await test('the lamps of each set-up face the thing, and a larger or nearer lamp is dimmer', () => {
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  for (const name of ['Product, matt', 'Product, glossy', 'Clear glass, dark edges', 'Clear glass, bright edges', 'Metal, round', 'Food', 'Fabric']) for (const { rect: [o, e1, e2], light } of rig(name, 0.1)) {
    const centre = o.map((x, i) => x + e1[i] / 2 + e2[i] / 2), shines = cross(e1, e2), toThing = centre.map((x, i) => (i === 1 ? 0.05 : 0) - x); // trace.js: a lamp shines to the side that cross(first edge, second edge) points to
    assert.ok(dot(shines, toThing) > 0, `${name}: a lamp faces away`); assert.ok(light.every((v) => v > 0)); assert.ok(Math.abs(dot(e1, e2)) < 0.01 * Math.hypot(...e1) * Math.hypot(...e2), `${name}: a lamp is not a rectangle`); // to the three figures it is written in
  }
  const [key, fill] = rig('Product, glossy', 0.1); assert.ok(key.light[0] > 0 && fill.light[0] > 0); assert.equal(rig('nothing known', 0.1).length, 1);
  const matt = rig('Product, matt', 0.1)[0], hard = rig('Fabric', 0.1)[0]; assert.ok(hard.light[0] > matt.light[0] * 20, 'a small far lamp has to be far brighter per area to light as much');
});

console.log('What cannot be');
await test('materials: brighter than snow, half a metal, a dark metal, an index nothing has, glass without a wall', () => {
  const f = (m) => checkMaterials([{ name: 'x', ...m }]).map((x) => `${x.id}${x.stop ? '!' : ''}`);
  assert.deepEqual(f({ color: [0.98, 0.98, 0.98], rough: 0.5, textured: true }), ['too-bright!']); assert.deepEqual(f({ color: [0.8, 0.8, 0.8], rough: 0.5, textured: true }), []); assert.deepEqual(f({ color: [0.005, 0.005, 0.005], rough: 0.5 }), ['too-dark', 'even']);
  assert.deepEqual(f({ color: [0.9, 0.9, 0.9], metal: 0.5, rough: 0.3 }), ['half-metal!', 'even']); assert.deepEqual(f({ color: [0.2, 0.2, 0.2], metal: 1, rough: 0.3, textured: true }), ['dark-metal!']); assert.deepEqual(f({ color: [0.91, 0.92, 0.92], metal: 1, rough: 0.3, textured: true }), []);
  assert.deepEqual(f({ color: [0.5, 0.5, 0.5], rough: 0, textured: true }), ['mirror']); assert.deepEqual(f({ color: [0.5, 0.5, 0.5], rough: 0.4, ior: 3.5, textured: true }), ['index!']); assert.deepEqual(f({ color: [1, 1, 1], transmission: 1, rough: 0 }), ['thin-glass']); assert.deepEqual(f({ color: [1, 1, 1], transmission: 1, thickness: 0.003, rough: 0 }), []);
  assert.deepEqual(f({ color: [1.2, 0.5, 0.5], rough: 0.5, textured: true }), ['range!']); assert.deepEqual(f({ color: [1, 1, 1], transmission: 1, thickness: 0.01, metal: 1, rough: 0 }), ['glass-metal!']);
});
await test('a model: its materials, the wrong units, and a size that is not this thing\'s', async () => {
  const plane = fileURLToPath(new URL('./fixtures/plane.gltf', import.meta.url)), r = await checkModel(plane, { is: 'mug' }); assert.deepEqual(r.findings.map((f) => f.id), ['too-bright', 'even', 'size']); assert.match(r.findings[2].says, /is 1000 mm across, and a mug is 95/); assert.match(r.findings[2].do, /Scale it by 0\.095/);
  assert.deepEqual((await checkModel(plane, { is: 'dining chair' })).findings.map((f) => f.id), ['too-bright', 'even']); await assert.rejects(checkModel(plane, { is: 'xyzzy' }), /not among the things/);
  const big = JSON.parse(readFileSync(plane, 'utf8')); big.nodes[0].scale = [1000, 1000, 1000]; big.materials[0].pbrMetallicRoughness.baseColorFactor = [0.5, 0.5, 0.5, 1]; writeFileSync(join(dir, 'big.gltf'), JSON.stringify(big)); assert.deepEqual((await checkModel(join(dir, 'big.gltf'))).findings.map((f) => f.id), ['even', 'scale']);
});
await test('a picture: burnt whites, drowned blacks, no dark and no light, grain, and none at all', async () => {
  const ids = async (f) => (await checkPicture(f)).findings.map((x) => x.id), slope = (x, y) => 40 + 170 * x / 239 + bell() * 0.8; // light from one side, with the grain a sensor has
  assert.deepEqual(await ids(picture('good.png', 240, 160, slope)), []);
  assert.deepEqual(await ids(picture('burnt.png', 240, 160, (x, y) => (x > 200 ? 255 : slope(x, y)))), ['burnt']); assert.deepEqual(await ids(picture('drowned.png', 240, 160, (x, y) => (x < 30 ? 0 : slope(x, y)))), ['drowned']);
  assert.deepEqual(await ids(picture('flat.png', 240, 160, (x) => 120 + 40 * x / 239 + bell() * 0.8)), ['flat']); assert.deepEqual(await ids(picture('clean.png', 240, 160, (x) => 40 + 170 * x / 239)), ['too-clean']);
  const noisy = await checkPicture(picture('noisy.png', 240, 160, (x, y) => 40 + 170 * x / 239 + bell() * 9)); assert.deepEqual(noisy.findings.map((x) => x.id), ['grainy']); assert.ok(near(noisy.facts.grain, 9, 0.25), `grain measured ${noisy.facts.grain} for a spread of 9`);
  const part = await checkPicture(picture('part.png', 240, 168, (x, y) => 40 + 170 * x / 239 + bell() * (x > 150 && y > 80 ? 14 : 0.8))); assert.ok(part.facts.grain < 2 && part.facts.worst > 6, 'noise on one thing only is found in the grainiest tenth'); assert.deepEqual(part.findings.map((x) => x.id), ['grainy']);
});

console.log('The door, and the command');
await test('somebody who asks for a real-looking thing reaches the card that knows', () => {
  for (const say of ['a photorealistic ceramic mug on a wooden table', 'I want a realistic object, a lifelike apple', 'a product shot of our bottle that looks real', 'hyperrealistic 3d render of a watch']) assert.equal(route(say).lead, '3d', say);
  assert.equal(route('a realistic drawing of a heron').lead, '2d'); assert.notEqual(route('a realistic deadline for the website').lead, '3d');
});
await test('it prints its usage, refuses what it does not know, and exits 1 when something cannot be', () => {
  assert.equal(run('--help').code, 0); assert.equal(run().code, 2); assert.equal(run('object', 'mug', '--loud').code, 2); assert.equal(run('paint', 'mug').code, 2); assert.equal(run('object', 'xyzzy').code, 2); assert.equal(run('check', join(dir, 'nothing.glb')).code, 2);
  assert.match(run('list', 'materials').out, /^metal {5}gold, silver, copper/); assert.match(run('list', 'objects').out, /bank card {8}85\.6 × 0\.76 × 53\.98 mm, 5 g \(standard\)/); assert.match(run('material', 'brass').out, /brass \(metal\)\n {2}metal, reflecting 0\.9 0\.78 0\.42 · roughness 0\.15 to 0\.4 · 8500 kg per cubic metre/);
  writeFileSync(join(dir, 'm.json'), JSON.stringify([{ name: 'white', color: [0.98, 0.98, 0.98], rough: 0.5 }])); const bad = run('check', join(dir, 'm.json')); assert.equal(bad.code, 1); assert.match(bad.out, /CANNOT BE {2}white sends back 98% of the light\. Fresh snow sends back 85, white paint 80/);
  writeFileSync(join(dir, 'ok.json'), JSON.stringify([{ name: 'grey', color: [0.5, 0.5, 0.5], rough: 0.5, textured: true }])); const ok = run('check', join(dir, 'ok.json')); assert.equal(ok.code, 0); assert.match(ok.out, /Nothing here that cannot be\. That is not the same as looking real/);
  const data = JSON.parse(run('object', 'mug', '--json').out); assert.equal(data.mass.worked, 265); assert.equal(JSON.parse(run('check', join(dir, 'good.png'), '--json').out).findings.length, 0);
});

rmSync(dir, { recursive: true, force: true });
await test('a thing is met as it is: its own shape, a surface with what its material carries, lying where it would lie, and light given in kelvin', () => {
  const scene = (what) => sheet(what).scene.join('\n');
  assert.match(scene('egg'), /name: 'egg', shape: revolve\(\[\[0, 0\][^\n]*\.turn\('z', 86\)\.turn\('y', 24\)/, 'an egg lies on its side'); assert.match(scene('egg'), /smoothstep\(\.6,\.7,s\)/, 'and is speckled');
  assert.match(scene('pencil'), /name: 'pencil', shape: extrude\(\[\[[^\n]*\n[^\n]*name: 'wood', shape: cone\([^\n]*\n[^\n]*name: 'lead'/, 'a pencil has six sides, a cut point and a lead, and lies down'); assert.equal((scene('pencil').match(/extrude\(\[(.*?)\]\]/)[1].match(/\[/g) || []).length, 6);
  assert.match(scene('house key'), /extrude\([^\n]*\.cut\(cylinder\(0\.0028/, 'a key has a bow with a hole'); assert.match(scene('one euro coin'), /if\(length\(p\.xz\)<[\d.]+\)m\.base=vec3/, 'a euro has two metals'); assert.match(scene('tennis ball'), /sin\(2\.\*atan\(p\.z,p\.x\)\)/, 'a tennis ball has its seam');
  assert.match(scene('tumbler'), /name: 'tumbler', shape: revolve\([^\n]*material: glass\(/, 'glass is left clear'); assert.ok(!/material: glass\([^\n]*paint:/.test(scene('tumbler')));
  const plainThing = scene('house brick'); assert.match(plainThing, /box\([^)]*\)\.turn\('y', 28\)/, 'nothing stands square to the camera'); for (const what of ['mug', 'apple', 'lemon fruit', 'house brick', 'egg']) assert.match(scene(what), /bump: '/, `${what} has relief`);
  const unknown = sheet('a block', { shape: 'box', size: [100, 50, 60], of: ['oak'] }).scene.join('\n'); assert.match(unknown, /box\(0\.1, 0\.05, 0\.06[^\n]*\.turn\('y', 24\), material: [^\n]*paint: '[^']*fbm/, 'a thing not in the table still gets a turned pose and the surface of its class');
  const grounds = new Set(['mug', 'tumbler', 'apple', 'egg', 'lemon fruit', 'house brick', 'one euro coin', 'house key', 'tennis ball', 'pencil'].map((w) => /\/\/ ([a-z ]+): a ground of one flat colour/.exec(scene(w))[1])); assert.ok(grounds.size >= 4, `ten things do not stand in one place: ${[...grounds].join(', ')}`); assert.equal(scene('egg'), scene('egg'), 'and the same thing always gets the same one');
  assert.match(scene('egg'), /m\.coat\*=\.45/, 'what grew is not glossy'); assert.match(scene('house brick'), /m\.rough=clamp\(m\.rough\+\.2\*g,\.5,1\.\)/, 'fired clay is matt');
  const warm = kelvin(2700), day = kelvin(6500), cold = kelvin(10000); assert.ok(warm[0] === 1 && warm[1] < 0.8 && warm[2] < 0.45, `2700 K is warm: ${warm}`); assert.ok(day.every((v) => v > 0.9), `6500 K is near white: ${day}`); assert.ok(cold[2] === 1 && cold[0] < 0.85, `10000 K is cold: ${cold}`); assert.deepEqual(kelvin(100), kelvin(1667), 'below the fit it holds its end');
});
console.log(`\n${passed} passed`);
