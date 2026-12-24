#define STEPS 260
#define SHSTEPS 80
#define SHDIST 60.
#define STEP .9
#define TMAX 1200.
#define BOUNCES 4
#define SKYCLAMP 5.
#define EMITB 1.
#define GLASSW .02
#define FIRE 25.
#define GRASSD 0.
const vec3 SUN=normalize(vec3(-.83,.36,.30));const float SUNR=.008;const vec3 SUNC=vec3(12.,9.6,6.6)*1.2;
const vec3 CRO=vec3(8.,3.0,118.),CTA=vec3(-1.,11.5,0.);const float CFL=1.95,CAPR=.0,CFD=70.,CROLL=-.015,CDIST=.015;
#define WAVE .055
#define WFREQ .7
#define WBUMP .8
//INCLUDE objects sea
float turf(vec2 p){return smoothstep(.36,.52,fbm(p*.16+3.,4)+.05);}
float H(vec2 p){
  float shore=22.+9.*sin(p.x*.055+.6)-6.*smoothstep(20.,60.,abs(p.x-4.))*-2.2+7.*(fbm(p*.06,3)-.5);
  float d=shore-p.y; // inland, metres
  float h=-3.+3.9*smoothstep(-6.,3.,d)+smoothstep(0.,70.,d)*10.+smoothstep(35.,190.,d)*44.*(.45+.9*fbm(p*.012+2.,4));
  float r=ridge(p*.085+1.,5);h+=(r-.38)*2.4*smoothstep(-4.,8.,d)*(.35+.9*smoothstep(30.,90.,d));
  h+=(fbm(p*.5,4)-.5)*.6*smoothstep(-3.,4.,d);float r2=ridge(p*.30+5.,4);h+=max(r2-.50,0.)*3.2*smoothstep(-5.,2.,d)*(.35+.65*smoothstep(.40,.62,fbm(p*.05+7.,3)));
  // level places for the houses
  return h;}
//INCLUDE land
const int NH=11;
vec4 HS(int i){ // x z size turn
  if(i==0)return vec4(-27.,6.,1.,.35);if(i==1)return vec4(-15.,-3.,.92,-.2);if(i==2)return vec4(-39.,-9.,1.05,.5);if(i==3)return vec4(-5.,-19.,.9,.1);if(i==4)return vec4(10.,-6.,1.,-.35);
  if(i==5)return vec4(22.,-20.,1.05,.2);if(i==6)return vec4(37.,-6.,.95,-.5);if(i==7)return vec4(-25.,-31.,.95,.0);if(i==8)return vec4(48.,-27.,1.,-.3);if(i==9)return vec4(8.,-41.,.9,.3);return vec4(-56.,-22.,1.,.6);}
vec2 stages(vec3 p){ // sheds on legs at the water
  vec2 r=vec2(1e3,16.);
  for(int i=0;i<5;i++){float x=i==0?-21.:i==1?-3.:i==2?13.:i==3?31.:-36.;float z=i==0?25.:i==1?24.:i==2?30.:i==3?33.:19.;vec3 q=p-vec3(x,1.5,z);q.xz*=rot(i==1?1.4:i==3?1.75:1.57+.2*float(i-2));
    float bb=box(q-vec3(1.2,1.,0),vec3(6.8,3.6,2.6));if(bb>3.){r=U(r,vec2(bb-.5,16.));continue;}
    vec2 h=hut(q,vec3(3.3,2.3,1.9),1.5,16.);h.x=max(h.x,-q.y);if(fract(h.y)>.45)h.x=1e3;r=U(r,h);
    r=U(r,vec2(box(q-vec3(1.6,-.08,0),vec3(5.4,.08,2.3)),9.));
    vec3 l=q;l.x-=clamp(round((l.x-1.4)/1.7),-3.,3.)*1.7+1.4;l.z=abs(l.z)-1.9;r=U(r,vec2(cylY(l-vec3(0,-2.,0),.09,2.),9.));}
  return r;}
vec2 map(vec3 p){
  vec2 r=vec2(p.y-(p.y<.4?wh(p.xz,4):.12),11.);float g=p.y>60.?(p.y-58.):0.;
  r=U(r,land(p,0.,0.));
  if(p.y<34.)for(int i=0;i<NH;i++){vec4 s=HS(i);vec3 q=p-vec3(s.x,H(s.xy)+.5,s.y);if(dot(q,q)>144.){r=U(r,vec2(length(q)-9.,30.));continue;}q.xz*=rot(s.w);q/=s.z;vec2 h=hut(q,vec3(3.4,4.3,2.6),i%3==1?.7:2.1,20.+float(i));h.x*=s.z;r=U(r,h);}
  // the church
  {vec3 q=p-vec3(-8.,H(vec2(-8.,-58.))+.3,-58.);if(length(q)<22.){vec2 h=hut(q.zyx,vec3(7.5,4.6,3.6),4.2,31.);if(fract(h.y)>.45)h.x=1e3;r=U(r,h);
    vec3 t=q-vec3(0,0,8.6);float d=box(t-vec3(0,4.5,0),vec3(1.5,4.9,1.5));float sp=max(dot(vec2(max(abs(t.x),abs(t.z)),t.y-15.5),normalize(vec2(1.,.26))),9.4-t.y);r=U(r,vec2(d,31.));r=U(r,vec2(sp,31.4));}else r=U(r,vec2(length(q)-19.,31.));}
  r=U(r,stages(p));
  // two boats on their moorings
  {vec3 b=p-vec3(-12.,.02,47.);b.xz*=rot(.9);r=U(r,boat(b,3.4,1.0));b=p-vec3(19.,.02,54.);b.xz*=rot(1.3);r=U(r,boat(b,3.7,1.05));b=p-vec3(3.,.0,39.);b.xz*=rot(.5);r=U(r,boat(b,2.4,.8));}
  // picket fences and paths' edges
  for(int i=0;i<3;i++){vec3 q=p-(i==0?vec3(-10.,0.,3.5):i==1?vec3(13.,0.,3.):vec3(-30.,0.,13.));q.xz*=rot(i==1?-.25:.18);if(abs(q.x)<7.6&&abs(q.z)<.5&&p.y<16.){float g=H(p.xz);q.y=p.y-g;float x=q.x-round(q.x/.32)*.32;float f=min(box(vec3(x,q.y-.5,q.z),vec3(.055,.5,.02)),box(q-vec3(0,.7,-.03),vec3(7.,.04,.03)));r=U(r,vec2(f*.7,31.));}else r=U(r,vec2(max(length(max(abs(vec3(q.x,0.,q.z))-vec3(7.4,0,.3),0.)),.15),31.));}
  return r;}
vec3 skyc(vec3 rd){float y=max(rd.y,0.);float mu=max(dot(rd,SUN),0.);vec3 c=mix(vec3(.66,.76,.88),vec3(.24,.42,.78),smoothstep(-.02,.28,y));c=mix(c,vec3(.09,.21,.55),smoothstep(.15,.9,y));c+=vec3(1.,.9,.7)*.35*pow(mu,14.);
  float cl=cloudL(rd,1.,.95,.50,.80,vec2(1.2,3.3));c=mix(c,vec3(1.35,1.3,1.25)*(.70+.5*mu),cl*.85);return c;}
vec3 sky(vec3 rd){return skyc(rd);}
void fog(vec3 ro,vec3 rd,float t,inout vec3 T,inout vec3 S){if(t>=TMAX)return;float k=exp(-max(t-60.,0.)*.0011);T=vec3(k);S=vec3(.60,.70,.86)*(1.-k);}
float sunSeen(vec3 p){return 1.;}
Mat material(float id,vec3 p,vec3 n,vec3 rd){
  if(abs(id-11.)<.05){float dp=max(-H(p.xz),0.);Mat m=sea(p,n,rd,mix(vec3(.035,.060,.040),vec3(.006,.030,.034),smoothstep(0.,2.4,dp)));return m;}
  if(id>9.9&&id<10.9){Mat m=landMat(id,p,n,rd);float wet=smoothstep(.75,.1,p.y);m.col=mix(m.col,mix(rockCol(p)*.55,vec3(.07,.055,.018),smoothstep(.45,.15,p.y)),smoothstep(1.3,.55,p.y));if(p.y<.5)m.rough=.4;
    float sc=smoothstep(.52,.66,fbm(p.xz*.09+8.,5))*smoothstep(4.,12.,p.y);m.col=mix(m.col,vec3(.022,.042,.018)*(.7+.8*fbm(p.xz*1.7,3)),sc*.85);return m;}
  if(id<14.99&&id>=14.){Mat m=mat0(vec3(.7,.68,.62),.5);if(id>14.2)m.col=vec3(.05,.16,.10);return m;}
  if(id>=15.&&id<15.9)return mat0(vec3(.30,.24,.16),.8);
  if(id>=16.&&id<16.9){vec3 q=p;Mat m=mat0(vec3(.20,.036,.022)*(.75+.5*fbm(p.xz*vec2(2.)+p.y*3.,3)),.85);if(fract(id)>.35)m.col=vec3(.09,.075,.06);m.col*=.8+.25*step(.2,fract(p.y/.2));return m;}
  if(id>=20.&&id<31.){int i=int(id);vec4 s=HS(i-20);vec3 q=p-vec3(s.x,H(s.xy)+.5,s.y);q.xz*=rot(s.w);q/=s.z;vec3 nn=n;nn.xz*=rot(s.w);
    int k=i-20;vec3 w=vec3(.62,.61,.57),t=vec3(.03,.085,.05);if(k==1){w=vec3(.42,.27,.055);t=vec3(.6);}if(k==2){w=vec3(.6,.6,.57);t=vec3(.30,.04,.03);}if(k==3){w=vec3(.10,.19,.23);t=vec3(.6);}if(k==5){w=vec3(.075,.135,.075);t=vec3(.6);}if(k==6){t=vec3(.05,.08,.22);}if(k==7){w=vec3(.36,.12,.09);t=vec3(.6);}if(k==9){w=vec3(.60,.55,.42);t=vec3(.2,.05,.03);}
    return hutMat(id,q,nn,vec3(3.4,4.3,2.6),w,t);}
  if(id>=31.){Mat m=mat0(vec3(.66,.65,.61)*(.8+.4*fbm(p.xy*vec2(.6,1.5),4)),.7);if(fract(id)>.3)m.col=vec3(.055);return m;}
  return houseMat(id,p,n,rd);}
//INCLUDE trace
