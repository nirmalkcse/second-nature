#define STEPS 220
#define SHSTEPS 40
#define SHDIST 20.
#define STEP .9
#define TMAX 700.
#define BOUNCES 5
#define SKYCLAMP 4.
#define EMITB 1.
#define GLASSW .02
#define FIRE 6.
#define GRASSD 9.
const vec3 SUN=normalize(vec3(-.55,-.05,-.8));const float SUNR=.02;const vec3 SUNC=vec3(0.);
const vec3 CRO=vec3(8.2,1.55,15.4),CTA=vec3(-.7,3.35,0.);const float CFL=1.22,CAPR=.008,CFD=15.,CROLL=.01,CDIST=.02;
#define WAVE .05
#define WFREQ .8
#define WBUMP .9
//INCLUDE objects sea
float road(vec2 p){return abs(p.y-10.2+.8*sin(p.x*.08))-2.5;}
float turf(vec2 p){float t=smoothstep(.25,.5,fbm(p*.5+3.,4));t*=smoothstep(-.1,.5,road(p)+.6*(vn(p*1.7)-.5));t*=smoothstep(-.02,.5,box(vec3(p.x,0,p.y),vec3(HX+.3,1.,HZ+.4))+.4*(vn(p*2.)-.5));t*=smoothstep(.5,.9,abs(p.x)+.3*vn(p*2.)+2.*step(7.,p.y)+2.*step(p.y,2.));return t;}
float H(vec2 p){float h=(fbm(p*.5,4)-.5)*.13;float r=road(p);h=mix(h,-.10+.05*fbm(p*2.5,3)-.05*exp(-pow((abs(p.y-10.2+.8*sin(p.x*.08))-.8)*3.,2.)),smoothstep(.4,-.3,r));h+=smoothstep(-14.,-120.,p.y)*17.*(.4+.9*fbm(p*.02+5.,4));return h;}
//INCLUDE land
float pole(vec3 p){float d=cap2(p,vec3(0,-1.,0),vec3(.06,8.4,0),.14,.10);d=min(d,box(p-vec3(.05,7.7,0),vec3(.05,.06,1.05)));vec3 q=p-vec3(.05,7.86,0);q.z=abs(q.z)-.5;q.z=abs(q.z)-.42;return min(d,cylY(q,.035,.09));}
vec2 map(vec3 p){gChim=1.;gLit=1.;
  vec2 r=land(p,0.,.12);
  r=U(r,house(p-vec3(0,.34,0)));{vec3 s=vec3(p.x,p.y-.15,p.z);r=U(r,vec2(box(s,vec3(HX-.05,.2,HZ-.05)),33.));}
  // new neighbours, all in one line
  for(int i=0;i<4;i++){vec3 c=i==0?vec3(-15.5,.2,-1.5):i==1?vec3(-30.,.2,-2.5):i==2?vec3(15.,.2,-3.):vec3(-46.,.3,-3.);vec3 q=p-c;if(length(q)>11.){r=U(r,vec2(length(q)-9.,30.));continue;}bool bg=i==1;r=U(r,hut(q,bg?vec3(4.6,2.6,3.2):vec3(3.4,4.3,2.6),bg?1.3:2.0,20.+float(i)));}
  // the electric
  {vec3 q=p-vec3(-5.4,0,5.6);float i=clamp(round(q.x/26.),-2.,1.);q.x-=i*26.;r=U(r,vec2(pole(q),9.));
   if(p.y>5.){for(int k=0;k<2;k++){float z=5.6+(k==0?-.92:.92);for(int j=0;j<2;j++){float x0=j==0?-31.4:-5.4;r=U(r,vec2(rope(p,vec3(x0,7.95,z),vec3(x0+26.,7.95,z),.55,.014),19.));}}r=U(r,vec2(rope(p,vec3(-5.4,7.9,4.7),vec3(-2.9,5.0,2.75),.12,.012),19.));}else r=U(r,vec2(max(5.6-p.y,.4),19.));}
  // he is on the step
  {vec3 m=p-vec3(-.95,H(vec2(-.95,4.0))-.0,4.0);m.xz*=rot(-.5);r=U(r,person(m,1.74,.0,vec3(.13,.94,.10),vec3(-.13,.92,.08),0.,0.));}
  return r;}
vec3 skyc(vec3 rd){float y=max(rd.y,0.);float a=max(dot(normalize(rd.xz),normalize(SUN.xz)),0.);
  vec3 c=mix(vec3(.85,.50,.28)*(.2+.8*a*a),vec3(.26,.34,.48),smoothstep(0.,.16,y));c=mix(c,vec3(.095,.17,.38),smoothstep(.08,.42,y));c=mix(c,vec3(.03,.06,.19),smoothstep(.3,1.,y));
  float cl=cloudL(rd,1.,1.2,.50,.74,vec2(3.4,9.2));c=mix(c,mix(vec3(.07,.10,.17),vec3(.55,.30,.24),a*smoothstep(.4,.05,y)),cl*.7);return c*.40;}
vec3 sky(vec3 rd){return skyc(rd);}
void fog(vec3 ro,vec3 rd,float t,inout vec3 T,inout vec3 S){if(t>=TMAX)return;float k=exp(-t*.0018);T=vec3(k);S=skyc(normalize(vec3(rd.x,.06,rd.z)))*(1.-k);}
float sunSeen(vec3 p){return 1.;}
Mat material(float id,vec3 p,vec3 n,vec3 rd){
  if(abs(id-11.)<.05){Mat m=mat0(vec3(.02,.018,.014),.03);return m;}
  if(id<9.9){Mat m=houseMat(id,p-vec3(0,.34,0),n,rd);if(id>2.5&&id<3.5){bool k=p.y<3.&&(n.x>.5||p.x>.9);bool u=p.y>3.&&p.x<-1.&&n.z>.5;m.emit*=k?1.35:u?.45:.012;}return m;}
  if(id<10.9){Mat m=landMat(id,p,n,rd);float ro=smoothstep(.3,-.2,road(p.xz));m.col=mix(m.col,mix(vec3(.24,.21,.18),vec3(.38,.35,.31),fbm(p.xz*7.,4)),ro*step(id,10.2));m.f0=0.;m.rough=1.3;m.bump*=1.5;return m;}
  if(id>=20.&&id<30.){int i=int(id)-20;vec3 c=i==0?vec3(-15.5,.2,-1.5):i==1?vec3(-30.,.2,-2.5):i==2?vec3(15.,.2,-3.):vec3(-46.,.3,-3.);vec3 q=p-c;Mat m=hutMat(id,q,n,i==1?vec3(4.6,2.6,3.2):vec3(3.4,4.3,2.6),i==0?vec3(.42,.28,.07):i==1?vec3(.5,.5,.48):i==2?vec3(.10,.19,.16):vec3(.5,.48,.44),i==0?vec3(.55):vec3(.05,.1,.2));if(m.rough<.1&&q.x<0.&&q.y<2.4&&i<2&&n.z>.5)m.emit=vec3(1.,.62,.26)*.55;return m;}
  if(id>=33.)return mat0(vec3(.22,.21,.2)*(.7+.5*fbm(p.xy*4.,4)),.9);
  Mat m=mat0(vec3(.045,.05,.065),.9);if(id>12.95)m.col=vec3(.4,.22,.14);return m;}
//INCLUDE trace
