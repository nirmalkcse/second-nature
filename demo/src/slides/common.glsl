#version 300 es
precision highp float; precision highp int;
uniform vec2 uRes; uniform float uSeed; 
out vec4 outC;
#define PI 3.14159265
// ---------- random ----------
uvec4 gS;
uvec4 pcg(uvec4 v){v=v*1664525u+1013904223u;v.x+=v.y*v.w;v.y+=v.z*v.x;v.z+=v.x*v.y;v.w+=v.y*v.z;v^=v>>16u;v.x+=v.y*v.w;v.y+=v.z*v.x;v.z+=v.x*v.y;v.w+=v.y*v.z;return v;}
vec4 rnd(){gS=pcg(gS);return vec4(gS)/4294967296.;}
uint ih(uint n){n=(n<<13u)^n;return n*(n*n*15731u+789221u)+1376312589u;}
float h1(float n){return float(ih(uint(int(n)+100000)))/4294967296.;}
float h2(vec2 p){ivec2 i=ivec2(floor(p));return float(ih(uint(i.x*7919+i.y*104729+50000000)))/4294967296.;}
float h3(vec3 p){ivec3 i=ivec3(floor(p));return float(ih(uint(i.x*7919+i.y*104729+i.z*1299709+50000000)))/4294967296.;}
float vn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float vn3(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
const mat2 RR=mat2(.8,.6,-.6,.8);
float fbm(vec2 p,int o){float a=.5,s=0.;for(int i=0;i<o;i++){s+=a*vn(p);p=RR*p*2.03;a*=.5;}return s;}
float fbm3(vec3 p,int o){float a=.5,s=0.;for(int i=0;i<o;i++){s+=a*vn3(p);p=p.yzx*2.02+1.7;a*=.5;}return s;}
float ridge(vec2 p,int o){float a=.5,s=0.;for(int i=0;i<o;i++){float n=1.-abs(2.*vn(p)-1.);s+=a*n*n;p=RR*p*2.07;a*=.48;}return s;}
// ---------- distance ----------
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float box(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
float rbox(vec3 p,vec3 b,float r){return box(p,b-r)-r;}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-r;}
float cap2(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-mix(r1,r2,h);}
float cylY(vec3 p,float r,float h){vec2 d=vec2(length(p.xz)-r,abs(p.y)-h);return min(max(d.x,d.y),0.)+length(max(d,0.));}
float cylX(vec3 p,float r,float h){return cylY(p.yxz,r,h);}
float cylZ(vec3 p,float r,float h){return cylY(p.xzy,r,h);}
float torus(vec3 p,float R,float r){return length(vec2(length(p.xz)-R,p.y))-r;}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
struct Mat{vec3 col;float rough;float metal;float f0;vec3 emit;float thin;float water;vec3 bump;float glass;};
Mat mat0(vec3 c,float r){return Mat(c,r,0.,.04,vec3(0),0.,0.,vec3(0),0.);}
float gSh=0.; // 1 while a shadow ray runs
