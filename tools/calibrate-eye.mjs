#!/usr/bin/env node
/**
 * second-nature · tools/calibrate-eye.mjs
 *
 * How far can eye.mjs be believed? Every design in the set is looked at as it is, then spoiled in one known way at a time
 * and looked at again. A check is worth having when it stays quiet on the first and speaks on the second.
 *
 *   node tools/calibrate-eye.mjs [--json] [--only poster]          a kind of work, or one design by its name: --only heron
 *   node tools/calibrate-eye.mjs --part 1/4 --json > a.json        one share of the set, so that four can run at once
 *   node tools/calibrate-eye.mjs --merge a.json b.json c.json d.json
 *
 * quiet   share of designs as made on which the check said nothing (its false alarms are the rest)
 * caught  share of the spoiled ones on which the check meant for that fault spoke
 *
 * The set is our own work, so "quiet" says that the check agrees with us, not that it agrees with everybody.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { camera } from '../skills/second-nature/scripts/eye/camera.mjs';
import { KINDS, look } from '../skills/second-nature/scripts/eye/checks.mjs';

const root = fileURLToPath(new URL('..', import.meta.url)), T = 'skills/second-nature/templates/';
export const SET = [
  ...['craft', 'heron', 'index', 'kit', 'letter', 'line', 'micro', 'moka', 'play', 'scroll', 'shapes', 'sill', 'slides', 'soup', 'time'].map((n) => [`demo/${n}.html`, 'page', {}]),
  ...['poster', 'flyer'].map((n) => [`${T}print/${n}.html`, 'poster', { media: 'print', only: '.sheet' }]),
  ...['menu', 'invitation', 'greeting-card', 'certificate'].map((n) => [`${T}print/${n}.html`, 'card', { media: 'print', only: '.sheet' }]),
  ...['report', 'letterhead-a4', 'booklet'].map((n) => [`${T}print/${n}.html`, 'document', { media: 'print', only: '.sheet, .page' }]),
  [`${T}slides/deck.html`, 'slide', { media: 'print', only: 'section' }],
  ['demo/kestle/desk.html', 'tool', {}], [`${T}game/hud.html`, 'game', {}],
];
const css = (text) => `(()=>{const e=document.createElement('style');e.textContent=${JSON.stringify(text)};document.head.append(e)})()`;
/** Each fault: how it is made, and the checks that ought to notice it. */
export const SPOIL = {
  flat: [css('*{font-size:17px!important;font-weight:400!important;line-height:1.5!important}'), ['size-steps']],
  faint: [css('h1,h2,h3,p,a,li,span,td,th,button,label,dt,dd,small,strong,time{opacity:.62!important}'), ['contrast', 'text-on-picture']],
  rival: [`(()=>{const e=document.createElement('div');e.style.cssText='position:absolute;z-index:99999;width:26%;aspect-ratio:1;border-radius:50%;background:#ff2d00;border:14px solid #ffe600;'+(window.__side||'right:3%')+';top:'+(scrollY+innerHeight*(window.__low?0.5:0.06))+'px';const at=document.querySelector(window.__only||'body');if(getComputedStyle(at).position==='static')at.style.position='relative';if(window.__only){e.style.top=window.__low?'60%':'5%'}at.append(e)})()`, ['stop-order', 'first-read']],
  nudged: [`(()=>{let i=0;for(const e of document.querySelectorAll('h1,h2,h3,p,ul,dl,table,figure'))e.style.setProperty('translate',[0,4,-3,5,-5,3][i++%6]+'px 0')})()`, ['near-miss']],
  crowded: [`(()=>{const at=document.querySelector(window.__only||'body');const all=[...at.querySelectorAll('h1,h2,p,li,td,span')].filter(e=>e.textContent.trim()&&!e.children.length&&e.getBoundingClientRect().width>20&&e.getBoundingClientRect().top<innerHeight);const e=all.sort((p,q)=>q.getBoundingClientRect().height-p.getBoundingClientRect().height)[0];if(e){const d=document.createRange();d.selectNodeContents(e);const x=d.getBoundingClientRect().x-at.getBoundingClientRect().x;e.style.setProperty('translate',(2-x)+'px 0','important');e.style.setProperty('transition','none','important')}})()`, ['crowded-edge']],
  rainbow: [`(()=>{const at=document.querySelector(window.__only||'body');if(getComputedStyle(at).position==='static')at.style.position='relative';const top=window.__only?0:scrollY,W=at.clientWidth,H=window.__only?at.clientHeight:innerHeight;[['#e4002b',4,6],['#00a03c',38,30],['#0057ff',70,8],['#ffb000',8,62],['#a100ff',66,60]].forEach(([c,x,y])=>{const e=document.createElement('div');e.style.cssText='position:absolute;z-index:99999;opacity:.9;width:'+W*.24+'px;height:'+H*.28+'px;left:'+W*x/100+'px;top:'+(top+H*y/100)+'px;background:'+c;at.append(e)})})()`, ['loud-colours']],
  piled: [`(()=>{const at=document.querySelector(window.__only||'body'),all=[...at.querySelectorAll('h1,h2,h3,p,li,td,th,span,a,dt,dd,b,text')].map(e=>{const r=document.createRange();r.selectNodeContents(e);return{e,r:r.getClientRects()[0]}}).filter(({e,r})=>r&&[...e.children].every(c=>c.tagName==='BR')&&e.textContent.trim().length>5&&r.width>60&&r.height>10&&r.top>0&&r.bottom<innerHeight&&r.left>=0&&(()=>{let o=1;for(let n=e;n&&n.nodeType===1;n=n.parentElement)o*=+getComputedStyle(n).opacity;return o>.6&&getComputedStyle(e).visibility==='visible'&&!/clip/.test(getComputedStyle(e).clipPath+'')&&getComputedStyle(e).clipPath==='none'})()).sort((p,q)=>q.r.height-p.r.height),a=all[0];if(!a)return;const c=getComputedStyle(a.e),o=document.createElement('span');o.textContent='Another line put here';o.style.cssText='position:fixed;z-index:99999;white-space:nowrap;margin:0;font-family:'+c.fontFamily.replace(/"/g,"'")+';font-weight:'+c.fontWeight+';font-size:'+c.fontSize+';line-height:'+a.r.height+'px;color:'+(a.e instanceof SVGElement?c.fill:c.color)+';left:'+(a.r.x+6)+'px;top:'+(a.r.y+a.r.height*.22)+'px';document.body.append(o);if(window.__only){const b=at.getBoundingClientRect();if(getComputedStyle(at).position==='static')at.style.position='relative';o.style.position='absolute';o.style.left=a.r.x+6-b.x+'px';o.style.top=a.r.y+a.r.height*.22-b.y+'px';at.append(o)}})()`, ['collide']],
  misty: [`(()=>{const e=document.createElement('div');e.style.cssText='position:fixed;inset:0 -60px 0 0;background:rgba(200,200,200,.8);z-index:99999';(document.querySelector(window.__only||'body')).append(e);if(window.__only){e.style.position='absolute';e.parentElement.style.position='relative'}})()`, ['flat-values']],
};

if (process.argv[1] && fileURLToPath(import.meta.url).toLowerCase() === process.argv[1].toLowerCase()) {
  const only = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1] : null, share = process.argv.includes('--part') ? process.argv[process.argv.indexOf('--part') + 1].split('/').map(Number) : [1, 1], merge = process.argv.indexOf('--merge');
  const set = merge > 0 ? [] : SET.filter(([f, k]) => !only || k === only || f.endsWith(`/${only}.html`)).filter((_, i) => i % share[1] === share[0] - 1), rows = [], fault = [];
  if (merge > 0) for (const f of process.argv.slice(merge + 1).filter((x) => !x.startsWith('--'))) { const p = JSON.parse(readFileSync(f, 'utf8')); rows.push(...p.rows); fault.push(...p.fault); }
  const cam = await camera({ timeoutMs: 60_000 }), queue = [...set];
  const work = async () => {
    for (let item; (item = queue.shift());) {
      const [file, kind, opts] = item, K = KINDS[kind], base = { width: K.width, height: K.height, wait: 500, ...opts }, name = file.split('/').pop().replace('.html', ''), flag = opts.only ? `window.__only=${JSON.stringify(opts.only)};` : '';
      try {
        const plain = await cam.take(root + file, base), a = look(plain, { kind }), top = a.seen.regions[0], stops = top ? { 1: { x: Math.max(top.x, top.cx - 0.17), y: Math.max(top.y, top.cy - 0.17), w: Math.min(top.w, 0.34), h: Math.min(top.h, 0.34) } } : null, far = `window.__side=${JSON.stringify(top && top.cx > 0.5 ? 'left:3%' : 'right:3%')};window.__low=${!!top && top.cy < 0.5};`;
        rows.push({ name, kind, spoiled: null, spoke: a.checks.filter((c) => !c.ok).map((c) => c.id), stopped: a.checks.some((c) => c.stop), said: a.checks.filter((c) => !c.ok).map((c) => `${c.id}: ${c.said}`), values: Object.fromEntries(a.checks.filter((c) => c.value !== undefined).map((c) => [c.id, c.value])) });
        await Promise.all(Object.entries(SPOIL).map(async ([how, [script]]) => { const b = look(await cam.take(root + file, { ...base, alter: flag + far + script }), { kind, stops: how === 'rival' ? stops : null }); /* the place of the first stop is only true while nothing has moved */ rows.push({ name, kind, spoiled: how, spoke: b.checks.filter((c) => !c.ok).map((c) => c.id) }); }));
      } catch (e) { fault.push(`${name}: ${e.message}`); }
    }
  };
  try { await Promise.all([work(), work()]); } finally { await cam.close(); }
  if (process.argv.includes('--json')) console.log(JSON.stringify({ rows, fault }, null, 1)); else {
    const made = rows.filter((r) => !r.spoiled), ids = [...new Set(rows.flatMap((r) => r.spoke))].sort();
    console.log(`${made.length} designs as made, ${rows.length - made.length} spoiled\n\ncheck              quiet on good`); for (const id of ids) { const loud = made.filter((r) => r.spoke.includes(id)); console.log(`${id.padEnd(18)} ${String(made.length - loud.length).padStart(3)} of ${made.length}${loud.length ? `   speaks on ${loud.map((r) => r.name).join(', ')}` : ''}`); }
    console.log('\nfault       caught'); for (const [how, [, meant]] of Object.entries(SPOIL)) { const r = rows.filter((x) => x.spoiled === how), hit = r.filter((x) => meant.some((m) => x.spoke.includes(m))); console.log(`${how.padEnd(11)} ${String(hit.length).padStart(3)} of ${r.length}   by ${meant.join(' or ')}${hit.length < r.length ? `   missed on ${r.filter((x) => !hit.includes(x)).map((x) => x.name).join(', ')}` : ''}`); }
    for (const f of fault) console.log(`could not look at ${f}`);
  }
}
