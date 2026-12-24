// node render.mjs s09 [w h spp] → out/s09.f16.bin (linear RGB half floats) + size
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { spawn } from 'node:child_process'; import { mkdtempSync, rmSync } from 'node:fs'; import { join } from 'node:path'; import { tmpdir } from 'node:os'; import { createServer } from 'node:http';
const here = new URL('.', import.meta.url), rd = (f) => readFileSync(new URL(f, here), 'utf8');
const { findBrowser } = await import(new URL('../../../skills/second-nature/scripts/browser.mjs', here).href);
const [names, w = 600, h = 400, spp = 48, tile = 200] = process.argv.slice(2);
mkdirSync(new URL('out', here), { recursive: true });
const inc = (t) => t.replace(/\/\/INCLUDE (.*)/g, (_, l) => l.trim().split(/\s+/).map((f) => inc(rd(`${f}.glsl`))).join('\n'));
const src = (n) => inc(rd('common.glsl') + rd(`${n}.glsl`));
const page = `<canvas id=c></canvas><script>
window.go=async(fs,W,H,N,TS)=>{const c=document.createElement('canvas');c.width=c.height=8;const gl=c.getContext('webgl2',{powerPreference:'high-performance'});gl.getExtension('EXT_color_buffer_float');gl.getExtension('EXT_float_blend');
const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);return x};const p=gl.createProgram();const v=sh(gl.VERTEX_SHADER,'#version 300 es\\nvoid main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0,1);}'),f=sh(gl.FRAGMENT_SHADER,fs);gl.attachShader(p,v);gl.attachShader(p,f);gl.linkProgram(p);
if(!gl.getProgramParameter(p,gl.LINK_STATUS))return {err:(gl.getShaderInfoLog(f)||'')+gl.getProgramInfoLog(p)};
const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA32F,W,H);const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.useProgram(p);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.enable(gl.SCISSOR_TEST);const R=gl.getUniformLocation(p,'uRes'),S=gl.getUniformLocation(p,'uSeed');gl.uniform2f(R,W,H);
const px=new Float32Array(4);for(let y=0;y<H;y+=TS)for(let x=0;x<W;x+=TS){gl.scissor(x,y,TS,TS);for(let i=0;i<N;i++){gl.uniform1f(S,i+1);gl.drawArrays(gl.TRIANGLES,0,3);if(i%4==3)gl.readPixels(x,y,1,1,gl.RGBA,gl.FLOAT,px);}await 0;}
if(gl.isContextLost())return{err:'lost'};
const a=new Float32Array(W*H*4);gl.readPixels(0,0,W,H,gl.RGBA,gl.FLOAT,a);const o=new Float32Array(W*H*3);for(let y=0;y<H;y++)for(let x=0;x<W;x++)for(let k=0;k<3;k++)o[(y*W+x)*3+k]=a[((H-1-y)*W+x)*4+k]/N;
await fetch('/put',{method:'POST',body:o.buffer});return{ok:1}}
</script>`;
let got; const srv = createServer((q, r) => { if (q.method === 'POST') { const b = []; q.on('data', (c) => b.push(c)); q.on('end', () => { got = Buffer.concat(b); r.end(); }); } else { r.writeHead(200, { 'content-type': 'text/html' }); r.end(page); } }); await new Promise((d) => srv.listen(0, '127.0.0.1', d));
const dir = mkdtempSync(join(tmpdir(), 'snlens-'));
const p = spawn(findBrowser().path, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${dir}`, '--no-first-run', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-gpu-watchdog', '--disable-gpu-shader-disk-cache', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const ws = await new Promise((d) => { let b = ''; p.stderr.on('data', (c) => { b += c; const m = b.match(/ws:\/\/\S+/); if (m) d(m[0]); }); });
const port = new URL(ws).port, s = new WebSocket((await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((x) => x.type === 'page').webSocketDebuggerUrl); await new Promise((d) => { s.onopen = d; });
let id = 0; const wait = new Map(); s.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) wait.get(m.id)?.(m); }; const cmd = (method, params = {}) => new Promise((d) => { wait.set(++id, d); s.send(JSON.stringify({ id, method, params })); });
await cmd('Page.enable'); await cmd('Page.navigate', { url: `http://127.0.0.1:${srv.address().port}/` }); await new Promise((d) => setTimeout(d, 600));
for (const n of names.split(',')) { const t = Date.now(); got = null; const m = await cmd('Runtime.evaluate', { expression: `go(${JSON.stringify(src(n))},${w},${h},${spp},${tile})`, awaitPromise: true, returnByValue: true });
  const v = m.result?.result?.value; if (!v?.ok) { const e = v?.err || JSON.stringify(m).slice(0, 900); console.log(n, e.slice(0, 1800)); const l = e.match(/0:(\d+)/); if (l) console.log(src(n).split('\n').slice(l[1] - 2, +l[1] + 1).join('\n')); } else { writeFileSync(new URL(`out/${n}.bin`, here), got); writeFileSync(new URL(`out/${n}.json`, here), JSON.stringify([+w, +h])); console.log(n, ((Date.now() - t) / 1000).toFixed(1) + 's'); } }
try { await Promise.race([cmd('Browser.close'), new Promise((d) => setTimeout(d, 1500))]); } catch {} p.kill(); srv.close(); srv.closeAllConnections?.(); await new Promise((d) => setTimeout(d, 400)); try { rmSync(dir, { recursive: true, force: true }); } catch {} process.exit(0);
