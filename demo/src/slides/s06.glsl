#define PLOT(p) 1.
#define HADD(p) 0.
#define CLOTH(p) vec3(.25,.24,.30)
#define SKIRT vec3(.20,.10,.08)
#define GRASSD 9.
const vec3 SUN=normalize(vec3(.13,.225,.96));const float SUNR=.016;const vec3 SUNC=vec3(13.,10.6,7.2)*1.15;
const vec3 CRO=vec3(-.25,1.40,-4.1),CTA=vec3(-.12,1.27,0.);const float CFL=1.42,CAPR=.007,CFD=4.2,CROLL=.02,CDIST=.02;
//INCLUDE site
const float LZ=0.;
float sheet(vec3 p,float c,float w,float top,float bot,float s){vec3 q=p-vec3(c,0,LZ);float hang=top-q.y;float sag=.05*(1.-pow(abs(q.x)/w,2.));
  float wv=(.045*sin(q.x*6.3+s)+.020*sin(q.x*14.7+s*2.+q.y*2.)+.012*sin(q.x*29.+q.y*3.))*smoothstep(-.1,1.3,hang)+.05*sin(q.y*2.2+s)*smoothstep(0.,1.5,hang)+.10*hang*hang*.18;
  return max(max(abs(q.z-wv)-.0022,abs(q.x)-w-.012*sin(q.y*7.)),max(q.y-top+sag*.6,bot-q.y+.02*sin(q.x*4.+s)))*.55;}
vec2 map(vec3 p){
  vec2 r=land(p,0.,.17);r=U(r,vec2(p.y+3.4,11.));float g=H(vec2(0,LZ));
  float zz=abs(p.z-LZ);if(zz<.7){r=U(r,vec2(sheet(p,-.62,1.18,g+2.02,g+.42,.7),18.));r=U(r,vec2(sheet(p,1.52,.80,g+2.03,g+.55,2.9),18.5));r=U(r,vec2(sheet(p,-2.75,.78,g+2.03,g+.78,4.9),18.));
     r=U(r,vec2(rope(p,vec3(-5.,g+2.12,LZ),vec3(4.8,g+2.12,LZ),.10,.005),8.));
     vec3 q=p-vec3(0,g+2.02,LZ);float i=round(q.x/.39);q.x-=i*.39;r=U(r,vec2(box(q,vec3(.008,.055,.012)),9.));}
  else r=U(r,vec2(zz-.6,18.));
  vec3 m=p-vec3(-.42,H(vec2(-.42,LZ+.62)),LZ+.62);m.xz*=rot(-.6);r=U(r,person(m,1.62,.05,vec3(.24,1.78,.10),vec3(-.12,1.12,.20),0.12,1.));
  // peg basket in the grass
  {vec3 q=p-vec3(.55,H(vec2(.55,LZ-.45)),LZ-.45);float d=max(abs(length(q.xz)-.17-.06*q.y/.2)-.008+.004*sin(q.y*120.)*sin(atan(q.x,q.z)*22.),abs(q.y-.13)-.11);d=min(d,cylY(q-vec3(0,.05,0),.17,.02));r=U(r,vec2(d*.7,9.));}
  return r;}
vec3 skyc(vec3 rd){float y=max(rd.y,0.);float mu=max(dot(rd,SUN),0.);vec3 c=mix(vec3(1.05,.86,.62),vec3(.42,.58,.80),smoothstep(-.02,.34,y));c=mix(c,vec3(.16,.32,.60),smoothstep(.2,.9,y));c+=vec3(1.4,1.0,.55)*(.7*pow(mu,10.)+1.6*pow(mu,120.));
  float cl=cloudL(rd,1.,1.1,.46,.76,vec2(2.4,6.2));return mix(c,vec3(1.2,1.05,.88)*(.7+.6*mu),cl*.7);}
vec3 sky(vec3 rd){vec3 c=skyc(rd);float a=atan(rd.x,-rd.z);return c;}
void fog(vec3 ro,vec3 rd,float t,inout vec3 T,inout vec3 S){if(t>=TMAX)return;float k=exp(-max(t-8.,0.)*.0042);T=vec3(k);S=skyc(normalize(vec3(rd.x,.05,rd.z)))*(1.-k)*.8;}
float sunSeen(vec3 p){return 1.;}
Mat material(float id,vec3 p,vec3 n,vec3 rd){
  if(id>17.5&&id<19.){Mat m=mat0(vec3(.80,.79,.75),.95);m.thin=.52;float tq=smoothstep(.1,.0,abs(fract(p.y*1.45+.1)-.5)-.40);if(id>18.3){float s=smoothstep(.46,.44,abs(fract(p.x*3.4)-.5)*1.6);m.col=mix(vec3(.70,.66,.58),vec3(.45,.13,.10),s*.8);}
     float hem=step(p.y,H(vec2(p.x,LZ))+.47);m.col*=1.-.25*hem;m.bump=vec3(vn(p.xy*21.)-.5,0,0)*.12;return m;}
  return siteMat(id,p,n,rd);}
//INCLUDE trace
