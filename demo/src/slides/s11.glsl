#define SHSTEPS_ 230
#define PLOT(p) mix(.0,1.,smoothstep(-.10,.22,box(vec3(p.x,0,p.y),vec3(HX,1.,HZ))+.25*(vn(p*3.)-.5)))
#define HADD(p) (-.09*smoothstep(.15,-.2,box(vec3(p.x,0,p.y),vec3(HX,1.,HZ))))
#define CLOTH(p) vec3(.05)
#define SKIRT vec3(.05)
#define GRASSD 9.
const vec3 SUN=normalize(vec3(.20,.225,-.95));const float SUNR=.007;const vec3 SUNC=vec3(12.,9.0,5.6)*1.3;
const vec3 CRO=vec3(1.0,1.95,-7.9),CTA=vec3(-.45,.60,0.);const float CFL=1.30,CAPR=.005,CFD=9.,CROLL=-.02,CDIST=.02;
//INCLUDE site
vec2 map(vec3 p){
  vec2 r=land(p,0.,.17);r=U(r,vec2(p.y+3.4,11.));
  // the stones it stood on
  {vec3 q=p;float g=H(clamp(p.xz,vec2(-HX,-HZ),vec2(HX,HZ)));vec2 c=clamp(round(q.xz/vec2(1.55,2.45)),vec2(-2,-1),vec2(2,1));q.xz-=c*vec2(1.55,2.45);float s=h1(c.x*5.+c.y*17.);q.xz*=rot(s*6.);q.y-=g+.02;float d=rbox(q,vec3(.20+.06*s,.15,.17),.05)+.05*fbm3(p*5.,3)-.025;r=U(r,vec2(d*.8,17.));}
  // the step that leads nowhere, the chimney's footing, the fence and the gate
  r=U(r,vec2(rbox(p-vec3(0,.04,HZ+.55),vec3(.75,.12,.42),.02),17.5));
  {vec3 q=p-vec3(.9,-.0,0.);float d=box(q,vec3(.50,.11,.50));r=U(r,vec2(d,5.));}
  r=U(r,vec2(min(min(fence(p,vec2(-8.,7.2),vec2(-.62,7.2),0.),fence(p,vec2(.62,7.2),vec2(6.4,7.2),0.)),fence(p,vec2(6.4,7.2),vec2(6.4,-2.),0.)),23.));
  {vec3 q=p-vec3(-.60,0,7.2);q.xz*=rot(-.95);if(q.x>-.2&&q.x<1.3&&abs(q.z)<.3)r=U(r,vec2(fence(vec3(q.x,p.y,q.z),vec2(.03,0),vec2(1.12,0),0.),23.));else r=U(r,vec2(max(length(max(abs(q-vec3(.55,.5,0))-vec3(.6,.7,.1),0.)),.12),23.));}
  {vec3 q=p;q.x=abs(p.x)-.66;r=U(r,vec2(box(vec3(q.x,p.y-H(p.xz)*step(length(vec2(q.x,p.z-7.2)),1.)-.62,p.z-7.2),vec3(.06,.70,.06)),23.));}
  // what is left of the harbour
  for(int i=0;i<4;i++){vec3 c=i==0?vec3(-17.,0,17.):i==1?vec3(19.,0,20.):i==2?vec3(-30.,0,9.):vec3(37.,0,13.);vec3 q=p-c;q.y-=H(c.xz)+.3;if(length(q)>12.){r=U(r,vec2(length(q)-9.5,30.));continue;}q.xz*=rot(i==1?1.2:i==0?1.8:.7);bool st=i<2;vec2 h=hut(q,st?vec3(3.2,2.3,1.9):vec3(3.4,4.3,2.6),st?1.5:2.1,st?16.:i==2?22.:25.);if(fract(h.y)>.45&&st)h.x=1e3;r=U(r,h);}
  // her own shadow: she stands behind the lens, camera at her eye
  if(gSh>.5){vec3 m=p-vec3(CRO.x+.02,H(CRO.xz)-.02,CRO.z-.22);m.xz*=rot(.17);r=U(r,person(m,1.66,.04,vec3(.09,1.62,.20),vec3(-.09,1.62,.20),.06,1.));}
  return r;}
vec3 skyc(vec3 rd){float y=max(rd.y,0.);float mu=max(dot(rd,SUN),0.);vec3 c=mix(vec3(.80,.74,.72),vec3(.36,.50,.74),smoothstep(-.02,.30,y));c=mix(c,vec3(.12,.24,.50),smoothstep(.2,.9,y));c+=vec3(1.,.7,.4)*.8*pow(mu,10.);
  float cl=cloudL(rd,1.,1.3,.42,.74,vec2(9.4,2.2));return mix(c,vec3(1.15,.92,.78)*.9,cl*.75);}
vec3 sky(vec3 rd){vec3 c=skyc(rd);float a=atan(rd.x,rd.z);float h=.020+.050*fbm(vec2(a*6.+3.,2.),6)*smoothstep(.9,.1,abs(a+.15));if(rd.y<h&&rd.z>0.)c=mix(skyc(normalize(vec3(rd.x,.02,rd.z))),mix(vec3(.12,.13,.10),vec3(.36,.25,.15),fbm(vec2(a*60.,rd.y*160.),5)),.55);return c;}
void fog(vec3 ro,vec3 rd,float t,inout vec3 T,inout vec3 S){if(t>=TMAX)return;float k=exp(-max(t-25.,0.)*.0022);T=vec3(k);S=skyc(normalize(vec3(rd.x,.03,rd.z)))*(1.-k)*.8;}
float sunSeen(vec3 p){return 1.;}
Mat material(float id,vec3 p,vec3 n,vec3 rd){
  if(id>=16.&&id<16.9){Mat m=mat0(vec3(.20,.036,.022)*(.75+.5*fbm(p.xz*2.+p.y*3.,3)),.85);if(fract(id)>.35)m.col=vec3(.09,.075,.06);m.col*=.8+.25*step(.2,fract(p.y/.2));return m;}
  if(id>=17.&&id<17.9){Mat m=mat0(rockCol(p*3.)*1.25,.9);if(id>17.3)m.col=mix(vec3(.30,.29,.27),vec3(.42,.40,.36),fbm3(p*6.,4));return m;}
  if(id>=20.&&id<29.&&(id<22.9||id>24.)){vec3 q=p-(id<22.9?vec3(-30.,0,9.):vec3(37.,0,13.));q.y-=H(id<22.9?vec2(-30.,9.):vec2(37.,13.))+.3;q.xz*=rot(.7);vec3 nn=n;nn.xz*=rot(.7);return hutMat(id,q,nn,vec3(3.4,4.3,2.6),vec3(.5,.49,.45),vec3(.2,.05,.03));}
  return siteMat(id,p,n,rd);}
//INCLUDE trace
