// batch.mjs [w h n] [names]: the ten scanned things of the fourth page, each framed close, lit wholly by its photographed room with shadows, on a scanned ground fine enough for a close view. Three at a time; the settings are written to set/set.json.
// Needs beside it: the assets (node fetch.mjs, about 160 MB, not kept in the repository) and three.js 0.160.0 (npm install three@0.160.0 in this folder; it is not a dependency of the package).
import { execFile } from 'node:child_process'; import { writeFileSync, mkdirSync } from 'node:fs'; import { fileURLToPath } from 'node:url';
const [W = '800', H = '600', N = '192'] = process.argv.slice(2), P = fileURLToPath(new URL('.', import.meta.url)), dir = `${P}set/`; mkdirSync(dir, { recursive: true });
const TILE = { kitchen_wood: 0.6, marble_01: 1.5, concrete_floor_worn_001: 3, oak_wood_planks: 1.2, wood_table_worn: 0.55, rough_linen: 0.27, plywood: 0.5, fine_grained_wood: 0.6 };
// name, model, surrounding, ground, camera height (degrees), camera round from the room's brightest lamp, the thing turned, how much of the frame's height it fills, lens opening, exposure, and anything else
const SET = [
  ['apple', 'food_apple_01', 'brown_photostudio_02', 'kitchen_wood', 14, 115, 30, 0.85, 11, 1.4],
  ['lemon', 'lemon', 'art_studio', 'rough_linen', 30, -100, -25, 0.8, 11, 1.15, 'lay=auto'],
  ['bananas', 'bananas', 'artist_workshop', 'wood_table_worn', 48, 130, 20, 1.0, 16, 1.5, 'only=bananas_bunch&lay=z'],
  ['croissant', 'croissant', 'art_studio', 'marble_01', 35, 140, 12, 1.0, 11, 1.0],
  ['avocado', 'food_avocado_01', 'carpentry_shop_01', 'plywood', 28, -120, 20, 0.85, 11, 1.25, 'lay=auto'],
  ['pomegranate', 'food_pomegranate_01', 'brown_photostudio_02', 'rough_linen', 20, -130, 100, 0.85, 11, 1.2],
  ['onion', 'yellow_onion', 'artist_workshop', 'kitchen_wood', 22, 100, 300, 0.8, 11, 1.3],
  ['sweet-potato', 'sweet_potato', 'art_studio', 'wood_table_worn', 42, 125, 25, 0.9, 11, 1.6, 'lay=auto'],
  ['baseball', 'baseball_01', 'carpentry_shop_01', 'oak_wood_planks', 12, 110, 250, 0.8, 8, 1.2],
  ['wrench', 'adjustable_wrench', 'carpentry_shop_01', 'fine_grained_wood', 62, -110, 15, 1.15, 16, 1.5, 'lay=auto'],
];
const want = process.argv[5] ? process.argv[5].split(',') : null;
writeFileSync(`${dir}set.json`, JSON.stringify(SET.map(([name, thing, hdri, ground, el, side, rot, fill, f, expo, more = '']) => ({ name, thing, surrounding: hdri, ground, elevation: el, roundFromLamp: side, turned: rot, fills: fill, opening: f, exposure: expo, passes: +N, ...(more ? { also: more } : {}) })), null, 1));
const one = ([name, thing, hdri, ground, el, side, rot, fill, f, expo, more = '']) => new Promise((done) => execFile('node', [`${P}render.cjs`, `${dir}${name}.png`, `thing=${thing}&hdri=${hdri}&ground=${ground}&cover=${TILE[ground]}&el=${el}&side=${side}&rot=${rot}&fill=${fill}&f=${f}&expo=${expo}&sat=1.2&n=${N}&w=${W}&h=${H}${more ? `&${more}` : ''}`], { encoding: 'utf8', timeout: 1200000 }, (e, out) => { console.log(name, e ? 'FAILED ' + String(e.message).slice(0, 200) : out.trim().split('\n').pop()); done(); }));
const todo = SET.filter((s) => !want || want.includes(s[0])); await Promise.all([0, 1, 2].map(async () => { while (todo.length) await one(todo.shift()); }));
