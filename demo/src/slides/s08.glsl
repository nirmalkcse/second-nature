#define STEPS 220
#define SHSTEPS 40
#define SHDIST 20.
#define STEP .9
#define TMAX 900.
#define BOUNCES 4
#define SKYCLAMP 4.
#define EMITB 1.
#define GLASSW .02
#define FIRE 14.
#define GRASSD 0.
const vec3 SUN=normalize(vec3(.42,-.015,.9));const float SUNR=.02;const vec3 SUNC=vec3(0.);
const vec3 CRO=vec3(.4,1.52,-9.5),CTA=vec3(-.55,2.35,8.);const float CFL=1.42,CAPR=.006,CFD=17.,CROLL=-.012,CDIST=.02;
#define WAVE .05
#define WFREQ .8
#define WBUMP .9
//INCLUDE objects sea
float turf(vec2 p){return 0.;}
float H(vec2 p){return .42-(p.y+4.)*.036+(fbm(p*.7,4)-.5)*.16+.05*vn(p*7.)*smoothstep(12.,6.,p.y);}
//INCLUDE land
vec3 HP(vec3 p){p-=vec3(-6.2,.35,11.5);p.xy*=rot(-.012);p.xz*=rot(.52);return p;}
vec2 map(vec3 p){gChim=0.;
  vec2 r=vec2((p.y-H(p.xz))*.8,10.);r=U(r,vec2(p.y-(p.y<.3?wh(p.xz,4):.08),11.));
  // stones on the beach
  {vec2 c=floor(p.xz/.8);vec2 f=(fract(p.xz/.8)-.5)*.8;float h=h2(c);float s=.05+.13*h*h;vec3 q=vec3(f.x,p.y-H(p.xz)-.02,f.y);r=U(r,vec2((length(q*vec3(1.,1.5,.8))-s)*.6,17.));}
  vec3 q=HP(p);r=U(r,house(q));r=U(r,vec2(logs(q),9.));r=U(r,vec2(drums(q-vec3(0,.12,0)),7.));
  float ry=1.12;r=U(r,vec2(rope(p,vec3(-3.4,1.0,9.3),vec3(9.8,1.02,4.8),.10,.026),8.));
  // everyone on the one rope
  float bb=box(p-vec3(4.2,1.,6.7),vec3(6.,1.3,2.6));
  if(bb<.8){for(int i=0;i<7;i++){float t=.18+float(i)*.122+.02*h1(float(i));vec3 a=mix(vec3(-3.4,1.0,9.3),vec3(9.8,1.02,4.8),t);float s=mod(float(i),2.)*2.-1.;vec3 m=p-vec3(a.x+.12,0.,a.z);m.z+=s*.20+.05;m.y-=H(a.xz)-.02;if(dot(m.xz,m.xz)>2.2){r=U(r,vec2(length(m.xz)-1.1,12.));continue;}
      m.xz*=rot(1.90-.1*h1(float(i)+4.));float hh=1.64+.18*h1(float(i)*3.+1.);float ln=.85+.35*h1(float(i)*7.+2.);m.yz*=rot(.24+.10*h1(float(i)+7.));r=U(r,person(m,hh,ln,vec3(.10,1.02,-.16),vec3(-.12,1.0,.30),.9+.5*h1(float(i)),i==4?1.:0.));}}
  else r=U(r,vec2(bb,12.));
  // one stands apart and watches
  {vec3 m=p-vec3(-2.9,H(vec2(-2.9,1.6)),1.6);m.xz*=rot(.45);r=U(r,person(m,1.55,.0,vec3(.10,1.05,.16),vec3(-.10,1.02,.17),0.,1.));}
  // the boat that waits
  {vec3 b=p-vec3(13.,.04,24.);b.xz*=rot(1.2);r=U(r,boat(b,3.6,1.05));}
  return r;}
vec3 skyc(vec3 rd){float y=max(rd.y,0.);float a=max(dot(normalize(rd.xz),normalize(SUN.xz)),0.);float mu=max(dot(rd,SUN),0.);
  vec3 c=mix(vec3(1.25,.62,.30)*(.35+.65*pow(a,2.)),vec3(.60,.52,.50),smoothstep(0.,.14,y));c=mix(c,vec3(.20,.29,.48),smoothstep(.08,.40,y));c=mix(c,vec3(.05,.10,.20),smoothstep(.3,1.,y));c+=vec3(1.8,.8,.25)*pow(mu,26.);
  float cl=cloudL(rd,1.,1.0,.44,.70,vec2(6.4,1.2));c=mix(c,mix(vec3(.16,.15,.22),vec3(1.1,.45,.26),pow(a,3.)*smoothstep(.35,.05,y)),cl*.75);return c*.8;}
vec3 sky(vec3 rd){vec3 c=skyc(rd);float a=atan(rd.x,rd.z);float h=.018+.05*fbm(vec2(a*5.+8.,2.),6)*smoothstep(-.1,-.5,a);h=max(h,.012*fbm(vec2(a*9.,4.),5));if(rd.y<h&&rd.z>0.)c=mix(c,vec3(.05,.05,.075),.80);return c;}
void fog(vec3 ro,vec3 rd,float t,inout vec3 T,inout vec3 S){if(t>=TMAX)return;float k=exp(-t*.0035);T=vec3(k);S=skyc(normalize(vec3(rd.x,.04,rd.z)))*(1.-k);}
float sunSeen(vec3 p){return 1.;}
Mat material(float id,vec3 p,vec3 n,vec3 rd){
  if(abs(id-11.)<.05)return sea(p,n,rd,vec3(.008,.02,.026));
  if(id<9.9)return houseMat(id,HP(p),n,rd);
  if(id<10.9){Mat m=mat0(mix(vec3(.10,.085,.07),vec3(.17,.15,.13),fbm(p.xz*5.,4)),.8);float wet=smoothstep(.30,.02,p.y+.1*(vn(p.xz*2.)-.5));m.col*=mix(1.,.45,wet);m.rough=mix(.85,.16,wet);m.f0=.04;float f=fbm(p.xz*14.,3);m.bump=vec3(f-fbm((p.xz+vec2(.03,0))*14.,3),0,f-fbm((p.xz+vec2(0,.03))*14.,3))*mix(1.,.3,wet);return m;}
  if(id>16.9&&id<17.5){Mat m=mat0(vec3(.09,.08,.075)*(.6+.8*vn(p.xz*2.)),.35);return m;}
  Mat m=mat0(vec3(.045,.045,.055),.9);if(id>=14.&&id<14.2)m.col=vec3(.6);else if(id>12.95&&id<14.)m.col=vec3(.4,.22,.15);return m;}
//INCLUDE trace
