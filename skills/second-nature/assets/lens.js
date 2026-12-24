/**
 * second-nature · lens.js
 *
 * Effects on a picture, and changes from one picture to the next, on one shared WebGL2 context.
 * Light is mixed as light (sRGB in, linear maths, sRGB out, dithered). At rest the real <img> is on
 * the page and nothing runs. Without WebGL2 a change is a short fade and an effect is the plain picture.
 *
 *   change(host, { effect })          pictures in a host, one shown: to(i), scrub(p), release(v)
 *   effect(el, EFFECT, options)       an effect over an <img>, <video> or <canvas>: set(values)
 *   loupe(img, options)               a glass for pointer and keys
 *   motionBlur(el, options)           blur a moving picture along its path: moved(x, y)
 *   prewarm(effects, sources)         compile and decode before they are needed
 *   dispose(source) · closeLens()     free one picture, or everything
 *   shader({ name, glsl, values })    your own: vec4 effect(vec2 p), light, premultiplied
 *
 * Changes:  WHIP LIQUID FROST DEVELOP BURN CURL FOCUS BLINDS IRIS SHUTTER DISSOLVE SCAN
 * Effects:  LOUPE DEPTH RELIEF PRINT DUOTONE LUT HAZE WATER PROJECTOR GRAIN SMEAR
 *
 *   fitRect · toLight · toDisplay      object-fit as a texture window, sRGB both ways
 *   smearLength · weave · curlAt       blur by shutter angle, gate movement, a sheet on a roller
 *   grainAt · parseCube                grain by tone, a 3D .cube file
 *
 * A bundler drops the effects you do not import. Sources: references/motion/effects.md.
 */

import { springAt, SPRINGS, springFromBounce, prefersReducedMotion } from './physics.js';

const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const TAU = Math.PI * 2;

/* ── Pure helpers ───────────────────────────────────────────────────────── */

/** One channel, display value 0 to 1, as light. */
export const toLight = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
/** And back. */
export const toDisplay = (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);

/** CSS object-fit as [scaleX, scaleY, offsetX, offsetY]: picture = box * scale + offset, 0 to 1. `focus`: object-position. */
export function fitRect(sw, sh, bw, bh, { fit = 'cover', focus = [0.5, 0.5] } = {}) {
  if (!(sw > 0 && sh > 0 && bw > 0 && bh > 0) || fit === 'fill') return [1, 1, 0, 0];
  const cover = Math.max(bw / sw, bh / sh), contain = Math.min(bw / sw, bh / sh);
  const k = fit === 'cover' ? cover : fit === 'contain' ? contain : fit === 'none' ? 1 : Math.min(1, contain);
  const x = bw / (sw * k), y = bh / (sh * k);
  return [x, y, (1 - x) * focus[0], (1 - y) * focus[1]];
}

/** Length of the streak for something moving at `speed` a second: 180 degrees at 24 a second is 1/48 s. */
export const smearLength = (speed, { angle = 180, fps = 24 } = {}) => (speed * angle) / 360 / fps;

/** Film moving in a gate: a slow drift and a small jump each frame, about 1 at most, never repeating in view. */
export function weave(t, { fps = 24, seed = 1, out = [0, 0] } = {}) {
  const f = Math.floor(t * fps), jump = (n) => { const s = Math.sin((f + seed * 17) * n) * 43758.5453; return s - Math.floor(s) - 0.5; };
  out[0] = 0.55 * Math.sin(t * 2.3 + seed) * Math.sin(t * 0.71) + 0.35 * jump(12.9898);
  out[1] = 0.45 * Math.sin(t * 1.7 + seed * 2) + 0.6 * jump(78.233);
  return out;
}

/** A sheet on a roller of radius `r`, flat up to `line`: the place on it seen at `u`, { front }, { back } or neither. */
export function curlAt(u, line, r, width = 1) {
  const d = u - line, out = {};
  if (d > r) return out;
  if (d <= 0) out.front = u;
  else out.front = line + r * Math.asin(d / r);
  const back = d <= 0 ? line + Math.PI * r - d : line + r * (Math.PI - Math.asin(d / r));
  if (back <= width) { out.back = back; delete out.front; } else if (out.front > width) delete out.front;
  return out;
}

/** Strength of grain by lightness (0 to 1 as displayed): none in clear film, most in the dark middle tones. */
export const grainAt = (tone) => { const t = clamp(tone); return 3.7 * t ** 0.7 * (1 - t) ** 1.35; };

/** A 3D .cube file → { size, data, min, max }. Red changes fastest. Throws on a broken file, or a 1D one. */
export function parseCube(text) {
  let size = 0, min = [0, 0, 0], max = [1, 1, 1];
  const data = [];
  for (const line of String(text).split(/\r?\n/)) {
    const [k, ...v] = line.trim().split(/\s+/), n = v.map(Number);
    if (k === 'LUT_3D_SIZE') size = n[0];
    else if (k === 'DOMAIN_MIN') min = n;
    else if (k === 'DOMAIN_MAX') max = n;
    else if (/^[-+.\d]/.test(k)) data.push(+k, n[0], n[1]);
  }
  if (!(size >= 2 && size <= 256) || data.length !== size ** 3 * 3 || !data.every(Number.isFinite)) throw new Error(`parseCube: ${data.length / 3} colours for size ${size}`);
  return { size, min, max, data: Float32Array.from(data) };
}

/* ── The language of the shaders ────────────────────────────────────────── */

const VERTEX = `#version 300 es
out vec2 v; uniform vec4 uPad; void main(){ vec2 p = vec2(gl_VertexID == 1 ? 2. : 0., gl_VertexID == 2 ? 2. : 0.); v = vec2(p.x, 1. - p.y) * uPad.xy + uPad.zw; gl_Position = vec4(p * 2. - 1., 0, 1); }`;

/**
 * For every effect: p is 0 to 1 from the top left; A(p), B(p) the picture and the next one, as light; uMap a depth or
 * height; uSize CSS px; uP progress, uV its speed a second, uT seconds, uDir direction.
 */
const PRELUDE = `#version 300 es
precision highp float;precision highp sampler3D;
in vec2 v;out vec4 o_;
uniform sampler2D uA,uB,uMap;uniform vec4 uFitA,uFitB,uFitMap;uniform vec2 uSize,uDir;uniform float uP,uV,uT,uClear;
vec4 pick(sampler2D s,vec4 f,vec2 p,float lod){vec2 q=p*f.xy+f.zw,e=abs(q-.5)- .5;vec4 c=textureLod(s,q,lod);c.rgb*=c.a;float in_=step(max(e.x,e.y),0.);return c*mix(max(in_,step(max(f.x,f.y),1.0001)),in_,uClear);}
float lodOf(sampler2D s,vec4 f,float px){vec2 t=vec2(textureSize(s,0))*f.xy/uSize;return max(0.,log2(max(t.x,t.y)*max(px,.001)));}
vec4 A(vec2 p){return pick(uA,uFitA,p,lodOf(uA,uFitA,length(dFdx(v)*uSize))- .4);}
vec4 B(vec2 p){return pick(uB,uFitB,p,lodOf(uB,uFitB,length(dFdx(v)*uSize))- .4);}
float luma(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
float tone(vec3 c){return pow(clamp(luma(c),0.,1.),1./2.2);}
float hash(vec2 p){uvec2 u=uvec2(ivec2(floor(p))+40000);uint n=u.x*1597334677u ^ u.y*3812015801u;n=(n ^ (n >> 15))*2246822519u;n ^= n >> 13;return float(n*3266489917u >> 8)/16777216.;}
float noise(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for (int i=0;i<5;i++){s+=a*noise(p);p=mat2(.8,.6,-.6,.8)*p*2.03+7.1;a*=.5;}return s;}
vec4 disc(sampler2D s,vec4 f,vec2 p,float px){vec4 c=vec4(0);float l=lodOf(s,f,px*.42),h=hash(gl_FragCoord.xy)*6.2832;for (int i=0;i<32;i++){float k=float(i)+.5,a=k*2.39996+h;c+=pick(s,f,p+vec2(cos(a),sin(a))*sqrt(k/32.)*px/uSize,l);}return c/32.;}
vec4 discA(vec2 p,float px){return disc(uA,uFitA,p,px);}
vec4 discB(vec2 p,float px){return disc(uB,uFitB,p,px);}
vec4 sharpA(vec2 p){return pick(uA,uFitA,p,lodOf(uA,uFitA,1.));}
vec4 sharpB(vec2 p){return pick(uB,uFitB,p,lodOf(uB,uFitB,1.));}
vec3 coded(vec3 k){return mix(k*12.92,1.055*pow(max(k,1e-6),vec3(1./2.4))- .055,step(.0031308,k));}
`;
const EPILOGUE = `
void main(){vec4 c=effect(v);c=max(c,0.);vec3 k=c.a>0.?c.rgb/c.a:vec3(0);k=coded(min(k,1.));
 k+=(hash(gl_FragCoord.xy)+hash(gl_FragCoord.xy+311.)- 1.)/255.;o_=vec4(clamp(k,0.,1.)*c.a,c.a);}`;

/** Your own effect. `values` are its uniforms: declare nothing. `still` says when the plain picture will do; `clear` keeps the outside empty. */
export function shader({ name, glsl, values = {}, spring = null, still = null, clear = false, live = false }) {
  const type = (x) => (typeof x === 'number' ? 'float' : `vec${x.length}`);
  return Object.freeze({ name, values: Object.freeze({ ...values }), spring, still, clear, live, source: `${PRELUDE}${Object.entries(values).map(([k, x]) => `uniform ${type(x)} ${k};`).join('')}\n${glsl}${EPILOGUE}` });
}

/* ── Changes: uP goes 0 to 1 ────────────────────────────────────────────── */

const QUICK = springFromBounce(0.45, 0), SOFT = springFromBounce(0.95, 0), SLOW = springFromBounce(1.7, 0);

/** The camera is thrown round. Streaks by true speed: held still, it is sharp. */
export const WHIP = /* @__PURE__ */ shader({ name: 'whip', spring: springFromBounce(0.55, 0.12), values: { shutter: 1 / 48 }, glsl: `
vec4 at(vec2 p){float x=dot(p,abs(uDir)),s=uDir.x+uDir.y;vec2 across=abs(uDir);float k=s>0.?x:1.-x;bool next=k>=1.;if (next)k -= 1.;k=k<0.?-k:k>1.?2.-k:k;k=s>0.?k:1.-k;vec2 q=mix(p,vec2(k),across);return next?sharpB(q):sharpA(q);}
vec4 effect(vec2 p){float l=clamp(abs(uV)*shutter,0.,.6),px=l*dot(uSize,abs(uDir));if (px<1.)return at(p+uDir*uP);vec4 s=vec4(0);float h=hash(gl_FragCoord.xy);for (int i=0;i<36;i++)s+=at(p+uDir*(uP+((float(i)+h)/36.-.5)*l));return s/36.;}` });

/** The old picture drains along its own tones: dark places give way first. */
export const LIQUID = /* @__PURE__ */ shader({ name: 'liquid', spring: SOFT, values: { reach: 0.16 }, glsl: `
float well(vec2 p){return mix(tone(pick(uA,uFitA,p,lodOf(uA,uFitA,26.)).rgb),tone(pick(uB,uFitB,p,lodOf(uB,uFitB,26.)).rgb),.35);}
vec4 effect(vec2 p){float m=well(p);vec2 e=vec2(14.)/uSize,g=vec2(well(p+vec2(e.x,0))- well(p-vec2(e.x,0)),well(p+vec2(0,e.y))- well(p-vec2(0,e.y)));float k=smoothstep(m*.45,m*.45+.55,uP),w=k*(1.-k)*4.;vec2 d=(g*1.6+uDir.yx*vec2(0,.5))*reach;vec4 a=A(p-d*k*1.7),b=B(p+d*(1.-k)*1.7);return mix(a,b,smoothstep(.1,.8,k))*(1.+.10*w*(g.x+g.y)*4.);}` });

/** Ice grows in from the edges, covers, and melts to the next picture. */
export const FROST = /* @__PURE__ */ shader({ name: 'frost', spring: SLOW, values: { scale: 1 }, glsl: `
float ice(vec2 q){vec2 w=vec2(fbm(q*.7),fbm(q*.7+9.));q+=w*1.7;float s=0.,a=.55;for (int i=0;i<5;i++){float n=1.-abs(2.*noise(q)- 1.);s+=a*n*n*n;q=mat2(.52,.85,-.85,.52)*q*2.1;a*=.55;}return s;}
vec4 effect(vec2 p){vec2 q=p*uSize/95.*scale;float edge=min(min(p.x,1.-p.x)*uSize.x,min(p.y,1.-p.y)*uSize.y)/min(uSize.x,uSize.y)*2.;float n=ice(q);float in_=smoothstep(0.,.52,uP)*1.75,out_=smoothstep(.5,1.,uP)*1.75;float grow=edge+.75*(1.-n)- .45,c=smoothstep(grow-.05,grow+.25,in_)*(1.-smoothstep(1.3-grow-.05,1.3-grow+.32,out_));if (uP<=0.)c=0.;if (uP>=1.)c=0.;
 vec2 e=vec2(.02,0);vec2 g=vec2(ice(q+e)- n,ice(q+e.yx)- n)/.02;vec2 o=p+g*9.*c/uSize;float r=16.*c;vec4 pic=uP<.5?(r>.6?discA(o,r):A(p)):(r>.6?discB(o,r):B(p));float s=smoothstep(.44,.56,uP);if (s>0.&&s<1.)pic=mix(discA(o,max(r,1.)),discB(o,max(r,1.)),s);
 float lit=clamp(.9+.07*(g.x*-.6+g.y*-.8),.3,1.5);return vec4(mix(pic.rgb,mix(pic.rgb,vec3(.66,.74,.80)*lit,.22+.62*n),c),pic.a);}` });

/** A print in the tray: the darkest tones first, unevenly, the edges last. */
export const DEVELOP = /* @__PURE__ */ shader({ name: 'develop', spring: SLOW, values: { paper: [0.80, 0.77, 0.70] }, glsl: `
vec4 effect(vec2 p){vec4 b=B(p),a=A(p);vec3 d=-log(clamp(b.rgb/paper,.004,1.));float t=tone(b.rgb),e=length(p-.5)*.5,n=fbm(p*uSize/170.);float start=t*.42+e*.28+(n-.5)*.34;float k=smoothstep(start,start+.42,(uP-.12)/.88*1.12);k=mix(k,1.,smoothstep(.93,1.,uP));vec3 c=paper*exp(-d*k);c=mix(c,b.rgb,smoothstep(.8,1.,k));return mix(a,vec4(c,max(a.a,b.a)),smoothstep(0.,.12,uP));}` });

/** Daylight reaches the film: up once, down once, never a flicker. */
export const BURN = /* @__PURE__ */ shader({ name: 'burn', spring: SOFT, values: { warmth: [1, 0.30, 0.05], stops: 2.2 }, glsl: `
vec4 effect(vec2 p){float x=dot(p-.5,uDir)+.5,n=fbm(p*vec2(1.5,.8)+3.);float up=1.-abs(2.*uP-1.);float k=smoothstep(1.-x*.7-n*.5,1.65-x*.7-n*.5,up*1.75);vec4 a=A(p),b=B(p),c=mix(a,b,smoothstep(.44,.56,uP));vec3 e=c.rgb*exp2(k*stops)+warmth*(exp2(k*stops*.8)- 1.)*1.5;return vec4(mix(c.rgb,1.-exp(-e),smoothstep(0.,.12,k)),max(a.a,b.a));}` });

/** A sheet of paper turned over a roller, with its back, its shade and its shadow. */
export const CURL = /* @__PURE__ */ shader({ name: 'curl', spring: SOFT, values: { radius: 0.09, tilt: 0.16, back: [0.78, 0.76, 0.71] }, glsl: `
vec4 effect(vec2 p){float s=uDir.x+uDir.y;vec2 f=vec2(uSize.x/uSize.y,1.);vec2 along=normalize(vec2(1.,-tilt*(1.-uP)*2.));vec2 q=vec2(s>0.?p.x:1.-p.x,p.y)*f;vec2 o=vec2(f.x,.5);float w=f.x;float r=radius*w*(.6+.4*sin(3.1416*clamp(uP,0.,1.)));float line=mix(w+tilt*.7,-w*.02-3.1416*r-tilt*.7,uP);float u=dot(q-o,along)+w,d=u-line;vec4 b=B(p);
 if (uP<=0.)return A(p);if (uP>=1.)return b;
 float back_=d<=0.?line+3.1416*r-d:line+r*(3.1416-asin(clamp(d/r,0.,1.))),front=d<=0.?u:line+r*asin(clamp(d/r,0.,1.));vec2 qb=q+along*(back_-u),qf=q+along*(front-u);vec2 pb=qb/f,pf=qf/f;if (s<0.){pb.x=1.-pb.x;pf.x=1.-pf.x;}
 vec2 e=.5-abs(pb-.5),g=.5-abs(pf-.5);float aa=1./uSize.y;float onb=d<r?smoothstep(-aa,aa,min(e.x,e.y)):0.,onf=d<r?smoothstep(-aa,aa,min(g.x,g.y)):0.;
 float gone=max(d-r,0.)/r;b.rgb*=1.-.55*exp(-gone*1.6)*smoothstep(0.,.08,uP)*smoothstep(1.,.92,uP);vec4 c=b;float th=clamp(d/r,0.,1.);vec4 a=sharpA(pf);float near_=smoothstep(-r*2.2,0.,d);a.rgb*=mix(1.,.62,th*th)*(1.-.28*near_*(1.-onb));c=mix(c,a,onf);
 float lie=d<=0.?1.:sqrt(1.-th*th);vec3 ghost=pick(uA,uFitA,pb,lodOf(uA,uFitA,5.)).rgb;vec3 bk=back*mix(vec3(1),ghost+.35,.16)*mix(.50,1.06,smoothstep(0.,1.,lie))*(1.-.12*smoothstep(r*1.5,0.,-d));return mix(c,vec4(bk,1.),onb);}` });

/** Out of focus, a cut nobody sees, in again. */
export const FOCUS = /* @__PURE__ */ shader({ name: 'focus', spring: SOFT, values: { blur: 34, breathe: 0.025 }, glsl: `
vec4 effect(vec2 p){float k=1.-abs(2.*clamp(uP,0.,1.)- 1.);k=k*k*(3.-2.*k);float r=blur*k;vec2 q=(p-.5)*(1.-breathe*k)+.5;if (r<.5)return uP<.5?A(q):B(q);float s=smoothstep(.42,.58,uP);if (s<=0.)return discA(q,r);if (s>=1.)return discB(q,r);return mix(discA(q,r),discB(q,r),s);}` });

/** Slats that turn. */
export const BLINDS = /* @__PURE__ */ shader({ name: 'blinds', spring: SOFT, values: { slats: 9, soft: 10 }, glsl: `
vec4 effect(vec2 p){vec2 ax=abs(uDir);float len=dot(uSize,ax),x=dot(p,ax),s=uDir.x+uDir.y;if (s<0.)x=1.-x;float i=floor(x*slats),f=fract(x*slats),w=soft*slats/len;float t=clamp(uP*1.5-i/slats*.5,0.,1.),k=1.-smoothstep(t*(1.+w)- w,t*(1.+w),f);vec4 a=A(p);a.rgb*=1.-.35*t*(1.-f);return mix(a,B(p),t<=0.?0.:k);}` });

/** Leaves of a lens open on the next picture. */
export const IRIS = /* @__PURE__ */ shader({ name: 'iris', spring: SOFT, values: { leaves: 7, at: [0.5, 0.5], soft: 8 }, glsl: `
vec4 effect(vec2 p){vec2 q=(p-at)*uSize;float R=length((abs(at-.5)+.5)*uSize)*1.12+soft,k=clamp(uP,0.,1.),a=atan(q.y,q.x)+k*.9,st=6.2832/leaves,m=mod(a,st)- st*.5;float d=mix(cos(m)/cos(st*.5),1.,.35+.4*k)*length(q)- R*k*k*1.06;float s=smoothstep(soft,-soft*.2,d);if (k<=0.)s=0.;if (k>=1.)s=1.;vec4 o=A(p);o.rgb*=1.-.30*smoothstep(70.,0.,d)*smoothstep(0.,.1,k)*(1.-s);return mix(o,B(p),s);}` });

/** A focal-plane shutter: the first curtain covers, the second uncovers. */
export const SHUTTER = /* @__PURE__ */ shader({ name: 'shutter', spring: QUICK, values: { soft: 26 }, glsl: `
vec4 effect(vec2 p){float x=dot(p-.5,uDir)+.5,w=soft/dot(uSize,abs(uDir)),a=clamp(uP*2.,0.,1.),b=clamp(uP*2.-1.,0.,1.);float shut=1.-smoothstep(a*(1.+w)- w,a*(1.+w),x),open_=1.-smoothstep(b*(1.+w)- w,b*(1.+w),x);vec4 o=A(p)*vec4(vec3(1.-shut),1);return mix(o,B(p),b>0.?open_:0.);}` });

/** The lights go last (or first, with order -1). */
export const DISSOLVE = /* @__PURE__ */ shader({ name: 'dissolve', spring: SOFT, values: { order: 1, soft: 0.25, rough: 0.12 }, glsl: `
vec4 effect(vec2 p){vec4 a=A(p),b=B(p);float t=tone(a.rgb);t=order>0.?t:1.-t;t=clamp(t+(fbm(p*uSize/60.)- .5)*rough*2.,0.,1.);float k=smoothstep(t*(1.-soft),t*(1.-soft)+soft,uP);return mix(a,b,k);}` });

/** A lamp passes under the glass and leaves the picture behind it. */
export const SCAN = /* @__PURE__ */ shader({ name: 'scan', spring: springFromBounce(1.5, 0), values: { lamp: [0.85, 1, 0.94], width: 9 }, glsl: `
vec4 effect(vec2 p){float x=dot(p-.5,uDir)+.5,L=dot(uSize,abs(uDir)),d=(uP*1.06-.03-x)*L;float slip=exp(-max(d,0.)/46.)*(noise(vec2(uP*60.,3.))- .5)*clamp(abs(uV),0.,1.)*9.;vec4 c=d>0.?B(p+uDir*slip/L):A(p);float on=smoothstep(0.,.03,uP)*smoothstep(1.,.97,uP);float g=exp(-pow(d/width,2.))*1.5+.20*exp(-abs(d)/60.);c.rgb+=lamp*g*on*(.35+c.rgb);return c;}` });

/* ── Effects on one picture ─────────────────────────────────────────────── */

/** A glass at `at` (CSS px). True magnification in the middle, bent and split only near the rim. */
export const LOUPE = /* @__PURE__ */ shader({ name: 'loupe', still: (v) => v.radius < 1, values: { at: [0, 0], radius: 0, zoom: 3, bend: 0.32 }, glsl: `
vec4 effect(vec2 p){vec2 x=p*uSize,d=x-at;float R=max(radius,.001),k=length(d)/R;vec4 c=A(p);if (k>1.25)return c;c.rgb*=1.-.42*smoothstep(1.25,.92,length(d-vec2(0,R*.05))/R);if (k>=1.)return c;float b=1.+bend*zoom*pow(k,6.);vec4 g;for (int i=0;i<3;i++){vec2 q=(at+d/zoom*b*(1.+(float(i)- 1.)*.012*pow(k,4.)))/uSize;vec4 s=pick(uA,uFitA,q,lodOf(uA,uFitA,.7/zoom));g[i]=s[i];g.a=s.a;}g.rgb*=1.-.5*pow(k,9.);vec2 l=d/R;g.rgb+=.10*smoothstep(.16,0.,abs(length(l-vec2(.10,.12))- .82))*smoothstep(-.2,-.9,l.x+l.y);return mix(g,vec4(vec3(.012),1.),smoothstep(1.-2.5/R,1.-.5/R,k));}` });

/** A photograph with a depth map (white is near) that shifts under 2 degrees. Far detail fills the holes. */
export const DEPTH = /* @__PURE__ */ shader({ name: 'depth', still: (v) => Math.hypot(...v.look) < 0.002, values: { look: [0, 0], amount: 0.018, plane: 0.45 }, glsl: `
float z(vec2 p){return textureLod(uMap,clamp(p*uFitMap.xy+uFitMap.zw,0.,1.),lodOf(uMap,uFitMap,1.)).r;}
vec4 effect(vec2 p){vec2 s=look*amount*vec2(1.,uSize.x/uSize.y),c=(p-.5)*(1.-2.*amount*length(look))+.5;float l=1.,h=0.;vec2 q=c;for (int i=0;i<28;i++){q=c-s*(l-plane);h=z(q);if (h>=l)break;l -= 1./28.;}float a=l+1./28.;for (int i=0;i<4;i++){float m=(a+l)*.5;vec2 t=c-s*(m-plane);if (z(t)>=m){l=m;q=t;}else a=m;}float jump=z(q)- l;if (jump>.10){vec2 away=normalize(s+1e-6)*5./uSize;float n=z(q+away),f=z(q-away);q+=n<f?away*1.5:-away*1.5;}return A(q);}` });

/** One lamp across paint, stitches or paper: `lamp` is x, y, height. The map is a height, or a normal map with normals 1. */
export const RELIEF = /* @__PURE__ */ shader({ name: 'relief', values: { lamp: [-0.7, -0.5, 0.35], depth: 3, key: 1, normals: 0 }, glsl: `
float h(vec2 p){return textureLod(uMap,p*uFitMap.xy+uFitMap.zw,0.).r;}
vec4 effect(vec2 p){vec4 c=A(p);vec2 e=1./uSize;vec3 n;if (normals>.5){n=textureLod(uMap,p*uFitMap.xy+uFitMap.zw,0.).xyz*2.-1.;n.y=-n.y;}else n=vec3((h(p-vec2(e.x,0))- h(p+vec2(e.x,0)))*depth*4.,(h(p-vec2(0,e.y))- h(p+vec2(0,e.y)))*depth*4.,1.);n=normalize(n);vec3 L=normalize(vec3(lamp.xy-(p-.5)*.5,lamp.z)),F=vec3(0,0,1);float lit=max(dot(n,L),0.)/max(L.z,.05),sp=pow(max(dot(n,normalize(L+F)),0.),40.)- pow(max(dot(F,normalize(L+F)),0.),40.);c.rgb=c.rgb*mix(1.,.28+.72*lit,key)+max(sp,0.)*.08*key;return c;}` });

/** Four inks at their own angles, slightly out of register. `cell` in CSS px. */
export const PRINT = /* @__PURE__ */ shader({ name: 'print', values: { cell: 5, slip: 0.8, paper: [0.86, 0.83, 0.75], gain: 0.04 }, glsl: `
float dot_(vec2 x,float a,float ink){float c=cos(a),s=sin(a);vec2 q=mat2(c,-s,s,c)*x/cell;vec2 f=fract(q)- .5;float w=.5+.25*(cos(f.x*6.2832)+cos(f.y*6.2832));float t=1.-clamp(ink+gain*4.*ink*(1.-ink),0.,1.),k=fwidth(q.x)*1.6;return smoothstep(t-k,t+k,w);}
vec3 inks(vec2 p){vec4 c=pick(uA,uFitA,p,lodOf(uA,uFitA,cell*.5));return pow(clamp(c.rgb+(1.-c.a),0.,1.),vec3(1./1.8));}
vec4 effect(vec2 p){vec2 x=p*uSize,o=vec2(slip)/uSize;vec3 c=1.-inks(p+o),m=1.-inks(p-o*vec2(1.3,.4)),y=1.-inks(p+o*vec2(.2,-1.4)),k=1.-inks(p);float K=min(min(k.r,k.g),k.b),u=K*K*K*.8,d=1.-u;vec3 r=paper;r*=mix(vec3(1),vec3(.02,.30,.60),dot_(x,.2618,clamp((c.r-u)/d,0.,1.)));r*=mix(vec3(1),vec3(.66,.03,.19),dot_(x,1.309,clamp((m.g-u)/d,0.,1.)));r*=mix(vec3(1),vec3(.93,.74,.02),dot_(x,0.,clamp((y.b-u)/d,0.,1.)));r*=mix(vec3(1),vec3(.03),dot_(x,.7854,u));return vec4(r,1.);}` });

/** Two inks, as light, not display values. */
export const DUOTONE = /* @__PURE__ */ shader({ name: 'duotone', still: (v) => v.amount <= 0, values: { ink: [0.02, 0.03, 0.09], light: [0.90, 0.62, 0.30], amount: 1, contrast: 1.1 }, glsl: `
vec4 effect(vec2 p){vec4 c=A(p);float t=clamp((tone(c.rgb)- .5)*contrast+.5,0.,1.);vec3 d=exp(mix(log(ink),log(light),t));return vec4(mix(c.rgb,d*c.a,amount),c.a);}` });

/** A 3D table from parseCube(), read on display values as graders expect. Pass { cube } as an option. */
export const LUT = /* @__PURE__ */ shader({ name: 'lut', still: (v) => v.amount <= 0, values: { amount: 1, low: [0, 0, 0], high: [1, 1, 1] }, glsl: `uniform sampler3D uLut;
vec4 effect(vec2 p){vec4 c=A(p);vec3 k=c.a>0.?c.rgb/c.a:vec3(0);k=coded(k);float n=float(textureSize(uLut,0).x);vec3 g=texture(uLut,clamp((k-low)/(high-low),0.,1.)*(n-1.)/n+.5/n).rgb;g=mix(k,g,amount);g=mix(g/12.92,pow((max(g,0.)+.055)/1.055,vec3(2.4)),step(.04045,g));return vec4(g*c.a,c.a);}` });

/** Hot air: most near the ground, rising, never more than a few px. */
export const HAZE = /* @__PURE__ */ shader({ name: 'haze', live: true, still: (v) => v.amount <= 0, values: { amount: 3, top: 0.45, speed: 1 }, glsl: `
vec4 effect(vec2 p){float k=smoothstep(1.-top,1.,p.y);if (k<=0.)return A(p);vec2 q=p*uSize/vec2(70.,34.);float t=uT*speed;vec2 n=vec2(fbm(q+vec2(0,t*2.1)),fbm(q*1.3+vec2(5.,t*2.7)))- .47;return A(p+n*vec2(1.,.55)*amount*2.*k*k/uSize);}` });

/** Shallow water over the picture. */
export const WATER = /* @__PURE__ */ shader({ name: 'water', live: true, still: (v) => v.amount <= 0, values: { amount: 7, scale: 160, sky: [0.75, 0.86, 0.95], speed: 1 }, glsl: `
float w(vec2 q){float t=uT*speed;q+=.35*vec2(noise(q*.7+t*.13),noise(q*.7+8.-t*.11));return .5*noise(q+vec2(t*.22,t*.07))+.3*noise(q*1.9-vec2(t*.19,-t*.24))+.2*noise(q*3.7+vec2(-t*.4,t*.31));}
vec4 effect(vec2 p){p=(p-.5)*(1.-2.*amount/uSize)+.5;vec2 q=p*uSize/scale;float e=.06;vec2 g=vec2(w(q+vec2(e,0))- w(q-vec2(e,0)),w(q+vec2(0,e))- w(q-vec2(0,e)))/(2.*e);vec4 c=A(p+g*amount/uSize);float s=pow(clamp(dot(g,vec2(-.6,-.8))*1.1,0.,1.),3.)*clamp(amount/7.,0.,1.);c.rgb=c.rgb*(1.+.16*(g.x+g.y)*min(amount/7.,1.))+sky*s*.5*c.a;return c;}` });

/** Film or a slide in a gate: small weave (px), falloff, a warm lamp, one hair, focus in px. */
export const PROJECTOR = /* @__PURE__ */ shader({ name: 'projector', values: { shift: [0, 0], falloff: 0.38, lamp: [1, 0.90, 0.72], hair: 1, blur: 0, lit: 1 }, glsl: `
float strand(vec2 x){float d=1e4;vec2 a=vec2(.0,.0);for (int i=0;i<14;i++){float t=float(i+1)/14.;vec2 b=vec2(t*46.+7.*sin(t*5.),-34.*t*t+12.*sin(t*3.6));vec2 q=x-a,l=b-a;d=min(d,length(q-l*clamp(dot(q,l)/dot(l,l),0.,1.)));a=b;}return d;}
vec4 effect(vec2 p){vec2 q=p+shift/uSize,e=(.5-abs(q-.5))*uSize,f=p-.5;float r2=dot(f,f)*2.;float b=blur*(1.+.8*r2);vec4 c=b<.5?A(q):discA(q,b);vec2 g=min(e,14.);float cr=14.-length(14.-g);float m=smoothstep(-.6-b,.8+b,min(cr,min(e.x,e.y)));vec2 hx=(q-vec2(.24,1.))*uSize;float hr=hair*(1.-smoothstep(.4+b*.3,1.5+b,strand(hx)))/(1.+b*.4);return vec4(c.rgb*lamp*m*lit*(1.-hr*.92)*pow(1.-falloff*r2,2.),1.);}` });

/** Grain in the dyes: it changes density, so it follows the tone. `size` in CSS px. `seed` is one frame. */
export const GRAIN = /* @__PURE__ */ shader({ name: 'grain', still: (v) => v.amount <= 0, values: { amount: 0.12, size: 1.3, colour: 0.35, seed: 0 }, glsl: `
vec3 g3(vec2 x){return vec3(noise(x),noise(x+91.7),noise(x+47.3))- .5;}
vec4 effect(vec2 p){vec4 c=A(p);vec2 x=p*uSize/size+vec2(hash(vec2(seed,3.)),hash(vec2(seed,7.)))*900.;vec3 n=g3(x)+.6*g3(x*mat2(.8,.6,-.6,.8)*.53)+.5*g3(x*1.9);n=mix(vec3(n.r),n,colour);float t=tone(c.rgb);c.rgb*=exp(-n*amount*3.2*pow(max(t,1e-3),.7)*pow(1.-t,1.35)*2.2);return c;}` });

/** Motion blur of a cut-out by its own movement, `by` in CSS px. Give it room with { pad }. */
export const SMEAR = /* @__PURE__ */ shader({ name: 'smear', clear: true, still: (v) => Math.hypot(...v.by) < 0.75, values: { by: [0, 0] }, glsl: `
vec4 effect(vec2 p){vec4 s=vec4(0);float h=hash(gl_FragCoord.xy),l=lodOf(uA,uFitA,max(1.,length(by)/40.));for (int i=0;i<32;i++)s+=pick(uA,uFitA,p-by*((float(i)+h)/32.-.5)/uSize,l);return s/32.;}` });

/* ── The shared context ─────────────────────────────────────────────────── */

let shared = null, refused = false;

function openLens() {
  if (shared || refused) return shared;
  const canvas = document.createElement('canvas'), gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
  if (!gl) { refused = true; return null; }
  const views = new Set(), programs = new Map(), textures = new Map(), life = new AbortController();
  let raf = 0, last = 0, lost = false, parallel, empty, blank;
  const boot = () => { parallel = gl.getExtension('KHR_parallel_shader_compile'); empty = gl.createVertexArray(); blank = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, blank); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); };
  boot();

  function program(effect) {
    let p = programs.get(effect);
    if (p) return p;
    const h = gl.createProgram(), parts = [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, effect.source]].map(([k, s]) => { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(h, x); return x; });
    gl.linkProgram(h);
    p = { h, parts, at: null };
    programs.set(effect, p);
    return p;
  }
  // asking whether it linked makes the page wait
  const done = (p) => p.at || !parallel || gl.getProgramParameter(p.h, parallel.COMPLETION_STATUS_KHR);
  function ready(effect) {
    const p = program(effect);
    if (p.at) return p;
    if (!gl.getProgramParameter(p.h, gl.LINK_STATUS)) { if (gl.isContextLost()) return null; throw new Error(`lens: ${effect.name}: ${gl.getShaderInfoLog(p.parts[1]) || gl.getProgramInfoLog(p.h)}`); }
    p.at = {};
    for (let i = gl.getProgramParameter(p.h, gl.ACTIVE_UNIFORMS); i--;) { const u = gl.getActiveUniform(p.h, i); p.at[u.name] = [gl.getUniformLocation(p.h, u.name), u.size && u.type]; }
    gl.useProgram(p.h);
    ['uA', 'uB', 'uMap', 'uLut'].forEach((n, i) => p.at[n] && gl.uniform1i(p.at[n][0], i));
    for (const x of p.parts) gl.deleteShader(x);
    return p;
  }

  const wrap = (target, list) => { for (const [k, x] of list) gl.texParameteri(target, gl[`TEXTURE_${k}`], x); }, EDGE = ['S', 'T', 'R'].map((k) => [`WRAP_${k}`, gl.CLAMP_TO_EDGE]), SOFT_ = [['MIN_FILTER', gl.LINEAR_MIPMAP_LINEAR], ...EDGE];
  const natural = (s) => [s.naturalWidth || s.videoWidth || s.width || 0, s.naturalHeight || s.videoHeight || s.height || 0];
  const usable = (s) => !!s && natural(s)[0] > 0 && (s.complete ?? true) && (s.readyState === undefined || s.readyState >= 2);
  /** A picture on the card, with mipmaps, read back as light. `fresh` sends it again (video, a canvas). A map is data: `data` keeps it as stored. */
  function texture(source, fresh, data) {
    let t = textures.get(source);
    const src = source.currentSrc || source.src || '';
    if (t && !fresh && t.src === src) return t.h;
    if (!t) textures.set(source, (t = { h: gl.createTexture() }));
    t.src = src;
    gl.bindTexture(gl.TEXTURE_2D, t.h);
    gl.texImage2D(gl.TEXTURE_2D, 0, data ? gl.RGBA8 : gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.generateMipmap(gl.TEXTURE_2D);
    wrap(gl.TEXTURE_2D, SOFT_);
    return t.h;
  }
  function table(cube) {
    let t = textures.get(cube);
    if (t) return t.h;
    textures.set(cube, (t = { h: gl.createTexture() }));
    const n = cube.size, data = new Float32Array(n ** 3 * 4).fill(1);
    for (let i = 0; i < n ** 3; i++) data.set(cube.data.subarray(i * 3, i * 3 + 3), i * 4);
    gl.bindTexture(gl.TEXTURE_3D, t.h);
    gl.texImage3D(gl.TEXTURE_3D, 0, gl.RGBA16F, n, n, n, 0, gl.RGBA, gl.FLOAT, data);
    wrap(gl.TEXTURE_3D, [['MIN_FILTER', gl.LINEAR], ...EDGE]);
    return t.h;
  }

  const put = (at, x) => { if (!at) return; if (typeof x === 'number') gl.uniform1f(at[0], x); else gl[`uniform${x.length}fv`](at[0], x); };
  const ZERO = [0, 0, 0, 0], bind = (i, h, target = gl.TEXTURE_2D) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(target, h); };
  /** Draw a view at `scale` of its own pixels and hand it to the view's canvas. */
  function draw(v, scale = 1) {
    if (lost || !v.w || !usable(v.a)) return false;
    const p = ready(v.effect);
    if (!p) return false;
    const pad = v.pad, ratio = Math.min(2, devicePixelRatio || 1) * scale, w = Math.max(1, Math.round((v.w + pad * 2) * ratio)), h = Math.max(1, Math.round((v.h + pad * 2) * ratio));
    gl.activeTexture(gl.TEXTURE0);
    const ta = texture(v.a, v.fresh), tb = v.b && usable(v.b) ? texture(v.b, false) : blank, tm = v.map && usable(v.map) ? texture(v.map, false, true) : blank, tl = v.cube && table(v.cube);
    v.fresh = false;
    if (canvas.width < w || canvas.height < h) { canvas.width = Math.max(canvas.width, w); canvas.height = Math.max(canvas.height, h); }
    gl.viewport(0, 0, w, h);
    gl.useProgram(p.h);
    bind(0, ta); bind(1, tb); bind(2, tm); if (tl) bind(3, tl, gl.TEXTURE_3D);
    const fit = (s) => (s && usable(s) ? fitRect(...natural(s), v.w, v.h, v) : ZERO), { at } = p;
    v.box[0] = v.w; v.box[1] = v.h;
    v.edge[0] = 1 + (2 * pad) / v.w; v.edge[1] = 1 + (2 * pad) / v.h; v.edge[2] = -pad / v.w; v.edge[3] = -pad / v.h;
    put(at.uFitA, fit(v.a)); put(at.uFitB, fit(v.b)); put(at.uFitMap, fit(v.map)); put(at.uSize, v.box); put(at.uDir, v.dir); put(at.uP, v.p); put(at.uV, v.v); put(at.uT, v.t % 3600); put(at.uClear, v.effect.clear ? 1 : 0); put(at.uPad, v.edge);
    for (const k in v.effect.values) put(at[k], v.values[k]);
    gl.bindVertexArray(empty);
    gl.disable(gl.BLEND);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (v.out.width !== w || v.out.height !== h) { v.out.width = w; v.out.height = h; }
    v.ctx.globalCompositeOperation = 'copy';
    v.ctx.drawImage(canvas, 0, canvas.height - h, w, h, 0, 0, w, h);
    return true;
  }

  const tick = (now) => {
    raf = 0;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    let busy = false;
    for (const v of views) {
      if (!v.awake || !v.near) continue;
      if (last && now - last > 25) v.slow++; else if (v.slow > 0) v.slow -= 0.25;
      if (v.slow > 8 && v.scale > 0.5) { v.scale *= 0.75; v.slow = 0; }
      v.awake = v.step(dt) !== false;
      if (v.shown && !draw(v, v.awake ? v.scale : 1)) v.fail?.();
      if (!v.awake) { v.scale = Math.min(1, v.scale * 1.34); v.slow = 0; }
      busy ||= v.awake;
    }
    last = busy ? now : 0;
    if (busy && !document.hidden) raf = requestAnimationFrame(tick);
  };
  const wake = (v) => { v.awake = true; if (!raf && !document.hidden) raf = requestAnimationFrame(tick); };
  document.addEventListener('visibilitychange', () => { last = 0; if (!document.hidden && !raf) raf = requestAnimationFrame(tick); }, { signal: life.signal });
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; programs.clear(); textures.clear(); for (const v of views) v.fail?.(); }, { signal: life.signal });
  canvas.addEventListener('webglcontextrestored', () => { lost = false; boot(); for (const v of views) if (v.keep) { v.shown = true; wake(v); } }, { signal: life.signal });

  shared = {
    gl, wake, draw, program, done, ready, texture, views, usable,
    get lost() { return lost; },
    free(source) { const t = textures.get(source); if (t) { gl.deleteTexture(t.h); textures.delete(source); } },
    close() { life.abort(); cancelAnimationFrame(raf); for (const v of [...views]) v.fail?.(); views.clear(); for (const t of textures.values()) gl.deleteTexture(t.h); for (const p of programs.values()) gl.deleteProgram(p.h); textures.clear(); programs.clear(); gl.getExtension('WEBGL_lose_context')?.loseContext(); shared = null; },
  };
  return shared;
}

export const dispose = (source) => shared?.free(source);
export const closeLens = () => shared?.close();

const pause = (ms) => new Promise((r) => setTimeout(r, ms));
/** Compile and upload one at a time, so the first use has no hitch. True with WebGL2. */
export async function prewarm(effects = [], sources = []) {
  const lens = openLens();
  await Promise.all(sources.map((s) => s.decode?.().catch(() => {})));
  if (!lens || lens.lost) return false;
  for (const e of effects) lens.program(e);
  for (const e of effects) { while (shared === lens && !lens.lost && !lens.done(lens.program(e))) await pause(16); if (shared !== lens || lens.lost) return false; lens.ready(e); await pause(0); }
  for (const s of sources) { if (lens.usable(s) && !lens.lost) lens.texture(s); await pause(0); }
  return true;
}

/** A canvas laid exactly over `el`. Sizes are read when they change, never in a frame. */
function layer(lens, el, effect, options) {
  const out = document.createElement('canvas'), ctx = out.getContext('2d'), css = getComputedStyle(el);
  const focus = css.objectPosition.split(' ').map((x, i) => (x.endsWith('%') ? parseFloat(x) / 100 : 0.5));
  const v = { out, ctx, effect, a: null, b: null, map: null, cube: null, values: { ...effect.values }, w: 0, h: 0, box: new Float32Array(2), edge: new Float32Array(4), dir: [1, 0], p: 0, v: 0, t: 0, pad: 0, scale: 1, slow: 0, near: true, awake: false, shown: false, step: () => false, fit: el.tagName === 'CANVAS' ? 'fill' : css.objectFit, focus, ...options };
  if (el.tagName === 'VIDEO' && v.fit === 'fill') v.fit = 'contain';
  out.setAttribute('aria-hidden', 'true');
  out.style.cssText = 'position:absolute;pointer-events:none;display:none;margin:0;max-width:none';
  const measure = () => {
    v.w = el.offsetWidth; v.h = el.offsetHeight;
    Object.assign(out.style, { left: `${el.offsetLeft - v.pad}px`, top: `${el.offsetTop - v.pad}px`, width: `${v.w + v.pad * 2}px`, height: `${v.h + v.pad * 2}px`, borderRadius: v.pad ? '' : css.borderRadius });
    if (v.shown) lens.wake(v);
  };
  const sized = new ResizeObserver(measure), seen = new IntersectionObserver(([e]) => { v.near = e.isIntersecting; if (v.near && v.shown) lens.wake(v); }, { rootMargin: '100px' });
  measure(); sized.observe(el); seen.observe(el);
  lens.views.add(v);
  v.measure = measure;
  v.show = (on) => { v.shown = on; out.style.display = on ? '' : 'none'; };
  v.end = () => { sized.disconnect(); seen.disconnect(); lens.views.delete(v); out.remove(); };
  return v;
}

/* ── Using it ───────────────────────────────────────────────────────────── */

/** An effect on a picture, video or canvas. set() draws once; play() runs HAZE and WATER, not under reduced motion. */
export function effect(el, kind, { values = {}, map = null, cube = null, pad = 0, plays = kind.live } = {}) {
  const lens = openLens(), off = new AbortController(), calm = prefersReducedMotion();
  const now = { ...kind.values, ...values };
  if (cube) { now.low = cube.min; now.high = cube.max; }
  if (!lens) return { ok: false, values: now, set(x) { Object.assign(now, x); }, show() {}, play() {}, pause() {}, redraw() {}, destroy() {} };
  let running = false, gone = false, call = 0;
  const v = layer(lens, el, kind, { a: el, map, cube, pad, values: now, keep: true });
  el.after(v.out);
  const before = el.style.opacity, hide = (on) => { if (kind.clear) el.style.opacity = on ? '0' : before; };
  v.fail = () => { v.show(false); hide(false); };
  v.step = (dt) => { if (running) v.t += dt; return running; };
  const still = () => !running && !!kind.still?.(now);
  const refresh = () => {
    if (gone) return;
    if (still() || !lens.usable(v.a)) return v.fail();
    if (!v.shown) { v.measure(); if (!lens.draw(v)) return; v.show(true); hide(true); }
    lens.wake(v);
  };
  const film = () => { if (gone) return; v.fresh = true; refresh(); call = el.requestVideoFrameCallback?.(film); };
  if (el.tagName === 'VIDEO') { if (el.requestVideoFrameCallback) call = el.requestVideoFrameCallback(film); else el.addEventListener('timeupdate', () => { v.fresh = true; refresh(); }, { signal: off.signal }); }
  if (el.tagName !== 'CANVAS') el.addEventListener(el.tagName === 'VIDEO' ? 'loadeddata' : 'load', refresh, { signal: off.signal });
  map?.addEventListener?.('load', refresh, { signal: off.signal });
  prewarm([kind]).then(() => { if (gone) return; if (plays && !calm) running = true; refresh(); }, (e) => console.error(e));
  return {
    ok: true, values: now, canvas: v.out,
    set(x) { Object.assign(now, x); refresh(); },
    /** Read another picture from now on. */
    show(x) { v.a = x; refresh(); },
    play() { if (!calm) { running = true; refresh(); } },
    pause() { running = false; refresh(); },
    /** The source itself changed: a canvas was painted again. */
    redraw() { v.fresh = true; refresh(); },
    destroy() { if (gone) return; gone = true; off.abort(); el.cancelVideoFrameCallback?.(call); v.fail(); v.end(); lens.free(el); if (map) lens.free(map); if (cube) lens.free(cube); },
  };
}

/** Pictures stacked in `host` (position: relative). The ones not shown are hidden from screen readers too. */
export function change(host, { effect: kind = DISSOLVE, pictures = [...host.querySelectorAll('img')], values = {}, direction = [1, 0], spring = kind.spring || SPRINGS.smooth, onChange = null } = {}) {
  const lens = openLens(), first = pictures.map((x) => x.style.visibility);
  let index = 0, next = -1, p = 0, speed = 0, t = 0, from = 0, v0 = 0, goal = 1, held = false, wait = -1, settle = null, gone = false;
  const show = (i) => pictures.forEach((x, k) => { x.style.visibility = k === i ? 'inherit' : 'hidden'; });
  show(0);
  const v = lens && layer(lens, pictures[0], kind, { values: { ...kind.values, ...values }, dir: [...direction] });
  if (v) host.append(v.out);
  const close = (i) => {
    const moved = i !== index;
    index = i; next = -1; p = speed = 0; held = false;
    show(i);
    v?.show(false);
    if (moved) onChange?.(i);
    const then = settle, w = wait;
    settle = null; wait = -1;
    if (w >= 0 && w !== index) api.to(w).then(then); else then?.();
  };
  const run = (x, vel) => { from = p; v0 = vel; goal = x; t = 0; held = false; lens.wake(v); };
  if (v) {
    v.fail = () => { if (next >= 0) close(goal && !held ? next : index); };
    v.step = (dt) => {
      if (next < 0) return false;
      v.t += dt;
      if (!held) {
        t += dt;
        const s = springAt(t, { from, to: goal, velocity: v0, spring });
        p = s.value; speed = s.velocity;
        if (Math.abs(p - goal) < 0.0015 && Math.abs(speed) < 0.02) { v.p = goal; v.v = 0; queueMicrotask(() => { if (next >= 0 && !held) close(goal ? next : index); }); return false; }
      } else speed *= Math.exp(-dt * 14); // a still finger is not a moving one
      v.p = p; v.v = speed;
      return !held || Math.abs(speed) > 0.01;
    };
  }
  /** Sets up the pair. False when it has to be a plain cut or fade. */
  const begin = (i) => {
    if (!v || lens.lost || prefersReducedMotion() || !lens.usable(pictures[index]) || !lens.usable(pictures[i])) return false;
    v.a = pictures[index]; v.b = pictures[i]; next = i;
    v.dir = i < index ? direction.map((d) => -d) : [...direction];
    v.p = p = 0; v.v = speed = 0; v.t = 0;
    v.measure();
    if (!lens.draw(v)) { next = -1; return false; }
    v.show(true);
    return true;
  };
  const cut = (i) => {
    const old = pictures[index], calm = prefersReducedMotion();
    close(i);
    if (!calm && !lens && old !== pictures[i]) { old.style.visibility = 'inherit'; const f = pictures[i].animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: 'ease-out' }); f.onfinish = f.oncancel = () => { if (index === i) old.style.visibility = 'hidden'; }; }
  };
  const api = {
    get index() { return index; }, get progress() { return p; }, get velocity() { return speed; }, get moving() { return next >= 0; },
    /** Resolves when it has arrived. */
    to(i, { velocity } = {}) {
      if (gone || !pictures[i]) return Promise.resolve();
      if (next >= 0 && i !== next && i !== index) { wait = i; run(1, Math.max(speed, 3)); } // finish this one quickly, then go on
      else if (next >= 0) run(i === next ? 1 : 0, velocity ?? speed);
      else if (i === index) return Promise.resolve();
      else if (begin(i)) run(1, velocity ?? 0);
      else { cut(i); return Promise.resolve(); }
      return new Promise((r) => { const before = settle; settle = () => { before?.(); r(); }; });
    },
    /** Hold it at `progress` on the way to picture `i`. */
    scrub(progress, i = next >= 0 ? next : index + 1, velocity = null) {
      if (gone || !pictures[i] || i === index || (next < 0 && !begin(i)) || next !== i) return;
      held = true;
      const x = clamp(progress);
      speed = velocity ?? (speed * 0.6 + (x - p) * 60 * 0.4);
      p = x;
      lens.wake(v);
    },
    /** Let go: on to the end, or back, by where it would come to rest. */
    release(velocity = speed) { if (next >= 0 && held) run(p + velocity * 0.18 > 0.5 ? 1 : 0, velocity); },
    destroy() { if (gone) return; gone = true; if (next >= 0) close(goal ? next : index); v?.end(); pictures.forEach((x, i) => { x.style.visibility = first[i]; lens?.free(x); }); },
  };
  return api;
}

/** A glass on a picture: pointer, above a finger, or arrow keys, plus, minus and Escape. */
export function loupe(img, { radius = 90, zoom = 3, values = {} } = {}) {
  const fx = effect(img, LOUPE, { values: { ...values, zoom, radius: 0 } }), off = new AbortController(), o = { signal: off.signal, passive: true };
  const had = img.getAttribute('tabindex'), touch = img.style.touchAction;
  if (!fx.ok) return { ...fx, move() {}, hide() {} };
  img.tabIndex = 0; img.style.touchAction = 'none';
  let w = img.offsetWidth || 1, h = img.offsetHeight || 1, x = 0.5, y = 0.5, z = zoom;
  const sized = new ResizeObserver(() => { w = img.offsetWidth; h = img.offsetHeight; });
  sized.observe(img);
  const draw = () => fx.set({ at: [x * w, y * h], radius, zoom: z }), hide = () => fx.set({ radius: 0 });
  const follow = (e) => { x = clamp(e.offsetX / w); y = clamp((e.offsetY - (e.pointerType === 'touch' ? radius * 0.9 : 0)) / h); draw(); };
  for (const n of ['pointerdown', 'pointermove']) img.addEventListener(n, follow, o);
  for (const n of ['pointerleave', 'pointercancel', 'blur']) img.addEventListener(n, hide, o);
  img.addEventListener('focus', () => { if (img.matches(':focus-visible')) draw(); }, o);
  img.addEventListener('keydown', (e) => {
    const by = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], more = { '+': 1.2, '=': 1.2, '-': 1 / 1.2 }[e.key];
    if (by) { x = clamp(x + (by[0] * 24) / w); y = clamp(y + (by[1] * 24) / h); } else if (more) z = clamp(z * more, 1.5, 8); else { if (e.key === 'Escape') hide(); return; }
    e.preventDefault(); draw();
  }, { signal: off.signal });
  return { ...fx, move(a, b) { x = a; y = b; draw(); }, hide, destroy() { off.abort(); sized.disconnect(); fx.destroy(); img.style.touchAction = touch; if (had === null) img.removeAttribute('tabindex'); else img.setAttribute('tabindex', had); } };
}

/** For a picture that something else moves: call moved(x, y), in px, each frame. */
export function motionBlur(el, { angle = 180, fps = 24, most = 160 } = {}) {
  const fx = effect(el, SMEAR, { pad: Math.ceil(most / 2), values: { by: [0, 0] } }), calm = prefersReducedMotion();
  let px = null, py = 0, at = 0, id = 0;
  const rest = () => fx.set({ by: [0, 0] });
  return { ...fx, moved(x, y, time = performance.now()) {
    if (px !== null && time > at && !calm) { const k = smearLength(1000 / (time - at), { angle, fps }); let bx = (x - px) * k, by = (y - py) * k; const l = Math.hypot(bx, by) / most; if (l > 1) { bx /= l; by /= l; } fx.set({ by: [bx, by] }); clearTimeout(id); id = setTimeout(rest, 60); }
    px = x; py = y; at = time;
  }, destroy() { clearTimeout(id); fx.destroy(); } };
}
