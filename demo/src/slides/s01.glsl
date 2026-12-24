#define STEPS 200
#define SHSTEPS 60
#define SHDIST 12.
#define STEP .9
#define TMAX 500.
#define BOUNCES 4
#define SKYCLAMP 4.
#define EMITB 1.
#define GLASSW .02
#define FIRE 14.
#define GRASSD 0.
const vec3 SUN=normalize(vec3(-.38,.30,-.88));const float SUNR=.09;const vec3 SUNC=vec3(5.2,4.6,3.6)*.8;
const vec3 CRO=vec3(.25,7.62,2.55),CTA=vec3(-.12,7.02,-1.1);const float CFL=1.38,CAPR=.006,CFD=3.7,CROLL=.030,CDIST=.02;
#define WAVE .30
#define WFREQ .34
#define WBUMP .9
//INCLUDE objects sea
vec2 map(vec3 p){
  vec2 r=vec2(p.y-(p.y<1.2?wh(p.xz,6):.5),11.);
  if(p.y>4.){
    r=U(r,vec2(box(p-vec3(0,5.9,3.),vec3(9.,.1,4.12)),50.));r=U(r,vec2(box(p-vec3(0,5.98,-1.08),vec3(9.,.14,.05)),51.));
    vec3 q=p-vec3(0,6.,-1.06);float x=q.x-round((q.x+.35)/1.5)*1.5+.35;
    float d=cylY(vec3(x,q.y-.5,q.z),.028,.52);d=min(d,cylY(vec3(x,q.y-.09,q.z),.055,.012));d=min(d,length(vec3(x,q.y-.36,q.z))-.040);d=min(d,length(vec3(x,q.y-.69,q.z))-.040);
    d=min(d,cylX(q-vec3(0,.36,0),.017,9.));d=min(d,cylX(q-vec3(0,.69,0),.017,9.));r=U(r,vec2(d,51.));
    r=U(r,vec2(rbox(q-vec3(0,1.055,0),vec3(9.,.026,.062),.02),52.));
    // the lifebuoy on its hooks
    vec3 b=q-vec3(.72,.52,.13);b.yz*=rot(.06);vec3 t=b.xzy;float a=atan(b.y,b.x);float lb=length(vec2(length(b.xy)-.285,b.z*1.05))-.075;r=U(r,vec2(lb,53.));
    float gr=length(vec2(length(b.xy)-.375-.028*abs(sin(a*2.)),b.z))-.008;r=U(r,vec2(gr*.7,8.));
    // a coil of rope on the deck
    vec3 c=p-vec3(-1.62,6.02,-.35);float cr=length(c.xz);float k=clamp(round((cr-.12)/.052),0.,4.);float cl=length(vec2(cr-.12-k*.052,c.y-.03-.042*step(k,2.)))-.027;r=U(r,vec2(cl,8.));
    // a passenger, looking for land
    vec3 m=p-vec3(-.72,6.0,-.66);m.xz*=rot(2.95);r=U(r,person(m,1.74,.62,vec3(.17,1.10,.44),vec3(-.20,1.10,.42),.05,0.));
  }else r=U(r,vec2(max(5.7-p.y,.5),50.));
  return r;}
vec3 skyc(vec3 rd){float mu=max(dot(rd,SUN),0.);float y=max(rd.y,0.);vec3 c=mix(vec3(.70,.72,.72),vec3(.80,.84,.90),smoothstep(0.,.5,y));return c*.72+vec3(1.,.86,.62)*(.45*pow(mu,5.)+.9*pow(mu,40.));}
vec3 sky(vec3 rd){vec3 c=skyc(rd);float a=atan(rd.x,-rd.z);float h=.030+.075*fbm(vec2(a*3.2+2.,2.),6)*smoothstep(.02,.32,a);if(rd.y<h&&a>.0)c=mix(c,vec3(.30,.36,.40),.13*smoothstep(-.01,.03,rd.y)*smoothstep(.0,.15,a));return c;}
void fog(vec3 ro,vec3 rd,float t,inout vec3 T,inout vec3 S){float k=exp(-max(min(t,400.)-3.,0.)*.0125);T=vec3(k);S=t>=TMAX?vec3(0):skyc(normalize(vec3(rd.x,max(rd.y,.0)+.01,rd.z)))*(1.-k);if(t>=TMAX)T=vec3(1);}
float sunSeen(vec3 p){return 1.;}
Mat material(float id,vec3 p,vec3 n,vec3 rd){
  if(abs(id-11.)<.05)return sea(p,n,rd,vec3(.012,.030,.030));
  Mat m=mat0(vec3(.5),.5);
  if(id<8.9){m.col=vec3(.40,.34,.24)*(.7+.5*sin(p.x*160.+p.y*160.)*.3);m.rough=.9;}
  else if(id>=50.&&id<50.5){float b=fract(p.x/.115);float ga=smoothstep(.0,.05,min(b,1.-b));m.col=mix(vec3(.03),mix(vec3(.22,.17,.12),vec3(.33,.27,.20),fbm(vec2(p.x*18.+floor(p.x/.115)*7.,p.z*2.),4)),ga);float w=smoothstep(.42,.6,fbm(p.xz*1.3+2.,4));m.col*=mix(1.,.5,w);m.rough=mix(.6,.09,w);}
  else if(id<51.5){float ru=smoothstep(.60,.72,fbm3(p*vec3(9.,5.,9.),5)+.10*step(p.y,6.2));m.col=mix(vec3(.72,.72,.68),vec3(.21,.075,.03),ru);m.rough=mix(.28,.9,ru);}
  else if(id<52.5){m.col=mix(vec3(.23,.10,.04),vec3(.13,.055,.025),fbm(vec2(p.x*3.,p.z*60.),4));m.rough=.22;}
  else if(id<53.5){vec3 b=p-vec3(.72,6.52,-.93);float a=atan(b.y,b.x)+.785;float s=smoothstep(.30,.34,abs(fract(a/1.5708)-.5));m.col=mix(vec3(.72,.70,.64),vec3(.56,.10,.025),1.-s);m.col*=.8+.35*fbm3(p*9.,4);m.rough=.45;}
  else m.col=vec3(.1);
  if(id>=12.&&id<14.){m.rough=.95;m.col=id<12.2?vec3(.050,.055,.075)*(.8+.5*fbm3(p*20.,3)):id<12.5?vec3(.05,.045,.04):id<12.7?vec3(.02):id<12.95?vec3(.09,.075,.06)*(.7+.6*step(.5,fract(p.x*30.))):vec3(.42,.22,.15);}
  return m;}
//INCLUDE trace
