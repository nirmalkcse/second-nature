/**
 * second-nature · stage.js
 *
 * A photographer's table in WebGL2: put an object on it (form.js makes them), light it with softboxes,
 * frame it with a lens. Moving, it draws one fast frame at a time. At rest it adds up jittered frames
 * until they look like an offline render, then the loop stops and the graphics card is idle. No
 * library, no downloads: grain, scratches and wear are computed. Options: types/stage.d.ts.
 *
 *   createStage(canvas, options)          the renderer: add, touch, run, look, explode, project, pick, still, destroy
 *   linear(colour)                        '#rrggbb' to linear light
 *   filmic(rgb, film)                     light to display, the same arithmetic as the shader
 *   radiance(studio, direction)           what the studio looks like in one direction
 *   skySamples(studio, n, turn)           directions drawn in proportion to that light
 *   lens(camera, aspect)                  field of view and opening from focal length, stop and sensor
 *   blurCircle(camera, distance, px)      how wide a point smears, in pixels
 *   orbit(shot) · crane(a, b, t, focus)   a camera place, and a move between two of them along an arc
 *   explodeAt(t, i, n, overlap)           how far part i of n has come when the whole is at t
 *   glide(state, target, dt, seconds)     follow a target with weight, alike at any frame rate
 *   spread(i, d)                          an even sequence in 0 to 1, for jitter
 *
 * Maths: Walter 2007, Heitz 2014, Karis 2013, Turquin 2019 (surfaces), Fernando 2005 (shadows),
 * Potmesil and Chakravarty 1981 (lens), Haeberli and Akeley 1990 (accumulation).
 */

import { compose, multiply, invert, coarse, hitMesh } from './form.js';

const TAU = Math.PI * 2;
const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const mix = (a, b, t) => a + (b - a) * t;
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
const smoother = (t) => ((t = clamp(t)), t * t * t * (t * (t * 6 - 15) + 10));

/** A point through a matrix. */
const spot = (m, p) => [0, 1, 2].map((i) => m[i] * p[0] + m[i + 4] * p[1] + m[i + 8] * p[2] + m[i + 12]);

function look(out, eye, to, roll = 0) {
  const f = unit(sub(eye, to));
  let r = unit(cross(Math.abs(f[1]) > 0.999 ? [0, 0, -1] : [0, 1, 0], f));
  let u = cross(f, r);
  if (roll) { const c = Math.cos(roll), s = Math.sin(roll), q = r; r = q.map((v, i) => v * c + u[i] * s); u = cross(f, r); }
  for (let i = 0; i < 3; i++) { out[i * 4] = r[i]; out[i * 4 + 1] = u[i]; out[i * 4 + 2] = f[i]; out[i * 4 + 3] = 0; }
  out[12] = -dot(r, eye); out[13] = -dot(u, eye); out[14] = -dot(f, eye); out[15] = 1;
  return out;
}

/* ── Light, lens and film ── */

const SRGB = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
/** Arrays are taken as linear already. */
export function linear(colour) {
  if (typeof colour !== 'string') return colour;
  const h = colour.replace('#', ''), full = h.length < 6 ? [...h].map((c) => c + c).join('') : h;
  return [0, 2, 4].map((i) => SRGB(parseInt(full.slice(i, i + 2), 16) / 255));
}

function lamp({ at = [0, 1, 0], size = [1, 1], power = 1, color = '#fff', soft = 0.15, hot = 0, round = false, roll = 0 }) {
  const n = unit(at), a = unit(cross(Math.abs(n[1]) > 0.99 ? [0, 0, 1] : [0, 1, 0], n)), b = cross(n, a), c = Math.cos(roll), s = Math.sin(roll);
  const u = a.map((v, i) => v * c + b[i] * s), w = cross(n, u);
  return { at, n, u, v: w, half: [size[0] / 2, size[1] / 2], light: linear(color).map((x) => x * power), soft, hot, round };
}
const STUDIO = { sky: '#8a8f94', horizon: '#6b6d70', ground: '#3a3734', power: 1, lights: [] };

export function radiance(studio, d) {
  const s = { ...STUDIO, ...studio };
  const [sky, horizon, ground] = [s.sky, s.horizon, s.ground].map(linear), k = Math.sqrt(clamp(d[1])), g = clamp(-d[1] * 12);
  const out = horizon.map((v, i) => mix(mix(v, sky[i], k), ground[i], g) * s.power);
  for (const l of s.lights.map(lamp)) {
    const f = dot(d, l.n);
    if (f <= 0) continue;
    const h = d.map((v, i) => (v * dot(l.at, l.n)) / f - l.at[i]);
    const x = Math.abs(dot(h, l.u)) / l.half[0], y = Math.abs(dot(h, l.v)) / l.half[1], r = Math.hypot(x, y);
    const edge = (q) => 1 - ((q = clamp((q - 1 + l.soft) / (l.soft || 1e-3))), q * q * (3 - 2 * q));
    const m = (l.round ? edge(r) : edge(x) * edge(y)) * (1 - l.hot * Math.min(1, (r * r) / 2));
    for (let i = 0; i < 3; i++) out[i] += l.light[i] * m;
  }
  return out;
}

/** [x, y, z, weight], more of them where the studio is brighter. `turn` 0 to 1 moves the set on. */
export function skySamples(studio, n = 16, turn = 0) {
  const { list, sum, total } = skyTable(studio);
  return Array.from({ length: n }, (_, i) => {
    const want = ((i + turn) / n) * total;
    let lo = 0, hi = list.length - 1;
    while (lo < hi) { const m = (lo + hi) >> 1; if (sum[m] < want) lo = m + 1; else hi = m; }
    return [...list[lo], (list[lo].light / list[lo].chance) || 0].map(Number);
  });
}
const tables = new WeakMap();
function skyTable(studio) {
  if (tables.has(studio)) return tables.get(studio);
  const list = [], sum = [], count = 900, lit = { ...studio, lights: (studio.lights || []).filter((l) => l.casts !== false) }, open = studio.casts || (() => true);
  for (let i = 0; i < count; i++) {
    const y = 0.1 + (0.9 * (i + 0.5)) / count, r = Math.sqrt(1 - y * y), a = i * Math.PI * (3 - Math.sqrt(5));
    const d = [Math.cos(a) * r, y, Math.sin(a) * r];
    d.light = dot(radiance(lit, d), [0.2126, 0.7152, 0.0722]);
    if (open(d)) list.push(d);
  }
  const mean = list.reduce((s, d) => s + d.light, 0) / list.length;
  let total = 0;
  // a quarter of the draws ignore brightness, so dim directions are not missed
  for (const d of list) { d.chance = d.light + mean * 0.33; total += d.chance; sum.push(total); }
  const table = { list, sum, total };
  tables.set(studio, table);
  return table;
}

const CAMERA = { at: [0, 12, 60], to: [0, 8, 0], focal: 85, stop: 5.6, focus: 0, sensor: [36, 24], shift: [0, 0], roll: 0 };
/** Half the view as tangents, the opening in cm. The sensor is turned upright for a tall picture. */
export function lens(camera, aspect) {
  const { focal, stop, sensor } = { ...CAMERA, ...camera };
  const [long, short] = sensor, a = Math.max(aspect, 1 / aspect);
  const wide = Math.min(long, short * a), narrow = wide / a;
  const [w, h] = aspect >= 1 ? [wide, narrow] : [narrow, wide];
  return { x: w / 2 / focal, y: h / 2 / focal, opening: focal / stop / 2 / 10, height: h, degrees: (2 * Math.atan(h / 2 / focal) * 180) / Math.PI };
}
/** Pixels that a point at `distance` smears over, on a picture `height` tall. */
export function blurCircle(camera, distance, height, aspect = 1.5) {
  const c = { ...CAMERA, ...camera }, l = lens(c, aspect), s = c.focus || Math.hypot(...sub(c.at, c.to));
  return (l.opening * Math.abs(distance - s) * height) / (distance * s * l.y);
}

/** Degrees round, degrees up, cm away. */
export function orbit({ to = [0, 0, 0], turn = 0, rise = 10, away = 60, ...rest }) {
  const a = (turn * Math.PI) / 180, b = (rise * Math.PI) / 180;
  return { ...rest, to, turn, rise, away, at: [to[0] + Math.sin(a) * Math.cos(b) * away, to[1] + Math.sin(b) * away, to[2] + Math.cos(a) * Math.cos(b) * away] };
}
/** Angles, arm and lens move separately, so the path is an arc. Lengths move by ratio, which looks even. */
export function crane(a, b, t, focus = t) {
  const at = (x, y, k = t) => mix(x ?? 0, y ?? 0, k), ratio = (x, y, k = t) => x * (y / x) ** k;
  const list = (x = [0, 0, 0], y = [0, 0, 0]) => x.map((v, i) => mix(v, y[i], t));
  return orbit({
    to: list(a.to, b.to), turn: at(a.turn, b.turn), rise: at(a.rise, b.rise), away: ratio(a.away, b.away), focal: ratio(a.focal, b.focal),
    stop: ratio(a.stop, b.stop), focus: ratio(a.focus || a.away, b.focus || b.away, focus), shift: list(a.shift || [0, 0], b.shift || [0, 0]), roll: at(a.roll, b.roll),
  });
}

export function explodeAt(t, i, n, overlap = 0.7) {
  const each = 1 / (1 + (n - 1) * (1 - overlap));
  return smoother((clamp(t) - i * (1 - overlap) * each) / each);
}

/** Critical damping, solved exactly: { x, v } arrives in about `seconds`. True while it still moves. */
export function glide(state, target, dt, seconds = 0.5, rest = 1e-4) {
  const w = TAU / seconds, e = Math.exp(-w * dt), d = state.x - target, c = state.v + w * d;
  state.x = target + (d + c * dt) * e;
  state.v = (state.v - w * c * dt) * e;
  if (Math.abs(state.x - target) < rest && Math.abs(state.v) < rest * w) { state.x = target; state.v = 0; return false; }
  return true;
}

/** Steps by square roots of primes: each covers its own axis evenly, and no two ever fall into step. */
const STEPS = [2, 3, 5, 7, 11, 13, 17, 19].map((p) => Math.sqrt(p) % 1);
export const spread = (i, d = 0) => (0.5 + i * STEPS[d % 8]) % 1;
/** Halton: a second sequence, so that lamp and lens never march in step. */
const radical = (i, base) => { let f = 1, out = 0; for (i++; i; i = Math.floor(i / base)) out += (i % base) * (f /= base); return out; };
/** To the unit disc, evenly. */
const inDisc = (a, b) => { const x = a * 2 - 1, y = b * 2 - 1, wide = Math.abs(x) > Math.abs(y), r = wide ? x : y, t = r ? (Math.PI / 4) * (wide ? y / x : 2 - x / y) : 0; return [r * Math.cos(t), r * Math.sin(t)]; };
/** The pixel filter. */
const tent = (u) => (u < 0.5 ? Math.sqrt(2 * u) - 1 : 1 - Math.sqrt(2 - 2 * u));

const FILM = { exposure: 0, contrast: 1, saturation: 1, grain: 0.012, vignette: 0.12 };
const EV = [-9.5, 5.5], GREY = 0.18, MIDDLE = GREY ** (1 / 2.2), CLEAN = 0.16, BACK = 0.1, HUE = 0.75;
const PIVOT = -EV[0] / (EV[1] - EV[0]);
function curveOf(contrast) {
  const slope = 2.15 * contrast, bend = (reach, room, p) => { const d = slope * reach; return d / Math.max((d / room) ** p - 1, 1e-4) ** (1 / p); };
  return { slope, toe: bend(PIVOT, MIDDLE, 1.9), shoulder: bend(1 - PIVOT, 1 - MIDDLE, 1.9), power: 1.9 };
}
/**
 * Channels are drawn a little together, so that a bright colour pales and does not change its hue; each
 * takes an S-curve over 15 stops with 18% grey held in place. Then the middle channel goes most of the
 * way back to its old place between the others, which is the hue, and some of the purity returns.
 */
export function filmic(rgb, film = {}) {
  const f = { ...FILM, ...film }, c = curveOf(f.contrast), up = 2 ** f.exposure;
  const pull = (v, k) => { const m = (v[0] + v[1] + v[2]) / 3; return v.map((x) => mix(x, m, k)); };
  const lit = rgb.map((v) => v * up), low = Math.min(...lit), span = Math.max(...lit) - low || 1;
  const curved = pull(lit, CLEAN).map((v) => {
    const x = clamp((Math.log2(Math.max(v, 1e-9) / GREY) - EV[0]) / (EV[1] - EV[0])) - PIVOT, d = c.slope * x, room = x < 0 ? c.toe : c.shoulder;
    return clamp(MIDDLE + d / (1 + Math.abs(d / room) ** c.power) ** (1 / c.power)) ** 2.2;
  });
  const dark = Math.min(...curved), wide = Math.max(...curved) - dark, bent = curved.map((v, i) => mix(v, dark + (wide * (lit[i] - low)) / span, HUE));
  const back = pull(bent, -BACK / (1 - BACK)), y = dot(back, [0.2126, 0.7152, 0.0722]);
  return back.map((v) => clamp(mix(y, v, f.saturation)));
}

/* ── Shaders ── */

const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler2DArrayShadow; precision highp sampler2DShadow; precision highp samplerCube; precision highp sampler2D;
#define sat(x) clamp(x,0.,1.)
const float PI=3.14159265;
float hash(ivec3 p){ uint n=(uint(p.x)*1597334677u)^(uint(p.y)*3812015801u)^(uint(p.z)*2798796415u); n=(n^(n>>15))*2246822519u; n^=n>>13; n*=3266489917u; n^=n>>16; return float(n>>8)/16777215.; }
#define ign(t) (fract(52.9829189*fract(dot(gl_FragCoord.xy+t*5.588238,vec2(.06711056,.00583715))))*6.2832)
`;
const FULL = `${HEAD}out vec2 vUv; void main(){ vUv=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(vUv*2.-1.,0.,1.); }`;

/** The studio on a cube, blurred for each roughness, summed for matt, and the mirror term as a table. */
const BAKE = `${HEAD}in vec2 vUv; out vec4 o; uniform int uMode,uCount; uniform mat3 uFace; uniform float uRough; uniform vec4 uL[40]; uniform vec3 uDome[3]; uniform samplerCube uSky; uniform float uSize;
vec3 studio(vec3 d){
  vec3 c=mix(mix(uDome[1],uDome[0],sqrt(sat(d.y))),uDome[2],sat(-d.y*12.));
  for(int i=0;i<uCount;i++){ vec4 at=uL[i*5],n=uL[i*5+1],u=uL[i*5+2],v=uL[i*5+3],l=uL[i*5+4]; float f=dot(d,n.xyz); if(f<=0.) continue;
    vec3 h=d*dot(at.xyz,n.xyz)/f-at.xyz; vec2 q=abs(vec2(dot(h,u.xyz)/u.w,dot(h,v.xyz)/v.w)); float r=length(q),a=1.-at.w-1e-3;
    float m=l.w>.5?1.-smoothstep(a,1.,r):(1.-smoothstep(a,1.,q.x))*(1.-smoothstep(a,1.,q.y));
    c+=l.rgb*m*(1.-n.w*min(1.,r*r*.5)); }
  return c; }
vec2 even(int i,float n){ return vec2((float(i)+.5)/n,fract(float(i)*.618034)); }
vec3 around(vec3 n,float phi,float c){ vec3 t=normalize(cross(abs(n.y)<.9?vec3(0,1,0):vec3(1,0,0),n)); float s=sqrt(max(0.,1.-c*c)); return normalize((t*cos(phi)+cross(n,t)*sin(phi))*s+n*c); }
void main(){
  if(uMode==3){ float nv=max(vUv.x,.01),a=vUv.y*vUv.y; vec3 v=vec3(sqrt(1.-nv*nv),nv,0.); vec2 r=vec2(0);
    for(int i=0;i<128;i++){ vec2 x=even(i,128.); vec3 h=around(vec3(0,1,0),x.y*2.*PI,sqrt((1.-x.x)/(1.+(a*a-1.)*x.x))),l=reflect(-v,h); if(l.y<=0.) continue;
      float vh=sat(dot(v,h)),g=2.*l.y*nv/(l.y*sqrt(nv*nv*(1.-a*a)+a*a)+nv*sqrt(l.y*l.y*(1.-a*a)+a*a))*vh/(max(h.y,1e-3)*nv),f=pow(1.-vh,5.); r+=vec2(1.-f,f)*g; }
    o=vec4(r/128.,0,1); return; }
  vec3 n=normalize(uFace*vec3(vUv*2.-1.,1.));
  if(uMode==0){ o=vec4(min(studio(n),vec3(200.)),1); return; }
  float a=uRough*uRough,w=0.; vec3 c=vec3(0);
  for(int i=0;i<96;i++){ vec2 x=even(i,96.); vec3 l; float pdf;
    if(uMode==2){ l=around(n,x.y*2.*PI,sqrt(1.-x.x)); pdf=max(dot(n,l),1e-3)/PI; }
    else { float ch=sqrt((1.-x.x)/(1.+(a*a-1.)*x.x)); vec3 h=around(n,x.y*2.*PI,ch); l=reflect(-n,h); float d=ch*ch*(a*a-1.)+1.; pdf=max(a*a/(PI*d*d)*.25,1e-4); }
    float nl=dot(n,l); if(nl<=0.) continue; float lod=max(0.,.5*log2(6.*uSize*uSize/(4.*PI*96.*pdf))+1.); float k=uMode==2?1.:nl; c+=textureLod(uSky,l,lod).rgb*k; w+=k; }
  o=vec4(c/max(w,1e-4),1); }`;

const VERTEX = `${HEAD}
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec3 aT; layout(location=3) in vec2 aUv; layout(location=4) in float aC;
layout(location=5) in vec4 aX; layout(location=6) in vec4 aY; layout(location=7) in vec4 aZ;
layout(location=8) in vec3 aP1; layout(location=9) in vec3 aN1; layout(location=10) in vec3 aP2; layout(location=11) in vec3 aN2;
uniform mat4 uEyeM,uModel; uniform vec2 uMorph; out vec3 vP,vN,vT,vO; out vec3 vU;
void main(){ vec4 p=vec4(aP+uMorph.x*aP1+uMorph.y*aP2,1.); vec3 n=aN+uMorph.x*aN1+uMorph.y*aN2;
  vO=p.xyz+aX.w*7.+aZ.w*3.; mat3 i=mat3(aX.x,aY.x,aZ.x,aX.y,aY.y,aZ.y,aX.z,aY.z,aZ.z); p=uModel*vec4(dot(aX,p),dot(aY,p),dot(aZ,p),1.);
  mat3 m=mat3(uModel)*i; vN=mat3(cross(m[1],m[2]),cross(m[2],m[0]),cross(m[0],m[1]))*n; vT=m*aT; vP=p.xyz; vU=vec3(aUv,aC); gl_Position=uEyeM*p; }`;

const SURFACE = `${HEAD}in vec3 vP,vN,vT,vO,vU; out vec4 o;
uniform vec3 uEye,uFront,uKeyP,uKeyU,uKeyV,uKeyC,uFloor; uniform vec4 uM[12],uRoom,uKeyL,uSun[16]; uniform mat4 uModel,uKeyM,uSunM[16]; uniform float uRest,uFloorY,uFloorE,uKeyOut,uTick,uLevels,uSunBias;
uniform samplerCube uEnv,uSoft; uniform sampler2D uDfg,uDecal,uKeyZ; uniform sampler2DShadow uKeyS; uniform sampler2DArrayShadow uSunS;
/* x is the value, yzw the slope */
vec4 noise(vec3 x){ ivec3 i=ivec3(floor(x)); vec3 f=fract(x),u=f*f*f*(f*(f*6.-15.)+10.),d=30.*f*f*(f*(f-2.)+1.); const ivec2 e=ivec2(1,0);
  vec4 a=vec4(hash(i),hash(i+e.yxy),hash(i+e.yyx),hash(i+e.yxx)),b=vec4(hash(i+e.xyy),hash(i+e.xxy),hash(i+e.xyx),hash(i+e.xxx)),m=mix(a,b,u.x),s=b-a;
  vec2 z=mix(m.xz,m.yw,u.y); vec2 sx=mix(s.xz,s.yw,u.y);
  return vec4(mix(z.x,z.y,u.z),d.x*mix(sx.x,sx.y,u.z),d.y*mix(m.y-m.x,m.w-m.z,u.z),d.z*(z.y-z.x)); }
const mat3 TURN=mat3(.36,.48,-.8,-.8,.6,0.,.48,.64,.6);
bool off(vec3 s){ return any(greaterThan(abs(s-.5),vec3(.5))); }
float depthOf(float z){ return 2.*uKeyL.x*uKeyL.y/(uKeyL.y+uKeyL.x-(z*2.-1.)*(uKeyL.y-uKeyL.x)); }
/* one sharp map for one point of the lamp at rest, a search and a wide filter while moving */
float keyLight(vec3 p,vec3 n){ vec4 q=uKeyM*vec4(p+n*uKeyL.w*(uRest>.5?1.5:3.),1.); vec3 s=q.xyz/q.w*.5+.5; if(off(s)) return uKeyOut;
  if(uRest>.5) return texture(uKeyS,s);
  float z=depthOf(s.z),half_=length(vec2(length(uKeyU),length(uKeyV)))*.8,view=1./(2.*z*uKeyL.z),t=ign(uTick),near=0.,hits=0.;
  for(int i=0;i<12;i++){ float r=sqrt((float(i)+.5)/12.),a=float(i)*2.39996+t; float b=depthOf(texture(uKeyZ,s.xy+vec2(cos(a),sin(a))*r*min(half_*view*.6,.06)).r); if(b<z-.12){ near+=b; hits++; } }
  if(hits<.5) return 1.; near/=hits; float w=clamp(half_*(z-near)/near*view,.0008,.08),l=0.;
  for(int i=0;i<20;i++){ float r=sqrt((float(i)+.5)/20.),a=float(i)*2.39996+t; l+=texture(uKeyS,vec3(s.xy+vec2(cos(a),sin(a))*r*w,s.z)); } return l/20.; }
float sunAt(int i,vec3 p){ vec3 s=(uSunM[i]*vec4(p,1.)).xyz*.5+.5; if(off(s)) return 1.; if(uRest<.5){ float a=ign(uTick)+float(i)*2.4; s.xy+=vec2(cos(a),sin(a))*fract(a*7.7)*.006; s.z-=.006; } return texture(uSunS,vec4(s.xy,float(i),s.z)); }
vec3 keyAt(vec3 p,vec3 n){ vec3 l=uKeyP-p; float d=dot(l,l); return uKeyC*sat(dot(n,l)/sqrt(d))/d; }
vec3 environment(vec3 p,vec3 r,float rough){
  if(uRest>.5){ ivec3 q=ivec3(gl_FragCoord.xy,int(uTick)); vec3 e=vec3(hash(q),hash(q+7),hash(q+19))+vec3(hash(q+31),hash(q+43),hash(q+59))-1.; r=normalize(r+e*rough*rough*1.6); }
  vec3 q=p-uRoom.xyz; float b=dot(q,r),k=b*b-dot(q,q)+uRoom.w*uRoom.w; vec3 d=k>0.?q+r*(sqrt(k)-b):r; vec3 c=textureLod(uEnv,d,rough*uLevels).rgb;
  float down=smoothstep(0.,.06+rough*.7,-r.y)*(1.-rough*rough);
  if(down>.0&&p.y>uFloorY+.01){ vec3 h=p+r*((uFloorY+.02-p.y)/r.y); float far=length(h-p); vec3 up=vec3(0,1,0); float open=0.; for(int i=0;i<4;i++) open+=sunAt(i*4,h);
    vec4 z=uKeyM*vec4(h+up*uKeyL.w*3.,1.); vec3 s=z.xyz/z.w*.5+.5; float lit=off(s)?uKeyOut:texture(uKeyS,s);
    c=mix(c,uFloor*(keyAt(h,up)*lit+textureLod(uSoft,up,0.).rgb*PI*(.35+.65*open*.25))/PI,down*(1.-smoothstep(uFloorE,uFloorE*2.2,far))); }
  return c; }
float ggx(float nh,float a){ float d=nh*nh*(a*a-1.)+1.; return a*a/(PI*d*d); }
float shade(float nl,float nv,float a){ float k=a*a; return .5/max(nl*sqrt(nv*nv*(1.-k)+k)+nv*sqrt(nl*nl*(1.-k)+k),1e-4); }
/* aim at the part of the lamp nearest the mirror direction, and widen the lobe to match */
vec3 mirror(vec3 p,vec3 n,vec3 v,vec3 r,vec3 f0,float rough){ vec3 c=uKeyP-p,w=normalize(cross(uKeyU,uKeyV)); float t=dot(c,w)/dot(r,w); vec3 h=t>0.?r*t-c:r*dot(c,r)-c; vec2 e=vec2(dot(uKeyU,uKeyU),dot(uKeyV,uKeyV));
  vec3 l=c+uKeyU*clamp(dot(h,uKeyU)/e.x,-1.,1.)+uKeyV*clamp(dot(h,uKeyV)/e.y,-1.,1.); float d=length(l),a=max(rough*rough,.002),wide=sat(a+sqrt(sqrt(e.x*e.y))/(2.*d)); l/=d; h=normalize(l+v);
  float nl=sat(dot(n,l)),nv=abs(dot(n,v))+1e-4; return uKeyC/dot(c,c)*nl*ggx(sat(dot(n,h)),a)*(a*a)/(wide*wide)*shade(nl,nv,a)*(f0+(1.-f0)*pow(1.-sat(dot(v,h)),5.)); }
void layer(vec4 c,vec4 w,vec4 r,vec4 by,inout vec3 base,inout float rough,inout float metal){ float m=smoothstep(r.x,r.y,dot(w,by))*r.w; base=mix(base,c.rgb,m); rough=mix(rough,c.a,m); metal=mix(metal,r.z,m); }
void main(){
  vec3 V=normalize(uEye-vP),G=normalize(vN)*(gl_FrontFacing?1.:-1.),N=G,T=normalize(vT-G*dot(vT,G)),base=uM[0].rgb;
  float rough=uM[1].x,metal=uM[1].y,extra=0.; if(uM[11].z>.5){ vec4 d=texture(uDecal,vU.xy); base=mix(base,d.rgb/max(d.a,1e-3),d.a); }
  /* how open to the sky, and to the part of it that is mirrored */
  float sum=0.,open=0.,all=0.,seen=0.; vec3 R0=reflect(-V,G); float tight=mix(20.,3.,rough);
  for(int i=0;i<16;i++){ vec3 l=uSun[i].xyz; float nl=sat(dot(G,l))*uSun[i].w,m=pow(.5+.5*dot(R0,l),tight)*uSun[i].w+1e-4,s=sunAt(i,vP+G*uSunBias*(1.6-nl)*(uRest>.5?1.:1.6)); sum+=nl; open+=nl*s; all+=m; seen+=m*s; }
  open=sum>1e-3?open/sum:1.; seen/=all; float lift=1.-max(G.y,0.);
  float px=length(fwidth(vO)); vec3 slope=vec3(0);
  float ang=atan(vO.z,vO.x),mott=noise(TURN*vO*uM[11].x+3.7).x*.55+noise(vO*uM[11].x*2.7).x*.29+noise(TURN*vO*uM[11].x*7.1).x*.16;
  /* relief finer than a pixel turns into roughness */
  if(uM[3].x>0.){ float s=uM[3].y,k=1./(1.+px*px*s*s*3.); vec4 a=noise(TURN*vO*s),b=noise(TURN*TURN*vO*s*2.3+9.); slope+=(a.yzw*TURN+b.yzw*TURN*TURN*.8)*uM[3].x*k; extra+=uM[3].x*uM[3].x*(1.-k)*.6; rough+=(a.x-.5)*uM[4].w*k; }
  if(uM[3].z>0.){ float s=uM[3].w,k=1./(1.+px*px*s*s*1.5); vec3 q=uM[4].x<.5?vec3(1.,.035,1.):vec3(1.); vec3 at=uM[4].x<.5?vO*q:vec3(length(vO.xz),vO.y,ang*.15); vec4 a=noise(at*s),b=noise(at*s*3.1+5.); vec3 g=a.yzw+b.yzw*.7;
    if(uM[4].x>.5){ vec2 u=vO.xz/max(length(vO.xz),1e-3); g=vec3(u.x*g.x,g.y,u.y*g.x); } else g*=q; slope+=g*uM[3].z*k; rough+=(a.x+b.x-1.)*uM[4].w*k; extra+=uM[3].z*uM[3].z*(1.-k)*.4; }
  if(uM[4].y>0.) for(int i=0;i<4;i++){ float a=float(i)*2.4+.5,s=uM[4].z; mat2 m=mat2(cos(a),-sin(a),sin(a),cos(a)); vec3 q=vO; q.xz=mat2(.8,.6,-.6,.8)*q.xz; q.xy=m*q.xy; vec4 l=noise(vec3(q.x*s,q.y*s*.045,q.z*s*.3)+float(i)*17.); float w=.014+px*s*.7,c=(1.-smoothstep(0.,w,abs(l.x-.5)/max(length(l.yz),.4)))*min(1.,.02/w)*smoothstep(.52,.75,noise(vO*.7+float(i)*4.).x)*uM[4].y; rough+=c*.22; slope+=l.yzw*c*.12; }
  if(uM[11].y>0.){ vec4 a=noise(vec3(vO.x,uM[11].y,vO.z)); slope+=vec3(a.y,0.,a.w)*.02; }
  if(uM[11].y<0.) slope-=(noise(TURN*vO*.45).yzw*TURN)*uM[11].y;
  vec4 by=vec4(mott,vU.z,vU.y,1.-open);
  layer(uM[5],uM[6],uM[7],by,base,rough,metal); layer(uM[8],uM[9],uM[10],by,base,rough,metal); base*=1.+(mott-.5)*uM[11].w;
  slope=mat3(uModel)*slope; slope-=G*dot(G,slope); N=normalize(G-slope*min(1.,.8/max(length(slope),1e-4)));
  vec3 turn=fwidth(N); rough=sqrt(sqrt(sat(pow(clamp(rough,.03,1.),4.)+min(.5*dot(turn,turn),.18)+extra*.5)));
  float nv=max(dot(N,V),1e-3); vec3 f0=mix(vec3(uM[2].z),base,metal),diffuse=base*(1.-metal),B=N; float an=uM[2].x;
  if(an!=0.){ vec3 along=an>0.?cross(G,T):T; B=normalize(mix(N,normalize(cross(cross(along,V),along)),abs(an)*sat(rough*4.))); }
  vec3 R=normalize(mix(reflect(-V,B),N,rough*rough*.35)); vec2 ab=texture(uDfg,vec2(nv,rough)).xy; vec3 F=f0*ab.x+ab.y,gain=1.+f0*(1./max(ab.x+ab.y,.05)-1.);
  float lit=keyLight(vP,G); vec3 round_=keyAt(vP,G)*lit,sky=textureLod(uSoft,N,0.).rgb*PI*open+uFloor*(textureLod(uSoft,vec3(0,1,0),0.).rgb*PI*.6+keyAt(vec3(vP.x,uFloorY,vP.z),vec3(0,1,0))*.35)*(.5-.5*N.y)*mix(.35,1.,open);
  /* what cannot see the studio sees its neighbours, about as bright as itself */
  vec3 near=(sky+round_)/PI*mix(diffuse,f0,metal)*.8, c=diffuse/PI*(keyAt(vP,N)*lit+sky)*(1.-F*.5);
  vec3 around_=environment(vP,R,rough),glint=mirror(vP,N,V,reflect(-V,B),f0,rough)*lit,spec=mix(near,around_,seen)*F*gain+glint*gain;
  if(uM[2].y>0.) c+=base*uM[2].y*pow(1.-nv,3.)*(sky+round_)/PI;
  if(uM[1].z>0.){ float f=(.04+.96*pow(1.-max(dot(G,V),0.),5.))*uM[1].z; vec3 g=normalize(mix(G,N,.25)),r=reflect(-V,g); c*=1.-f; spec=spec*(1.-f)*(1.-f)+mix(near,environment(vP,r,uM[1].w),seen)*f+mirror(vP,g,V,r,vec3(.04),uM[1].w)*uM[1].z*lit; }
  c+=spec; float depth=dot(vP-uEye,uFront);
  if(uM[2].w>.5){ float f=.04+.96*pow(1.-nv,5.),thick=mix(uM[0].w,1.,pow(1.-nv,3.)); o=vec4(min(around_*min(f*2.,1.)+glint+base*thick*(sky+round_)/PI*.5,vec3(24.)),sat(f+thick*.7)); return; }
  /* one point in a million is not a number, and compilers drop the plain test for it */ if((floatBitsToUint(dot(c,c))&0x7f800000u)==0x7f800000u) c=vec3(0);
  o=vec4(min(c,vec3(uRest>.5?24.:9.)),depth); }`;

/** Focus blur: gather over a disc, letting in only what reaches this pixel. */
const BLUR = `${HEAD}in vec2 vUv; out vec4 o; uniform sampler2D uA; uniform vec2 uScale,uPx; uniform vec3 uC; uniform float uTaps;
float coc(float d){ return clamp(uC.x*(d-uC.y)/max(d,.1),-uC.z,uC.z); }
void main(){ vec2 at=vUv*uScale; vec4 c=texture(uA,at); float mine=coc(c.a),R=abs(mine),t=ign(0.);
  for(int i=0;i<8;i++){ float a=float(i)*.7854+t; float f=coc(texture(uA,min(at+vec2(cos(a),sin(a))*uC.z*.6*uPx,uScale-uPx)).a); if(f<0.) R=max(R,min(-f,uC.z)); }
  if(R<.7){ o=c; return; } vec3 s=c.rgb; float w=1.;
  for(int i=0;i<int(uTaps);i++){ float r=sqrt((float(i)+.5)/uTaps)*R,a=float(i)*2.39996+t; vec4 q=texture(uA,min(at+vec2(cos(a),sin(a))*r*uPx,uScale-uPx)); float k=coc(q.a),b=k>mine?min(abs(k),max(abs(mine),.5)):abs(k),m=smoothstep(r-1.,r+.5,b); s+=q.rgb*m; w+=m; }
  o=vec4(s/w,c.a); }`;

/** Exposure, falloff, curve, grain, sRGB, and a step of noise against banding. */
const PRINT = `${HEAD}in vec2 vUv; out vec4 o; uniform sampler2D uA,uB; uniform vec2 uScale; uniform float uMix,uTick; uniform vec4 uFilm,uCurve; uniform vec3 uEnds;
float low(vec3 v){ return min(v.x,min(v.y,v.z)); } float high(vec3 v){ return max(v.x,max(v.y,v.z)); }
vec3 pull(vec3 v,float k){ return mix(v,vec3(dot(v,vec3(1./3.))),k); }
void main(){ vec3 c=vec3(0); if(uMix<1.) c=texture(uA,vUv*uScale).rgb; if(uMix>0.) c=mix(c,texture(uB,vUv).rgb,uMix); vec2 e=vUv-.5; c*=uFilm.x*(1.-uFilm.w*dot(e,e)*2.);
  vec3 was=c,x=clamp((log2(max(pull(c,${CLEAN}),vec3(1e-9))/${GREY})-uEnds.x)/(uEnds.y-uEnds.x),0.,1.)-uEnds.z,d=uCurve.x*x,room=mix(vec3(uCurve.z),vec3(uCurve.y),step(x,vec3(0)));
  c=pow(clamp(${MIDDLE.toFixed(6)}+d/pow(1.+pow(abs(d/room),vec3(uCurve.w)),vec3(1./uCurve.w)),0.,1.),vec3(2.2)); float a0=low(c),a1=high(c); c=mix(c,a0+(a1-a0)*(was-low(was))/max(high(was)-low(was),1e-6),${HUE}); c=pull(c,${(-BACK / (1 - BACK)).toFixed(6)});
  c=clamp(mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,uFilm.y),0.,1.); c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));
  ivec3 q=ivec3(gl_FragCoord.xy,0); float a=hash(q),b=hash(q+91),l=dot(c,vec3(.3,.6,.1)); c+=(a+b-1.)*(uFilm.z*(1.-abs(l*2.-1.)*.6)+1./255.); o=vec4(c,1); }`;

/* ── Materials ── */

const LAYER = { color: '#000', roughness: 0.5, metal: 0, by: {}, from: 0, to: 1, amount: 0 };
function pack(m = {}) {
  const d = m.detail || {}, out = [
    ...linear(m.color ?? '#bbb'), m.density ?? 0.12,
    m.roughness ?? 0.5, m.metal ?? 0, m.coat ?? 0, m.coatRoughness ?? 0.08,
    m.brushed ?? 0, m.sheen ?? 0, m.reflectance ?? 0.04, m.glass ? 1 : 0,
    d.grain ?? 0, d.grainScale ?? 12, d.brush ?? 0, d.brushScale ?? 40,
    d.spun ? 1 : 0, d.scratches ?? 0, d.scratchScale ?? 6, d.vary ?? 0,
  ];
  for (const l of [m.layers?.[0], m.layers?.[1]].map((x) => ({ ...LAYER, ...x }))) {
    out.push(...linear(l.color), l.roughness, l.by.noise ?? 0, l.by.edge ?? 0, l.by.v ?? 0, l.by.cavity ?? 0, l.from, l.to, l.metal, l.amount);
  }
  out.push(d.mottleScale ?? 0.8, m.ripple ?? -(d.wobble ?? 0), m.decal ? 1 : 0, d.mottle ?? 0);
  return new Float32Array(out);
}

/* ── The stage ── */

const DEFAULTS = {
  studio: STUDIO, camera: CAMERA, film: FILM, background: '#8a8a88', room: { center: [0, 8, 0], radius: 90 },
  key: { at: [-60, 80, 50], to: [0, 6, 0], size: [20, 20], power: 3, color: '#fff', reach: 45, outside: 1 },
  floor: { y: 0, color: '#777', size: 24 }, samples: 64, dpr: 2, movingPixels: 1.9e6, restPixels: 5.2e6, target: 1000 / 58,
};
const DOME = 512, KEYMAP = 2048, SKY = 256, LEVELS = 6, LAMPS = 16;
const IDENTITY = compose(new Float32Array(16));
const UNITS = { uEnv: 0, uSoft: 1, uDfg: 2, uKeyZ: 3, uKeyS: 4, uSunS: 5, uDecal: 6, uSky: 0, uA: 0, uB: 1 };
const PROGRAMS = { bake: [FULL, BAKE], shadow: [VERTEX, `${HEAD}void main(){}`], surface: [VERTEX, SURFACE], blur: [FULL, BLUR], print: [FULL, PRINT] };

/** Throws, or calls onlost, when WebGL2 cannot do it: keep the poster. */
export function createStage(canvas, options = {}) {
  const o = { ...DEFAULTS, ...options };
  for (const k of ['studio', 'camera', 'film', 'key', 'floor', 'room']) o[k] = { ...DEFAULTS[k], ...options[k] };
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' });
  if (!gl) throw new Error('stage: no WebGL2');
  const { TEXTURE_2D: FLAT, TEXTURE_CUBE_MAP: CUBE, TEXTURE_2D_ARRAY: LAYERS, FRAMEBUFFER, RENDERBUFFER, COLOR_ATTACHMENT0: COLOUR, DEPTH_ATTACHMENT: DEEP, RGBA16F, DEPTH_COMPONENT24: DEPTH24, ARRAY_BUFFER, FLOAT, LINEAR, NEAREST, DEPTH_TEST, BLEND, CULL_FACE } = gl;
  const nodes = [], roots = [], tick = new Set(), life = new AbortController();
  const stats = { fps: 0, script: 0, scale: 1, sample: 0 };
  let gpu = null, first, raf = 0, dead = false, shown = true, near = true, width = 1, height = 1, cssWidth = 1, cssHeight = 1;
  let moved = true, posed = true, relit = true, resting = false, sample = 0, turn = 0, owed = LAMPS, lit = false;
  let last = 0, scale = 1, slow = 0, best = 99, batch = 1, good = 0, patience = 90, late = 0;
  let bounds = { center: [0, 8, 0], radius: 12 };
  const [view, proj, eyeM, keyM, temp] = Array.from({ length: 5 }, () => new Float32Array(16));
  const suns = new Float32Array(16 * LAMPS), sunL = new Float32Array(4 * LAMPS);

  let list = [];
  const make = (kind, ...a) => { const x = gl[`create${kind}`](...a); list.push([kind, x]); return x; };
  const release = (l) => { for (const [kind, x] of l || []) gl[`delete${kind}`](x); };

  function compile() {
    const parallel = gl.getExtension('KHR_parallel_shader_compile'), all = [];
    for (const [name, pair] of Object.entries(PROGRAMS)) {
      const program = make('Program');
      pair.forEach((text, i) => { const s = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER); gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(program, s); gl.deleteShader(s); });
      gl.linkProgram(program);
      all.push([name, program]);
    }
    return new Promise((resolve, reject) => (function check() {
      if (dead) return;
      // asking whether it linked makes the page wait, so ask first whether it is finished
      if (parallel && all.some(([, p]) => !gl.getProgramParameter(p, parallel.COMPLETION_STATUS_KHR))) return setTimeout(check, 24);
      const out = {};
      for (const [name, program] of all) {
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return reject(new Error(`stage: ${name}: ${gl.getProgramInfoLog(program)}`));
        const at = (out[name] = { program });
        gl.useProgram(program);
        for (let i = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS); i--;) { const u = gl.getActiveUniform(program, i).name, k = u.replace('[0]', ''); at[k] = gl.getUniformLocation(program, u); if (k in UNITS) gl.uniform1i(at[k], UNITS[k]); }
      }
      resolve(out);
    })());
  }

  const texture = (target, format, w, h, { layers, levels = 1, filter = LINEAR } = {}) => {
    const t = make('Texture');
    gl.activeTexture(gl.TEXTURE15);
    gl.bindTexture(target, t);
    if (layers) gl.texStorage3D(target, levels, format, w, h, layers); else gl.texStorage2D(target, levels, format, w, h);
    for (const [k, v] of [['MIN_FILTER', levels > 1 ? gl.LINEAR_MIPMAP_LINEAR : filter], ['MAG_FILTER', filter], ['WRAP_S', gl.CLAMP_TO_EDGE], ['WRAP_T', gl.CLAMP_TO_EDGE]]) gl.texParameteri(target, gl[`TEXTURE_${k}`], v);
    return t;
  };
  const frame = (attach) => { const f = make('Framebuffer'); gl.bindFramebuffer(FRAMEBUFFER, f); attach(); return f; };
  const face = (t, target = FLAT, level = 0, point = COLOUR) => gl.framebufferTexture2D(FRAMEBUFFER, point, target, t, level);
  const buffer = (format, w, h, point, many = 0) => { const r = make('Renderbuffer'); gl.bindRenderbuffer(RENDERBUFFER, r); gl.renderbufferStorageMultisample(RENDERBUFFER, many, format, w, h); gl.framebufferRenderbuffer(FRAMEBUFFER, point, RENDERBUFFER, r); };
  const bind = (i, target, t, sampler = null) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(target, t); gl.bindSampler(i, sampler); };
  const into = (f, w, h) => { gl.bindFramebuffer(FRAMEBUFFER, f); gl.viewport(0, 0, w, h); };
  /** Uniforms by name; sixteen numbers and more are matrices. */
  const use = (p, values) => {
    gl.useProgram(p.program);
    for (const k in values) { const v = values[k]; if (typeof v === 'number') gl.uniform1f(p[k], v); else if (v.length < 5) gl[`uniform${v.length}fv`](p[k], v); else gl.uniformMatrix4fv(p[k], false, v); }
    return p;
  };
  const full = () => { gl.bindVertexArray(gpu.empty); gl.drawArrays(gl.TRIANGLES, 0, 3); };

  /** `many` is multisampled and small, `sum` holds the running mean at full size. */
  function targets(w, h, moving) {
    const keep = list, t = { w, h, sx: 1, sy: 1 };
    t.free = list = [];
    if (moving) {
      const k = Math.min(1, Math.sqrt(o.movingPixels / (w * h)));
      t.fw = Math.max(2, Math.round(w * k)); t.fh = Math.max(2, Math.round(h * k));
      t.many = frame(() => { buffer(RGBA16F, t.fw, t.fh, COLOUR, 4); buffer(DEPTH24, t.fw, t.fh, DEEP, 4); });
      for (const n of ['one', 'soft']) t[n] = frame(() => face((t[`${n}T`] = texture(FLAT, RGBA16F, t.fw, t.fh))));
    }
    t.sum = frame(() => face((t.sumT = texture(FLAT, gpu.fine ? gl.RGBA32F : RGBA16F, w, h))));
    t.pass = frame(() => { face((t.passT = texture(FLAT, RGBA16F, w, h))); buffer(DEPTH24, w, h, DEEP); });
    list = keep;
    return t;
  }

  function bake() {
    const s = o.studio, lamps = s.lights.slice(0, 8).map(lamp), data = new Float32Array(160);
    lamps.forEach((l, i) => data.set([...l.at, l.soft, ...l.n, l.hot, ...l.u, l.half[0], ...l.v, l.half[1], ...l.light, l.round ? 1 : 0], i * 20));
    const at = use(gpu.bake, { uSize: SKY });
    gl.uniform4fv(at.uL, data);
    gl.uniform1i(at.uCount, lamps.length);
    gl.uniform3fv(at.uDome, [s.sky, s.horizon, s.ground].flatMap((c) => linear(c).map((v) => v * s.power)));
    for (const k of [DEPTH_TEST, BLEND, CULL_FACE]) gl.disable(k);
    const faces = [[0, 0, -1, 0, -1, 0, 1, 0, 0], [0, 0, 1, 0, -1, 0, -1, 0, 0], [1, 0, 0, 0, 0, 1, 0, 1, 0], [1, 0, 0, 0, 0, -1, 0, -1, 0], [1, 0, 0, 0, -1, 0, 0, 0, 1], [-1, 0, 0, 0, -1, 0, 0, 0, -1]];
    const paint = (t, mode, size, level = 0, target = gl.TEXTURE_CUBE_MAP_POSITIVE_X) => {
      gl.uniform1i(at.uMode, mode);
      gl.uniform1f(at.uRough, level / (LEVELS - 1));
      for (let f = 0; f < (mode === 3 ? 1 : 6); f++) { face(t, target + f, level); gl.uniformMatrix3fv(at.uFace, false, faces[f]); full(); }
    };
    into(gpu.scratch, SKY, SKY);
    bind(0, CUBE, null);
    paint(gpu.skyT, 0, SKY);
    bind(0, CUBE, gpu.skyT);
    gl.generateMipmap(CUBE);
    for (let l = 0; l < LEVELS; l++) { gl.viewport(0, 0, SKY >> l, SKY >> l); paint(gpu.envT, l ? 1 : 0, 0, l); }
    gl.viewport(0, 0, 16, 16);
    paint(gpu.softT, 2);
    gl.viewport(0, 0, 64, 64);
    paint(gpu.dfgT, 3, 0, 0, FLAT);
    relit = false;
  }

  async function boot() {
    if (!gl.getExtension('EXT_color_buffer_float')) throw new Error('stage: no float targets');
    // the running mean wants 32 bits; 16 will do
    const fine = !!gl.getExtension('EXT_float_blend') && !!gl.getExtension('OES_texture_float_linear');
    list = [];
    const programs = await compile();
    if (dead) return;
    gpu = { ...programs, fine, free: list, arrays: new Map(), meshes: new Map(), decals: new Map(), empty: make('VertexArray'), scratch: make('Framebuffer'),
      skyT: texture(CUBE, RGBA16F, SKY, SKY, { levels: 9 }), envT: texture(CUBE, RGBA16F, SKY, SKY, { levels: LEVELS }), softT: texture(CUBE, RGBA16F, 16, 16), dfgT: texture(FLAT, RGBA16F, 64, 64),
      keyT: texture(FLAT, DEPTH24, KEYMAP, KEYMAP, { filter: NEAREST }), sunT: texture(LAYERS, gl.DEPTH_COMPONENT16, DOME, DOME, { layers: LAMPS }), blank: texture(FLAT, gl.RGBA8, 1, 1), compare: make('Sampler') };
    gpu.keyF = frame(() => face(gpu.keyT, FLAT, 0, DEEP));
    gpu.sunF = Array.from({ length: LAMPS }, (_, i) => frame(() => gl.framebufferTextureLayer(FRAMEBUFFER, DEEP, gpu.sunT, 0, i)));
    for (const [k, v] of [['COMPARE_MODE', gl.COMPARE_REF_TO_TEXTURE], ['COMPARE_FUNC', gl.LEQUAL], ['MIN_FILTER', LINEAR], ['MAG_FILTER', LINEAR], ['WRAP_S', gl.CLAMP_TO_EDGE], ['WRAP_T', gl.CLAMP_TO_EDGE]]) gl.samplerParameteri(gpu.compare, gl[`TEXTURE_${k}`], v);
    gpu.main = targets(width, height, true);
    moved = posed = relit = true;
  }

  /* geometry on the card */
  const upload = (data, target = ARRAY_BUFFER) => { const b = make('Buffer'); gl.bindBuffer(target, b); gl.bufferData(target, data, gl.STATIC_DRAW); return b; };
  function array(node) {
    let a = gpu.arrays.get(node);
    if (a) return a;
    const m = node.mesh, vao = make('VertexArray');
    if (!gpu.meshes.has(m)) {
      gl.bindVertexArray(null);
      const more = (m.targets || []).slice(0, 2).flatMap((t) => ['position', 'normal'].map((k) => t[k].map((v, i) => v - m[k][i])));
      const rough = coarse(m, clamp(m.radius / 14, 0.02, 0.4)), both = new Uint32Array(m.index.length + rough.length);
      both.set(m.index);
      both.set(rough, m.index.length);
      gpu.meshes.set(m, { index: upload(both, gl.ELEMENT_ARRAY_BUFFER), rough: rough.length, parts: [[0, 3, m.position], [1, 3, m.normal], [2, 3, m.tangent], [3, 2, m.uv], [4, 1, m.curvature], ...more.map((d, i) => [8 + i, 3, d])].map(([slot, size, d]) => [slot, size, upload(d)]) });
    }
    const g = gpu.meshes.get(m), n = node.instances;
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.index);
    const attribute = (slot, size, stride = 0, offset = 0) => { gl.enableVertexAttribArray(slot); gl.vertexAttribPointer(slot, size, FLOAT, false, stride, offset); };
    for (const [slot, size, b] of g.parts) { gl.bindBuffer(ARRAY_BUFFER, b); attribute(slot, size); }
    if (n) {
      const t = new Float32Array(16);
      upload(new Float32Array(n.flatMap((p) => (compose(t, p.position, p.rotation, p.scale), [0, 1, 2].flatMap((r) => [t[r], t[r + 4], t[r + 8], t[r + 12]])))));
      for (let r = 5; r < 8; r++) { attribute(r, 4, 48, (r - 5) * 16); gl.vertexAttribDivisor(r, 1); }
    }
    a = { vao, copies: n ? n.length : 0, count: m.index.length, rough: g.rough };
    gpu.arrays.set(node, a);
    return a;
  }
  /** The whole mesh, or for a shadow its rough one, which lies behind it in the same buffer. */
  function draw(node, at, shadow) {
    const a = array(node), many = shadow ? a.rough : a.count, from = shadow ? a.count * 4 : 0;
    gl.uniformMatrix4fv(at.uModel, false, node.world);
    gl.uniform2f(at.uMorph, node.morph?.[0] || 0, node.morph?.[1] || 0);
    gl.bindVertexArray(a.vao);
    if (a.copies) return gl.drawElementsInstanced(gl.TRIANGLES, many, gl.UNSIGNED_INT, from, a.copies);
    for (let r = 0; r < 3; r++) gl.vertexAttrib4f(5 + r, r === 0 ? 1 : 0, r === 1 ? 1 : 0, r === 2 ? 1 : 0, 0);
    gl.drawElements(gl.TRIANGLES, many, gl.UNSIGNED_INT, from);
  }
  function decal(image) {
    if (!image) return gpu.blank;
    let t = gpu.decals.get(image);
    if (t) return t;
    t = texture(FLAT, gl.SRGB8_ALPHA8, image.width, image.height, { levels: 1 + Math.floor(Math.log2(Math.max(image.width, image.height))) });
    const how = (on) => { gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, on); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, on); };
    how(true);
    gl.texSubImage2D(FLAT, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, image);
    how(false);
    gl.generateMipmap(FLAT);
    gpu.decals.set(image, t);
    return t;
  }

  /* where everything is */
  const pose = (node, parent) => {
    const k = node.explode ? node.apart || 0 : 0, p = node.position || [0, 0, 0];
    compose(temp, k ? p.map((v, i) => v + node.explode[i] * k) : p, node.rotation, node.scale);
    multiply(node.world, parent, temp);
    node.on = node.visible !== false && (!node.parent || node.parent.on);
    for (const c of node.children || []) pose(c, node.world);
  };
  const casts = (n, sky) => n.on && n.mesh && n.cast !== false && !n.material?.glass && !(sky && (n.flag || n.cast === 'key'));
  function arrange() {
    for (const r of roots) pose(r, IDENTITY);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const n of nodes) if (casts(n, true)) {
      const r = n.mesh.radius * Math.hypot(n.world[0], n.world[1], n.world[2]);
      spot(n.world, n.mesh.center).forEach((v, i) => { lo[i] = Math.min(lo[i], v - r); hi[i] = Math.max(hi[i], v + r); });
    }
    if (lo[0] < hi[0]) bounds = { center: lo.map((v, i) => (v + hi[i]) / 2), radius: Math.min(60, Math.hypot(...sub(hi, lo)) / 2) };
    owed = LAMPS;
    lit = moved = false;
  }
  const settle = () => { if (moved) { arrange(); posed = true; } };
  const project = (x, y, near_, far) => { proj.fill(0); proj[0] = 1 / x; proj[5] = 1 / y; proj[10] = -(far + near_) / (far - near_); proj[11] = -1; proj[14] = (-2 * far * near_) / (far - near_); };

  /* shadows */
  function cast(f, size, matrix, sky) {
    into(f, size, size);
    gl.enable(DEPTH_TEST);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    const at = use(gpu.shadow, { uEyeM: matrix });
    for (const n of nodes) if (casts(n, sky)) draw(n, at, true);
  }
  let key;
  /** From one point of the lamp, x and y each −1 to 1. */
  function lampShadow([x, y]) {
    const k = o.key, arm = sub(k.at, k.to), l = lamp({ ...k, at: arm }), d = Math.hypot(...arm), t = k.reach / d, n = Math.max(1, d - k.reach * 2.4), f = d + k.reach * 2;
    const u = l.u.map((v) => v * l.half[0]), v = l.v.map((q) => q * l.half[1]);
    look(view, k.at.map((q, i) => q + u[i] * x + v[i] * y), k.to);
    project(t, t, n, f);
    multiply(keyM, proj, view);
    key = { uKeyP: k.at, uKeyU: u, uKeyV: v, uKeyC: l.light.map((c) => c * d * d), uKeyL: [n, f, t, (2 * k.reach) / KEYMAP], uKeyM: keyM, uKeyOut: k.outside };
    cast(gpu.keyF, KEYMAP, keyM, false);
  }
  /** Hang the next `count` sky lamps again, and redraw what they see. */
  function skyShadows(count, shift) {
    const set = skySamples(o.studio, LAMPS, shift), r = bounds.radius * 1.03;
    for (; count--; turn = (turn + 1) % LAMPS, owed = Math.max(0, owed - 1)) {
      look(view, bounds.center.map((v, x) => v + set[turn][x] * r * 2), bounds.center);
      proj.fill(0);
      proj[0] = proj[5] = 1 / r; proj[10] = -2 / (r * 3); proj[14] = -5 / 3; proj[15] = 1;
      multiply(temp, proj, view);
      suns.set(temp, turn * 16);
      sunL.set(set[turn], turn * 4);
      cast(gpu.sunF[turn], DOME, temp, true);
    }
  }

  /* the camera */
  const optics = () => lens(o.camera, width / height);
  const focusOf = () => o.camera.focus || Math.hypot(...sub(o.camera.at, o.camera.to));
  /** The smear, in pixels, of a point at infinity. */
  const smear = (h) => { const l = optics(); return (l.opening * h) / (2 * focusOf() * l.y); };

  /** A sphere round everything a node may draw: its copies and its other shapes too. */
  const ball = (n) => (n.ball ||= (() => {
    const m = n.mesh, all = (n.instances || [{}]).map((p) => p.position || [0, 0, 0]), c = n.instances ? [0, 1, 2].map((i) => all.reduce((s, p) => s + p[i], 0) / all.length) : m.center;
    const own = Math.max(...[m, ...(m.targets || [])].map((t) => Math.hypot(...sub(t.center, m.center)) + t.radius));
    return { c, r: n.instances ? own * 2 + Math.max(...all.map((p) => Math.hypot(...sub(p, c)))) : own };
  })());
  function inView(n) {
    const { c, r } = ball(n), w = n.world, [x, y, z] = spot(w, c), reach = r * Math.max(Math.hypot(w[0], w[1], w[2]), Math.hypot(w[4], w[5], w[6]), Math.hypot(w[8], w[9], w[10])), m = eyeM;
    for (let i = 0; i < 4; i++) {
      const k = i >> 1, s = i & 1 ? 1 : -1, a = m[3] + s * m[k], b = m[7] + s * m[4 + k], d = m[11] + s * m[8 + k];
      if (a * x + b * y + d * z + m[15] + s * m[12 + k] < -reach * Math.hypot(a, b, d)) return false;
    }
    return true;
  }

  /** Through one point of the lens and one point of each pixel. */
  function picture(f, w, h, jitter, open, n) {
    const c = o.camera, l = optics(), s = focusOf(), lx = open[0] * l.opening, ly = open[1] * l.opening, b = linear(o.background);
    look(view, c.at, c.to, c.roll);
    const eye = c.at.map((v, i) => v + view[i * 4] * lx + view[i * 4 + 1] * ly), front = [-view[2], -view[6], -view[10]];
    view[12] -= lx; view[13] -= ly;
    project(l.x, l.y, 1, 1500);
    proj[8] = -2 * c.shift[0] - lx / (s * l.x) - (2 * jitter[0]) / w; proj[9] = -2 * c.shift[1] - ly / (s * l.y) - (2 * jitter[1]) / h;
    multiply(eyeM, proj, view);
    into(f, w, h);
    gl.clearColor(...b, 1500);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    [[CUBE, gpu.envT], [CUBE, gpu.softT], [FLAT, gpu.dfgT], [FLAT, gpu.keyT], [FLAT, gpu.keyT, gpu.compare], [LAYERS, gpu.sunT, gpu.compare]].forEach((t, i) => bind(i, ...t));
    const at = use(gpu.surface, { ...key, uEyeM: eyeM, uEye: eye, uFront: front, uFloor: linear(o.floor.color), uFloorY: o.floor.y, uFloorE: o.floor.size, uRoom: [...o.room.center, o.room.radius], uSunM: suns, uRest: n < 0 ? 0 : 1, uTick: Math.max(n, 0), uLevels: LEVELS - 1, uSunBias: (bounds.radius * 2.6) / DOME });
    gl.uniform4fv(at.uSun, sunL);
    gl.enable(DEPTH_TEST);
    // things first and the set behind them last, so that little is painted twice; glass at the end
    for (const turn of [0, 1, 2]) {
      const glass = turn === 2;
      if (glass) { gl.enable(BLEND); gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); gl.enable(CULL_FACE); }
      for (const node of nodes) {
        if (!node.on || !node.mesh || node.flag || (node.material?.glass ? 2 : node.cast === false ? 1 : 0) !== turn || !inView(node)) continue;
        gl.uniform4fv(at.uM, (node.paint ||= pack(node.material)));
        bind(6, FLAT, decal(node.material?.decal));
        // the far side of a glass first, then the near side
        for (const side of glass ? [gl.FRONT, gl.BACK] : [0]) { if (glass) gl.cullFace(side); draw(node, at); }
      }
    }
    for (const k of [DEPTH_TEST, BLEND, CULL_FACE]) gl.disable(k);
  }

  function print(t, f, w, h, amount) {
    const m = o.film, c = curveOf(m.contrast);
    into(f, w, h);
    bind(0, FLAT, t.softT || gpu.blank);
    bind(1, FLAT, t.sumT);
    use(gpu.print, { uScale: [t.sx, t.sy], uMix: amount, uFilm: [2 ** m.exposure, m.saturation, m.grain, m.vignette], uCurve: [c.slope, c.toe, c.shoulder, c.power], uEnds: [EV[0], EV[1], PIVOT] });
    full();
  }

  /** While something moves: one pass, multisampled, focus blur added afterwards. */
  function quick() {
    const t = gpu.main, w = Math.max(2, Math.round(t.fw * scale)), h = Math.max(2, Math.round(t.fh * scale));
    // shadows only while something other than the camera has moved, and then a few of the sky lamps a frame:
    // soft light a little late is not seen to be late
    if (!lit) { lampShadow([0, 0]); lit = true; }
    if (owed) skyShadows(owed === LAMPS && !stats.sample && !last ? LAMPS : 2, 0.5);
    picture(t.many, w, h, [0, 0], [0, 0], -1);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, t.many);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, t.one);
    gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, NEAREST);
    into(t.soft, w, h);
    bind(0, FLAT, t.oneT);
    t.sx = w / t.fw; t.sy = h / t.fh;
    use(gpu.blur, { uScale: [t.sx, t.sy], uPx: [1 / t.fw, 1 / t.fh], uTaps: scale > 0.75 ? 44 : 24, uC: [smear(h), focusOf(), h * 0.035] });
    full();
    print(t, null, width, height, 0);
  }
  /** One more frame into the running mean. */
  function refine(t, i, before = 0) {
    const a = radical(i, 2), b = radical(i, 3), n = before + i;
    lit = false;
    lampShadow(o.key.round ? inDisc(a, b) : [a * 2 - 1, b * 2 - 1]);
    skyShadows(Math.max(owed, 2), spread(n, 6));
    picture(t.pass, t.w, t.h, [tent(spread(n, 0)), tent(spread(n, 1))], inDisc((0.5 + n * 0.7548776662466927) % 1, (0.5 + n * 0.5698402909980532) % 1), n);
    into(t.sum, t.w, t.h);
    gl.enable(BLEND);
    gl.blendColor(0, 0, 0, 1 / (n + 1));
    gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA);
    bind(0, FLAT, t.passT);
    // each frame carries a little of the blur, so that a hundred leave no steps
    use(gpu.blur, { uScale: [1, 1], uPx: [1 / t.w, 1 / t.h], uTaps: 24, uC: [(smear(t.h) * 2.6) / Math.sqrt(o.samples), focusOf(), t.h * 0.01] });
    full();
    gl.disable(BLEND);
  }

  /* Fewer pixels when frames come late, more after a good stretch, and a longer wait each time that fails.
     Down to seven tenths it is worth it to keep up with the screen; below that, only to keep up with `target`. */
  function adapt(ms) {
    if (ms > 200) return;
    late = ms > best * 2 ? late + 1 : 0; // one late frame is an accident, three are a fact
    slow = slow ? mix(slow, Math.min(ms, slow * 3), late > 2 ? 0.35 : 0.1) : ms;
    best = Math.max(8, Math.min(best, slow));
    const goal = scale > 0.7 ? Math.min(best * 1.1, o.target) : o.target;
    if (slow > goal * 1.2 && scale > 0.5) { scale = Math.max(0.5, scale * 0.88); slow = goal; good = 0; patience = Math.min(900, patience * 1.7); }
    else if (slow < goal * 1.08 && scale < 1 && ++good > patience) { scale = Math.min(1, scale * 1.08); good = 0; }
  }
  function loop(now) {
    raf = 0;
    if (dead || !gpu) return;
    const began = performance.now(), dt = last ? Math.min(0.1, (now - last) / 1000) : 1 / 60;
    if (last && !resting) adapt(now - last);
    // at rest nobody waits for a frame, so add as many as fit
    else if (last) batch = now - last < best * 1.4 ? Math.min(8, batch + 1) : Math.max(1, batch >> 1);
    last = now;
    let busy = false;
    for (const fn of tick) if (fn(dt, now / 1000) === false) tick.delete(fn); else busy = true;
    if (relit) bake();
    settle();
    if (busy || posed) { quick(); posed = resting = false; sample = 0; batch = 1; }
    else { resting = true; for (let k = batch; k-- && sample < o.samples;) refine(gpu.main, sample++); print(gpu.main, null, width, height, smoother((sample - 4) / 24)); }
    stats.fps = slow ? 1000 / slow : 0; stats.script = performance.now() - began; stats.scale = scale; stats.sample = sample;
    if (sample >= o.samples) { last = 0; o.onrest?.(); } else wake();
  }
  const wake = () => { if (!raf && !dead && gpu && shown && near) raf = requestAnimationFrame(loop); };
  const halt = () => { cancelAnimationFrame(raf); raf = last = 0; };

  function resize() {
    const r = canvas.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, o.dpr), k = Math.min(d, Math.sqrt(o.restPixels / (r.width * r.height || 1)));
    const w = Math.max(2, Math.round(r.width * k)), h = Math.max(2, Math.round(r.height * k));
    cssWidth = r.width; cssHeight = r.height;
    if (w === width && h === height) return;
    width = canvas.width = w;
    height = canvas.height = h;
    if (gpu) { release(gpu.main.free); gpu.main = targets(w, h, true); posed = true; if (shown && near) { halt(); loop(performance.now()); } }
  }
  const sizes = new ResizeObserver(resize), sight = new IntersectionObserver(([e]) => { near = e.isIntersecting; if (near) wake(); else halt(); });
  const on = (el, name, fn) => el.addEventListener(name, fn, { signal: life.signal });
  const start = () => { first = boot().then(() => { wake(); o.onready?.(); }); first.catch((e) => { if (!dead) o.onlost?.(e); }); };
  sizes.observe(canvas);
  sight.observe(canvas);
  on(document, 'visibilitychange', () => { shown = !document.hidden; if (shown) wake(); else halt(); });
  on(canvas, 'webglcontextlost', (e) => { e.preventDefault(); halt(); gpu = null; o.onlost?.(new Error('stage: context lost')); });
  on(canvas, 'webglcontextrestored', start);
  resize();
  start();

  const register = (node, parent) => { Object.assign(node, { parent, world: new Float32Array(16) }); nodes.push(node); for (const c of node.children || []) register(c, node); };
  const change = () => { posed = true; wake(); };
  return {
    options: o, stats,
    get ready() { return first; },
    get resting() { return resting && !raf; },
    add(...more) { for (const n of more) { roots.push(n); register(n, null); } moved = true; wake(); return more[0]; },
    touch(what) { if (what === 'studio') relit = true; moved = true; change(); },
    look(camera) { Object.assign(o.camera, camera); change(); },
    paint(node, material) { node.material = { ...node.material, ...material }; node.paint = null; change(); },
    run(fn) { tick.add(fn); wake(); return () => tick.delete(fn); },
    explode(t, overlap = 0.7) {
      const parts = nodes.filter((n) => n.explode), n = Math.max(...parts.map((p) => p.order || 0)) + 1;
      for (const p of parts) p.apart = explodeAt(t, p.order || 0, n, overlap);
      moved = true;
      wake();
    },
    project(point, node, out = {}) {
      settle();
      const p = node ? spot(node.world, point) : point, c = o.camera, l = optics(), [x, y, z] = spot(look(temp, c.at, c.to, c.roll), p);
      out.x = (0.5 - x / (2 * z * l.x) + c.shift[0]) * cssWidth; out.y = (0.5 + y / (2 * z * l.y) - c.shift[1]) * cssHeight; out.distance = -z;
      return out;
    },
    pick(x, y) {
      settle();
      const c = o.camera, l = optics(), m = look(new Float32Array(16), c.at, c.to, c.roll), back = new Float32Array(16);
      const u = ((x / cssWidth - c.shift[0]) * 2 - 1) * l.x, v = (1 - (y / cssHeight + c.shift[1]) * 2) * l.y, d = unit([0, 1, 2].map((i) => m[i * 4] * u + m[i * 4 + 1] * v - m[i * 4 + 2]));
      let best = null;
      for (const n of nodes) {
        if (!n.on || !n.mesh || n.flag || n.pick === false || n.instances) continue;
        invert(back, n.world);
        const from = spot(back, c.at), t = hitMesh(n.mesh, from, sub(spot(back, d), [back[12], back[13], back[14]]));
        if (t < (best ? best.distance : Infinity)) best = { node: n, distance: t, point: c.at.map((q, i) => q + d[i] * t) };
      }
      return best;
    },
    async still({ width: w = width, height: h = height, samples = 192, type = 'image/png', quality = 0.9, pose: act, parts = act ? 32 : 1 } = {}) {
      await first;
      halt();
      const each = Math.ceil(samples / parts), size = [width, height], t = targets(w, h, false), keep = list;
      list = t.free;
      const out = frame(() => buffer(gl.RGBA8, w, h, COLOUR));
      list = keep;
      try {
        if (relit) bake();
        for (let i = 0; i < each * parts; i++) {
          if (i % each === 0) { act?.((i / each + 0.5) / parts); arrange(); }
          [width, height] = [w, h];
          refine(t, i % each, i - (i % each));
          [width, height] = size;
          if (i % 8 === 7) await new Promise((r) => setTimeout(r));
          if (dead || !gpu) throw new Error('stage: gone');
        }
        print(t, out, w, h, 1);
        const data = new Uint8ClampedArray(w * h * 4), flat = document.createElement('canvas'), pen = flat.getContext('2d');
        gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, data);
        flat.width = w; flat.height = h;
        for (let y = 0; y < h; y++) pen.putImageData(new ImageData(data.subarray(y * w * 4, (y + 1) * w * 4), w), 0, h - 1 - y);
        return await new Promise((r) => flat.toBlob(r, type, quality));
      } finally {
        if (gpu) release(t.free);
        moved = true;
        wake();
      }
    },
    destroy() {
      dead = true;
      halt();
      life.abort();
      sizes.disconnect();
      sight.disconnect();
      if (gpu) { release(gpu.main.free); release(gpu.free); }
      gpu = null;
    },
  };
}
