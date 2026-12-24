#define STEPS 240
#define SHSTEPS 80
#define SHDIST 30.
#define STEP .9
#define TMAX 600.
#define BOUNCES 5
#define SKYCLAMP 5.
#define EMITB 1.
#define GLASSW .02
#define FIRE 18.
#define GRASSD 0.
const vec3 SUN=normalize(vec3(-.55,.42,.66));const float SUNR=.007;const vec3 SUNC=vec3(13.,10.4,7.2)*1.15;
const vec3 CRO=vec3(-5.0,1.62,12.6),CTA=vec3(.15,2.15,0.);const float CFL=1.42,CAPR=.006,CFD=11.,CROLL=-.014,CDIST=.02;
#define WAVE .035
#define WFREQ 1.0
#define WBUMP .8
//INCLUDE objects sea
float turf(vec2 p){return smoothstep(.36,.52,fbm(p*.3+3.,4)+.05);}
float H(vec2 p){float d=-p.y-3.5+2.*sin(p.x*.3)+.35*p.x;float h=-2.2+2.9*smoothstep(-4.,3.,d)+smoothstep(0.,60.,d)*15.;h+=(ridge(p*.16+3.,5)-.35)*2.6*smoothstep(-4.,3.,d);h+=(fbm(p*.9,4)-.5)*.5*smoothstep(-4.,0.,d);return h;}
//INCLUDE land
vec2 map(vec3 p){
  vec2 r=land(p,0.,0.);r=U(r,vec2(p.y-(p.y<.3?wh(p.xz,5):.08),11.));
  float bb=box(p-vec3(.6,2.4,-.3),vec3(6.6,3.4,3.6));if(bb>1.5)r=U(r,vec2(bb-.4,16.));else{
  vec3 q=p-vec3(1.4,1.55,-.6);
  // the shed: upright boards, a door on the wharf side
  {vec3 b=vec3(3.3,2.35,2.1);vec3 s=vec3(abs(q.x),q.y,abs(q.z));float ri=1.75,L=length(vec2(b.z,ri));float rd=(q.y-(b.y+ri-ri/b.z*s.z))*b.z/L;float bd=.012*step(.10,fract((q.x+q.z)/.19))+.01*h1(floor((q.x+q.z)/.19));
   float w=max(max(s.x-b.x,s.z-b.z)-bd,max(rd+.05,-q.y));vec3 dr=q-vec3(-3.3,1.02,.35);float hole=box(dr,vec3(.35,.98,.52));vec3 wn=q-vec3(.9,1.35,2.1);float hw=box(wn,vec3(.42,.34,.3));
   w=max(w,-min(hole,hw));float inn=max(max(s.x-b.x+.1,s.z-b.z+.1),max(rd+.15,-q.y-.02));w=max(w,-inn);r=U(r,vec2(w*.9,16.));
   r=U(r,vec2(max(max(abs(rd)-.05-.008*fract(s.z/.2),s.x-b.x-.22),s.z-b.z-.24),16.4));
   float tr=max(max(max(abs(dr.y)-1.08,abs(dr.z)-.62),-max(abs(dr.y)-.98,abs(dr.z)-.52)),abs(q.x+3.32)-.035);tr=min(tr,max(max(max(abs(wn.x)-.51,abs(wn.y)-.43),-max(abs(wn.x)-.42,abs(wn.y)-.34)),abs(q.z-2.13)-.035));tr=min(tr,max(min(abs(wn.x),abs(wn.y))-.018,max(hw,abs(wn.z)-.02)));
   vec3 le=dr-vec3(-.02,0,-.52);le.xz*=rot(-1.9);tr=min(tr,1e3);r=U(r,vec2(tr,31.));r=U(r,vec2(box(le-vec3(0,0,.5),vec3(.02,.96,.5)),16.));}
  // the wharf, on longers and posts
  {float dz=q.x-round(q.x/.21)*.21;float dk=max(box(vec3(dz,q.y+.06,q.z-.35),vec3(.09,.05,3.0+.15*h1(round(q.x/.21)))),abs(q.x+.9)-4.7);r=U(r,vec2(dk*.8,9.));
   vec3 l=q;float i=clamp(round((l.x+.9)/1.5),-3.,3.);l.x-=i*1.5-.9;float k=clamp(round((l.z-.3)/1.45),-2.,2.);l.z-=k*1.45+.3;l.x+=.05*h1(i*3.+k);l.xy*=rot(.05*(h1(i+k*5.)-.5));r=U(r,vec2(cylY(l-vec3(0,-1.9,0),.075+.03*h1(i*9.+k),1.85),9.));
   r=U(r,vec2(min(cylX(q-vec3(-.9,-.17,3.15),.08,4.7),cylX(q-vec3(-.9,-.17,-2.4),.08,4.7)),9.));
   vec3 b=q-vec3(-3.0,-1.0,3.2);float s=dot(b,normalize(vec3(1,1.6,0)));b.xy=vec2(b.x,b.y);float br=cap(b,vec3(0,-1.2,0),vec3(3.0,.75,0),.05);r=U(r,vec2(br,9.));}
  // a ladder to the water, buoys on the wall, pots, a barrel
  {vec3 l=q-vec3(-5.0,-.7,3.3);l.x=abs(l.x)-.2;float d=cylY(l,.03,1.35);l.x+=.2;l.y-=clamp(round(l.y/.3),-4.,4.)*.3;d=min(d,cylX(vec3(l.x,l.y,l.z),.02,.2));r=U(r,vec2(d,9.));}
  {for(int i=0;i<6;i++){float a=float(i);vec3 b=q-vec3(-2.5+.33*a+.1*h1(a)+step(2.5,a)*1.9,1.95-.28*h1(a+3.)-.1*a*step(2.5,a)*.3,2.22);float d=max(length(b*vec3(1.,.62,1.))-.105,-(b.y+.13));d=min(d,cylY(b-vec3(0,.22,-.05),.006,.16));r=U(r,vec2(d*.8,54.+a*.1));}}
  {vec3 b=q-vec3(-4.3,.33,2.3);r=U(r,vec2(cylY(b,.26+.035*(1.-pow(b.y/.33,2.)),.33),55.));
   for(int i=0;i<3;i++){vec3 t=q-vec3(-1.7+.02*float(i)+(i==1?.95:0.),.02+(i==2?.42:0.),2.66);if(i==2)t.x-=.45;t.xz*=rot(.1*float(i)-.06);float ar=length(vec2(t.z,max(t.y,0.)));float lat=abs(fract(atan(t.y,t.z)*3.4)-.5)-.22;float d=max(abs(ar-.25)-.010,max(lat*.05,-t.y));d=min(d,max(abs(abs(abs(t.x)-.20)-.2)-.014,max(abs(ar-.245)-.022,-t.y)));d=max(d,abs(t.x)-.42);d=min(d,box(t-vec3(0,.01,0),vec3(.42,.012,.26)));r=U(r,vec2(d*.7,9.));}}
  // father
  {vec3 m=q-vec3(-3.75,.0,2.75);m.xz*=rot(.85);r=U(r,person(m,1.75,.10,vec3(.19,1.0,.24),vec3(-.14,.94,.24),.04,0.));}
  }
  // his boat, tied under the ladder
  {vec3 b=p-vec3(-5.4,.03,5.0);b.xz*=rot(-1.18);b.xy*=rot(.03);r=U(r,boat(b,2.9,.92));r=U(r,vec2(rope(p,vec3(-2.7,.78,3.9),vec3(-2.9,1.5,2.6),.12,.014),8.));}
  return r;}
vec3 skyc(vec3 rd){float y=max(rd.y,0.);float mu=max(dot(rd,SUN),0.);vec3 c=mix(vec3(.60,.72,.88),vec3(.20,.38,.74),smoothstep(-.02,.30,y));c=mix(c,vec3(.08,.19,.50),smoothstep(.18,.9,y));c+=vec3(1.,.9,.7)*.3*pow(mu,14.);
  float cl=cloudL(rd,1.,1.0,.44,.72,vec2(1.4,7.2));return mix(c,vec3(1.35,1.28,1.2)*(.72+.4*mu),cl*.85);}
vec3 sky(vec3 rd){return skyc(rd);}
void fog(vec3 ro,vec3 rd,float t,inout vec3 T,inout vec3 S){if(t>=TMAX)return;float k=exp(-max(t-20.,0.)*.0022);T=vec3(k);S=vec3(.56,.66,.82)*(1.-k);}
float sunSeen(vec3 p){return 1.;}
Mat material(float id,vec3 p,vec3 n,vec3 rd){
  if(abs(id-11.)<.05){float dp=max(-H(p.xz),0.);return sea(p,n,rd,mix(vec3(.040,.060,.035),vec3(.010,.034,.032),smoothstep(0.,2.,dp)));}
  if(id<9.){return mat0(vec3(.42,.35,.24),.9);}
  if(id<9.9){Mat m=mat0(mix(vec3(.30,.27,.235),vec3(.17,.145,.12),fbm(vec2(p.x*24.+p.y*3.,p.z*2.+p.y*24.),4)),.85);float w=smoothstep(.75,.35,p.y);m.col=mix(m.col,mix(vec3(.05,.045,.02),vec3(.10,.12,.03),vn(p.xy*9.)),w);if(w>.5)m.rough=.35;return m;}
  if(id<10.9){Mat m=landMat(id,p,n,rd);m.col=mix(m.col,mix(rockCol(p)*.5,vec3(.07,.055,.018),smoothstep(.45,.1,p.y)),smoothstep(1.0,.4,p.y));if(p.y<.4)m.rough=.35;return m;}
  if(id<14.){Mat m=mat0(vec3(.05),.95);m.col=id<12.2?mix(vec3(.24,.23,.20),vec3(.12,.13,.16),step(.5,fract((p.x+p.z)*9.))):id<12.5?vec3(.04,.045,.06):id<12.7?vec3(.05,.045,.02):id<12.95?vec3(.05):vec3(.42,.22,.14);return m;}
  if(id<16.){Mat m=mat0(vec3(.62,.61,.56),.45);if(id>14.2)m.col=vec3(.05,.15,.11);if(id>=15.)m.col=vec3(.30,.235,.15)*(.7+.5*fbm3(p*9.,3));if(id>=15.4)m.col=vec3(.12,.05,.03);return m;}
  if(id<17.){Mat m=mat0(vec3(.235,.038,.022),.8);vec3 q=p;float b=floor((q.x-1.4+q.z+.6)/.19);float g=fbm(vec2((q.x+q.z)*30.,q.y*1.4+b),4);m.col*=.62+.55*h1(b)+.5*(g-.5);m.col=mix(m.col,vec3(.26,.22,.185),smoothstep(.56,.74,g+.10*h1(b+3.)-.1*smoothstep(1.5,3.,p.y))*.75);if(id>16.2){m.col=mix(vec3(.10,.085,.07),vec3(.19,.165,.14),fbm(p.xz*vec2(3.,9.),4));}return m;}
  if(id<32.)return mat0(vec3(.60,.59,.54)*(.8+.3*fbm(p.xy*7.,3)),.6);
  if(id<55.){float i=floor((id-54.)*10.+.5);vec3 c=mod(i,3.)<.5?vec3(.55,.13,.02):mod(i,3.)<1.5?vec3(.60,.58,.52):vec3(.05,.12,.30);float y=fract(p.y*3.1+i*.3);c=mix(c,vec3(.6,.58,.5),step(.68,y)*step(.5,mod(i,2.)));return mat0(c*(.8+.4*vn3(p*20.)),.6);}
  Mat m=mat0(mix(vec3(.13,.17,.13),vec3(.22,.17,.11),fbm(p.xy*5.,3)),.7);if(abs(abs(p.y-1.88)-.2)<.02)m.col=vec3(.09,.05,.03);return m;}
//INCLUDE trace
