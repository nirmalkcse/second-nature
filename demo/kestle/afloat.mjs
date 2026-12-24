// Draws demo/kestle/afloat.html to a PNG. node demo/kestle/afloat.mjs <out.png> [width] [height] [samples]
import { createServer } from 'node:http';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { camera } from '../../skills/second-nature/scripts/eye/camera.mjs';
import { encodePNG } from '../../skills/second-nature/scripts/eye/raster.mjs';

const root = resolve(fileURLToPath(new URL('../..', import.meta.url))), [out = 'afloat.png', w = 1600, h = 1200, n = 600] = process.argv.slice(2);
const server = createServer((req, res) => { const f = resolve(root, `.${decodeURIComponent(new URL(req.url, 'http://x').pathname)}`); if (!f.startsWith(root + sep) || !existsSync(f) || !extname(f)) return res.writeHead(404).end(); res.writeHead(200, { 'content-type': { '.html': 'text/html', '.js': 'text/javascript' }[extname(f)] || 'application/octet-stream' }).end(readFileSync(f)); });
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const eye = await camera({ gpu: true, timeoutMs: 900_000 });
try { const shot = await eye.take(`http://127.0.0.1:${server.address().port}/demo/kestle/afloat.html?w=${w}&h=${h}&n=${n}`, { width: Number(w), height: Number(h), wait: 100, alter: 'window.made' }); writeFileSync(out, encodePNG(shot.image)); console.log(`wrote ${out}, ${shot.width} × ${shot.height}`); } finally { await eye.close(); server.closeAllConnections?.(); server.close(); }
