#!/usr/bin/env node
/**
 * second-nature · mesh.mjs
 *
 * Reads a 3D model (.glb, or .gltf with its files beside it) and says what it will cost and what is wrong
 * with it, before it reaches a page.
 *
 *   node mesh.mjs <model.glb> [--for hero|product|small|many] [--json]
 *
 * It counts triangles, draw calls and video memory, reads the size of every texture, checks normals, UVs,
 * tangents, scale and pivots, measures how evenly texture is spread over the surface, and names the fix for
 * each fault. Compressed geometry (Draco, Meshopt) is counted from the file's own totals, not unpacked.
 *
 * The limits are ours, for a page that must also run on a two-year-old phone (suggestion). Exit 1 when one is passed.
 *
 * Exports: BUDGETS, readModel(file), inspect(model), check(facts, use), textureSize(bytes). Importing runs nothing.
 */
import { existsSync, readFileSync } from 'node:fs';
import { basename, dirname, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

/** What a page can carry, by the job the model does: download KB, triangles, draw calls, video memory MB. (suggestion) */
export const BUDGETS = Object.freeze({
  hero: { kb: 3000, triangles: 150_000, draws: 60, mb: 96, what: 'one object the page is about' },
  product: { kb: 1500, triangles: 80_000, draws: 30, mb: 48, what: 'a product someone turns around' },
  small: { kb: 400, triangles: 20_000, draws: 8, mb: 12, what: 'a detail beside text' },
  many: { kb: 200, triangles: 5_000, draws: 2, mb: 6, what: 'one of many, drawn as copies' },
});

const MB = 1048576, r2 = (x) => Math.round(x * 100) / 100;

/** The file's JSON and its binary buffers. */
export function readModel(file) {
  if (!existsSync(file)) throw new Error(`No such file: ${file}`);
  const bytes = readFileSync(file), home = resolve(dirname(file));
  let json, bin = null;
  if (bytes.length >= 12 && bytes.readUInt32LE(0) === 0x46546c67) {
    if (bytes.readUInt32LE(4) !== 2) throw new Error('This is glTF 1. Export it again as glTF 2.0.');
    for (let p = 12; p + 8 <= bytes.length;) { const n = bytes.readUInt32LE(p), type = bytes.readUInt32LE(p + 4), body = bytes.subarray(p + 8, p + 8 + n); if (type === 0x4e4f534a) json = JSON.parse(body.toString('utf8')); else if (type === 0x004e4942 && !bin) bin = body; p += 8 + n; }
    if (!json) throw new Error('The file has no JSON part: it is damaged.');
  } else { try { json = JSON.parse(bytes.toString('utf8')); } catch { throw new Error('Not a glTF 2.0 file. Export a .glb from your 3D program.'); } if (!json.asset) throw new Error('This JSON is not a glTF file.'); }
  let extra = 0; const missing = [];
  const load = (uri) => {
    if (uri.startsWith('data:')) return Buffer.from(uri.slice(uri.indexOf(',') + 1), 'base64');
    const f = resolve(home, decodeURIComponent(uri)); if (!f.startsWith(home + sep) || !existsSync(f)) { missing.push(uri); return null; }
    const b = readFileSync(f); extra += b.length; return b;
  };
  const buffers = (json.buffers || []).map((b, i) => (b.uri ? load(b.uri) : i === 0 ? bin : null));
  const view = (i) => { const v = json.bufferViews?.[i]; const b = v && buffers[v.buffer]; return b ? b.subarray(v.byteOffset || 0, (v.byteOffset || 0) + v.byteLength) : null; };
  const images = (json.images || []).map((m) => (m.uri ? load(m.uri) : view(m.bufferView)));
  return { file, json, view, images, missing, bytes: bytes.length + extra };
}

/** Width, height and kind of a PNG, JPEG, WebP or KTX2 from its first bytes, or null. */
export function textureSize(b) {
  if (!b || b.length < 30) return null;
  if (b.readUInt32BE(0) === 0x89504e47) return { kind: 'png', w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
  if (b[0] === 0xff && b[1] === 0xd8) { for (let p = 2; p + 9 < b.length;) { if (b[p] !== 0xff) { p++; continue; } const m = b[p + 1]; if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return { kind: 'jpeg', h: b.readUInt16BE(p + 5), w: b.readUInt16BE(p + 7) }; p += m === 0xff ? 1 : 2 + b.readUInt16BE(p + 2); } return null; }
  if (b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP') { const t = b.toString('latin1', 12, 16); if (t === 'VP8X') return { kind: 'webp', w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) }; if (t === 'VP8L') { const n = b.readUInt32LE(21); return { kind: 'webp', w: (n & 0x3fff) + 1, h: ((n >>> 14) & 0x3fff) + 1 }; } return { kind: 'webp', w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff }; }
  if (b.toString('latin1', 1, 7) === 'KTX 20') return { kind: 'ktx2', w: b.readUInt32LE(20), h: b.readUInt32LE(24), levels: b.readUInt32LE(40) };
  return null;
}

const READ = { 5120: ['readInt8', 1, 127], 5121: ['readUInt8', 1, 255], 5122: ['readInt16LE', 2, 32767], 5123: ['readUInt16LE', 2, 65535], 5125: ['readUInt32LE', 4, 1], 5126: ['readFloatLE', 4, 1] };
const WIDE = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
/** An accessor as a flat Float64Array, or null when it is compressed or sparse. */
function numbers(m, index, limit = 3e6) {
  const a = m.json.accessors?.[index]; if (!a || a.bufferView === undefined || a.sparse) return null;
  const v = m.json.bufferViews[a.bufferView]; if (v.extensions?.EXT_meshopt_compression || v.extensions?.KHR_meshopt_compression) return null;
  const b = m.view(a.bufferView), [fn, size, top] = READ[a.componentType], n = WIDE[a.type]; if (!b || a.count * n > limit) return null;
  const step = v.byteStride || size * n, from = a.byteOffset || 0, out = new Float64Array(a.count * n);
  if (from + step * (a.count - 1) + size * n > b.length) return null;
  for (let i = 0; i < a.count; i++) for (let k = 0; k < n; k++) out[i * n + k] = b[fn](from + i * step + k * size) / (a.normalized ? top : 1);
  return out;
}

/** What is in the model: counts, memory, textures, and the state of each surface. */
export function inspect(m) {
  const { json } = m, ext = json.extensionsUsed || [], materials = json.materials || [];
  const mode = (p) => p.mode ?? 4, count = (p) => { const n = json.accessors?.[p.indices ?? p.attributes.POSITION]?.count || 0; return mode(p) === 4 ? n / 3 : mode(p) === 5 || mode(p) === 6 ? Math.max(0, n - 2) : 0; };
  const uses = new Map(); for (const n of json.nodes || []) if (n.mesh !== undefined) { const many = n.extensions?.EXT_mesh_gpu_instancing; const k = many ? json.accessors[Object.values(many.attributes)[0]]?.count || 1 : 1; const u = uses.get(n.mesh) || { draws: 0, copies: 0 }; u.draws++; u.copies += k; uses.set(n.mesh, u); }
  let triangles = 0, draws = 0, vertices = 0; const faults = { noNormals: [], noUV: [], noTangents: [], unindexed: [] }, spread = []; const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  const sizes = (json.images || []).map((im, i) => { const s = textureSize(m.images[i]); return { name: im.name || im.uri?.slice(0, 40) || `image ${i}`, bytes: m.images[i]?.length || 0, ...(s || { kind: 'unknown', w: 0, h: 0 }) }; });
  const imageOf = (t) => { const x = t && json.textures?.[t.index]; if (!x) return null; const i = x.extensions?.KHR_texture_basisu?.source ?? x.extensions?.EXT_texture_webp?.source ?? x.extensions?.EXT_texture_avif?.source ?? x.source; return sizes[i] || null; };
  (json.meshes || []).forEach((mesh, i) => {
    const u = uses.get(i) || { draws: 0, copies: 0 }, name = mesh.name || `mesh ${i}`;
    for (const p of mesh.primitives) {
      const t = count(p), mat = materials[p.material], a = p.attributes, pos = json.accessors?.[a.POSITION];
      triangles += t * u.copies; draws += u.draws; vertices += pos?.count || 0;
      if (mode(p) !== 4) continue;
      const colour = imageOf(mat?.pbrMetallicRoughness?.baseColorTexture), any = colour || mat?.normalTexture || mat?.pbrMetallicRoughness?.metallicRoughnessTexture;
      if (a.NORMAL === undefined) faults.noNormals.push(name);
      if (any && a.TEXCOORD_0 === undefined) faults.noUV.push(name);
      if (mat?.normalTexture && a.TANGENT === undefined) faults.noTangents.push(name);
      if (p.indices === undefined && t > 200) faults.unindexed.push(name);
      const map = colour || imageOf(mat?.normalTexture), P = map?.w && t < 4e5 && !p.extensions ? numbers(m, a.POSITION) : null, U = P && a.TEXCOORD_0 !== undefined ? numbers(m, a.TEXCOORD_0) : null;
      if (U) { // how many texture pixels a unit of surface gets, triangle by triangle
        const I = p.indices !== undefined ? numbers(m, p.indices) : null, list = []; let area = 0;
        for (let k = 0; k < t; k++) {
          const [q, w, e] = [0, 1, 2].map((d) => (I ? I[k * 3 + d] : k * 3 + d)), v = (c) => [P[c * 3], P[c * 3 + 1], P[c * 3 + 2]], A = v(q), B = v(w), C = v(e), ab = B.map((x, d) => x - A[d]), ac = C.map((x, d) => x - A[d]);
          const s = Math.hypot(ab[1] * ac[2] - ab[2] * ac[1], ab[2] * ac[0] - ab[0] * ac[2], ab[0] * ac[1] - ab[1] * ac[0]) / 2, uv = Math.abs((U[w * 2] - U[q * 2]) * (U[e * 2 + 1] - U[q * 2 + 1]) - (U[e * 2] - U[q * 2]) * (U[w * 2 + 1] - U[q * 2 + 1])) / 2;
          if (s > 0) { list.push([Math.sqrt((uv * map.w * map.h) / s), s]); area += s; }
        }
        list.sort((x, y) => x[0] - y[0]); const at = (f) => { let n = 0; for (const [d, s] of list) { n += s; if (n >= area * f) return d; } return list.at(-1)?.[0] || 0; };
        spread.push({ name, low: Math.round(at(0.1)), mid: Math.round(at(0.5)), high: Math.round(at(0.9)) });
      }
    }
  });
  // the real size: every mesh's box through the nodes above it
  const mul = (a, b) => { const o = new Array(16).fill(0); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
  const local = (n) => { if (n.matrix) return n.matrix; const [x, y, z, w] = n.rotation || [0, 0, 0, 1], [a, b, c] = n.scale || [1, 1, 1], [p, q, r] = n.translation || [0, 0, 0]; return [(1 - 2 * (y * y + z * z)) * a, 2 * (x * y + z * w) * a, 2 * (x * z - y * w) * a, 0, 2 * (x * y - z * w) * b, (1 - 2 * (x * x + z * z)) * b, 2 * (y * z + x * w) * b, 0, 2 * (x * z + y * w) * c, 2 * (y * z - x * w) * c, (1 - 2 * (x * x + y * y)) * c, 0, p, q, r, 1]; };
  const walk = (i, above, depth) => { const n = json.nodes?.[i]; if (!n || depth > 64) return; const W = mul(above, local(n)); for (const p of json.meshes?.[n.mesh]?.primitives || []) { const a = json.accessors?.[p.attributes.POSITION]; const unit = a?.normalized ? { 5120: 127, 5121: 255, 5122: 32767, 5123: 65535 }[a.componentType] || 1 : 1; if (a?.min) for (let k = 0; k < 8; k++) { const v = [0, 1, 2].map((d) => (k >> d & 1 ? a.max[d] : a.min[d]) / unit); for (let d = 0; d < 3; d++) { const x = W[d] * v[0] + W[4 + d] * v[1] + W[8 + d] * v[2] + W[12 + d]; lo[d] = Math.min(lo[d], x); hi[d] = Math.max(hi[d], x); } } } for (const c of n.children || []) walk(c, W, depth + 1); };
  const I4 = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; for (const i of json.scenes?.[json.scene ?? 0]?.nodes || (json.nodes || []).map((_, k) => k)) walk(i, I4, 0);
  const memory = sizes.reduce((n, s) => n + s.w * s.h * (s.kind === 'ktx2' ? 1 : 4) * 4 / 3, 0), size = hi.map((x, k) => (x > -Infinity ? r2(x - lo[k]) : 0));
  return {
    file: basename(m.file), generator: json.asset?.generator || '', kb: Math.round(m.bytes / 1024), triangles: Math.round(triangles), vertices, draws, meshes: (json.meshes || []).length, materials: materials.length,
    textures: sizes, textureKB: Math.round(sizes.reduce((n, s) => n + s.bytes, 0) / 1024), memoryMB: r2(memory / MB), size, faults, spread,
    transparent: materials.filter((x) => x.alphaMode === 'BLEND').length, glass: materials.filter((x) => x.extensions?.KHR_materials_transmission).length, doubleSided: materials.filter((x) => x.doubleSided).length,
    morphs: Math.max(0, ...(json.meshes || []).flatMap((x) => x.primitives.map((p) => p.targets?.length || 0))), joints: Math.max(0, ...(json.skins || []).map((s) => s.joints.length)), clips: (json.animations || []).map((a) => a.name || 'unnamed'),
    compressed: ext.includes('KHR_draco_mesh_compression') ? 'Draco' : ext.some((e) => /meshopt_compression/.test(e)) ? 'Meshopt' : null, quantized: ext.includes('KHR_mesh_quantization'), extensions: ext, missing: m.missing,
  };
}

/** Facts against a budget → [{ id, ok, stop, said, fix }]. */
export function check(f, use = 'product') {
  const b = BUDGETS[use]; if (!b) throw new Error(`--for is ${Object.keys(BUDGETS).join(', ')}.`);
  const c = (id, ok, said, fix, stop = false) => ({ id, ok, stop, said, fix }), n = (x) => x.toLocaleString('en'), big = f.textures.filter((t) => Math.max(t.w, t.h) > 2048), odd = f.textures.filter((t) => t.w && (t.w % 4 || t.h % 4)), span = Math.max(...f.size);
  const uneven = f.spread.filter((s) => s.low > 0 && s.high / s.low > 4), who = (l) => `${l.slice(0, 3).join(', ')}${l.length > 3 ? ` and ${l.length - 3} more` : ''}`;
  return [
    c('missing', !f.missing.length, `files not found: ${who(f.missing)}`, 'Export as one .glb.', true),
    c('download', f.kb <= b.kb, `${n(f.kb)} KB (limit ${n(b.kb)})`, f.textureKB > f.kb / 2 ? `${n(f.textureKB)} KB of it is textures: smaller sizes, then WebP or KTX2.` : 'Most of it is geometry: fewer triangles, then Meshopt.', true),
    c('triangles', f.triangles <= b.triangles, `${n(f.triangles)} triangles (limit ${n(b.triangles)})`, 'Bake the fine detail into a normal map and simplify, keeping the outline.', true),
    c('draws', f.draws <= b.draws, `${f.draws} draw calls (limit ${b.draws})`, `${f.materials} materials over ${f.meshes} meshes: share materials in one atlas and join what never moves alone; draw repeats as copies.`, true),
    c('memory', f.memoryMB <= b.mb, `${f.memoryMB} MB of video memory (limit ${b.mb})`, 'A PNG or WebP is unpacked in full on the card. KTX2 stays about a quarter of that.', true),
    c('normals', !f.faults.noNormals.length, `no normals on ${who(f.faults.noNormals)}`, 'Export normals, or every face will look cut from card.', true),
    c('uv', !f.faults.noUV.length, `textured but not unwrapped: ${who(f.faults.noUV)}`, 'Unwrap it: seams where they are hidden.', true),
    c('tangents', !f.faults.noTangents.length, `normal map without tangents on ${who(f.faults.noTangents)}`, 'Export tangents if you see seams or facets; otherwise the renderer derives them.'),
    c('spread', !uneven.length, `texture is spread unevenly: ${uneven.slice(0, 2).map((s) => `${s.name} ${s.low} to ${s.high} pixels a unit`).join('; ')}`, 'Scale the UV islands to the same density; give more only to what the camera comes near.'),
    c('large', !big.length, `${big.length} textures over 2048 px`, 'Few screens show more than that on one object. Halve them and compare.'),
    c('blocks', !odd.length, `${odd.length} textures whose sides are not a multiple of 4`, 'Block compression needs it. Use powers of two.'),
    c('indexed', !f.faults.unindexed.length, `no shared vertices on ${who(f.faults.unindexed)}`, 'Weld the vertices.'),
    c('packed', !!f.compressed || f.kb - f.textureKB < 300, `${n(f.kb - f.textureKB)} KB of geometry is not compressed`, 'Meshopt unpacks fast and compresses animation too; Draco is smaller for still shapes and slower to open.'),
    c('scale', !(span > 0) || (span > 0.005 && span < 50), `${f.size.join(' × ')} units`, 'A glTF unit is one metre. Apply the scale before exporting, or light, shadow and physics will be wrong.'),
    c('layers', f.transparent + f.glass <= 3, `${f.transparent + f.glass} see-through materials`, 'Each is sorted and drawn again. Use cut-outs, or fake the ones at the back.'),
    c('joints', f.joints <= 60, `${f.joints} joints in one skeleton`, 'Remove finger and twist bones that nobody will see move.'),
  ];
}

export function report(f, checks, use) {
  const n = (x) => x.toLocaleString('en'), bad = checks.filter((c) => !c.ok);
  return [`${bad.some((c) => c.stop) ? 'TOO HEAVY OR BROKEN' : 'READY'}   ${f.file}   for ${use}: ${BUDGETS[use].what}`,
    `  ${n(f.kb)} KB · ${n(f.triangles)} triangles · ${f.draws} draw calls · ${f.materials} materials · ${f.textures.length} textures, ${f.memoryMB} MB on the card${f.compressed ? ` · ${f.compressed}` : ''}`,
    `  ${f.size.join(' × ')} units${f.morphs ? ` · ${f.morphs} blend shapes` : ''}${f.joints ? ` · ${f.joints} joints` : ''}${f.clips.length ? ` · clips: ${f.clips.slice(0, 6).join(', ')}` : ''}`,
    ...bad.sort((a, b) => b.stop - a.stop).map((c) => `  ${c.stop ? 'fix ' : 'look'}  ${c.id}: ${c.said}. ${c.fix}`)].join('\n');
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const argv = process.argv.slice(2), i = argv.indexOf('--for'), use = i >= 0 ? argv.splice(i, 2)[1] : 'product', json = argv.includes('--json'), file = argv.find((a) => !a.startsWith('--'));
  if (!file) { console.log('node mesh.mjs <model.glb> [--for hero|product|small|many] [--json]'); process.exitCode = 2; } else {
    try { const f = inspect(readModel(file)), checks = check(f, use); console.log(json ? JSON.stringify({ ...f, use, checks }, null, 2) : report(f, checks, use)); process.exitCode = checks.some((c) => !c.ok && c.stop) ? 1 : 0; } catch (e) { console.error(e.message); process.exitCode = 2; }
  }
}
