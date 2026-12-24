#define STEPS 220
#define SHSTEPS 70
#define SHDIST 40.
#define STEP .85
#define TMAX 900.
#define BOUNCES 4
#define SKYCLAMP 6.
#define EMITB 1.
#define GLASSW .02
#define FIRE 30.
const vec3 SUN=normalize(vec3(-.80,.30,.20));const float SUNR=.012;const vec3 SUNC=vec3(11.5,8.0,4.9)*1.25;
const vec3 CRO=vec3(3.4,2.15,50.),CTA=vec3(3.9,4.4,0.);const float CFL=2.75,CAPR=.003,CFD=43.,CROLL=.012,CDIST=.012;
#define WAVE .16
#define WFREQ .55
#define WBUMP 1.
//INCLUDE objects sea
vec3 HP(vec3 p){p-=vec3(-1.6,-.30,0.);p.xy*=rot(.022);p.yz*=rot(-.012);p.xz*=rot(.60);return p;}
float hills(vec2 p){return 0.;}
vec2 map(vec3 p){gChim=0.;
  vec2 r=vec2(p.y-(p.y<.6?wh(p.xz,5):.2),11.);
  vec3 q=HP(p);r=U(r,house(q));
  r=U(r,vec2(drums(q-vec3(0,.35,0)),7.));r=U(r,vec2(logs(q-vec3(0,.35,0)),9.));
  // ropes round the house and the tow
  float bb=box(q-vec3(0,1.,0),vec3(3.6,1.2,3.0));
  if(bb<1.){float rp=max(abs(q.y-1.02-.05*sin(q.x*1.2))-.02,abs(box(q-vec3(0,3.,0),vec3(HX+.03,3.,HZ+.03)))-.03);r=U(r,vec2(rp*.8,8.));}
  vec3 b1=p-vec3(15.6,.06,-7.);b1.xz*=rot(-1.25);b1.xy*=rot(.03);r=U(r,boat(b1,3.6,1.05));
  vec3 b2=p-vec3(12.4,.05,2.6);b2.xz*=rot(-1.42);b2.xy*=rot(-.04);r=U(r,boat(b2,3.3,1.0));
  float bt=min(length(p-vec3(15.6,1.,-7.)),length(p-vec3(12.4,1.,2.6)));
  if(bt<4.5){
    r=U(r,person(b1-vec3(.1,.0,-2.3),1.74,.25,vec3(.22,.95,.25),vec3(-.24,.92,-.1),0.,0.));
    r=U(r,person(b1-vec3(-.1,.02,1.5),1.66,.05,vec3(.22,.85,.05),vec3(-.24,.85,.05),0.,0.));
    r=U(r,person((b2-vec3(.0,.0,-2.1)),1.76,.30,vec3(.20,.95,.28),vec3(-.24,.80,.0),0.,0.));
    vec3 k=b2-vec3(.05,-.12,.9);k.xz*=rot(2.6);r=U(r,person(k,1.70,.0,vec3(.22,.9,.12),vec3(-.24,.85,.05),0.,0.));
  }else r=U(r,vec2(bt-4.,12.));
  if(p.y<2.2){r=U(r,vec2(rope(p,vec3(1.9,.75,-2.5),vec3(12.4,.55,-6.1),.42,.022),8.));r=U(r,vec2(rope(p,vec3(1.3,.75,1.2),vec3(9.3,.55,2.2),.32,.022),8.));}
  return r;
}
vec3 skyc(vec3 rd){
  float y=max(rd.y,0.);float mu=max(dot(rd,SUN),0.);
  vec3 c=mix(vec3(.95,.80,.62),vec3(.40,.55,.74),smoothstep(-.02,.30,y));c=mix(c,vec3(.17,.31,.56),smoothstep(.2,.9,y));
  c+=vec3(1.,.66,.36)*(.55*pow(mu,8.)+.9*pow(mu,60.))*(1.-.4*y);
  float cl=cloudL(rd,1.,1.15,.42,.70,vec2(5.2,2.1));c=mix(c,vec3(1.02,.90,.80)*(.62+.5*mu),cl*.72);
  return c;
}
vec3 sky(vec3 rd){
  vec3 c=skyc(rd);
  if(rd.y<.09&&rd.y>-.01){ // headlands, far off, in haze
    float a=atan(rd.x,-rd.z);
    float h1_=.030*smoothstep(-.62,-.30,a)*(1.-smoothstep(-.12,.02,a))*(.7+.9*fbm(vec2(a*22.,1.),5));
    float h2_=.052*smoothstep(.02,.34,a)*(.5+.9*fbm(vec2(a*13.+4.,2.),6));
    float h3_=.022*(.5+.9*fbm(vec2(a*9.+9.,3.),5));
    vec3 hz=skyc(normalize(vec3(rd.x,.02,rd.z)));
    if(rd.y<h3_)c=mix(hz,vec3(.20,.27,.36),.30);
    if(rd.y<h1_)c=mix(hz,mix(vec3(.12,.15,.15),vec3(.26,.22,.15),fbm(vec2(a*90.,rd.y*260.),5)),.46);
    if(rd.y<h2_)c=mix(hz,mix(vec3(.085,.10,.075),vec3(.26,.23,.15),smoothstep(.35,.7,fbm(vec2(a*70.,rd.y*190.),6)))*(.8+.5*rd.y/max(h2_,.001)),.70);
    c=mix(hz*.96,c,smoothstep(.0,.007,rd.y)*.6+.4);
  }
  return c;
}
void fog(vec3 ro,vec3 rd,float t,inout vec3 T,inout vec3 S){if(t>=TMAX)return;float k=exp(-max(t-20.,0.)*.0032);T=vec3(k);S=skyc(normalize(vec3(rd.x,.03,rd.z)))*(1.-k)*.92;}
float sunSeen(vec3 p){return 1.;}
Mat material(float id,vec3 p,vec3 n,vec3 rd){
  vec3 q=HP(p);
  if(abs(id-11.)<.1){Mat m=sea(p,n,rd,vec3(.010,.034,.036));return m;}
  if(id<10.){Mat m=houseMat(id,q,n,rd);if(id<2.5){m.col*=mix(vec3(.45,.47,.42),vec3(1),smoothstep(.62,1.05,q.y+.2*fbm(q.xz*3.,3)));if(q.y<.95)m.rough=.25;}return m;}
  Mat m=mat0(vec3(.05,.052,.06),.9);float h=h1(floor(id*10.)+floor(p.x*.25)*3.);
  if(id<12.2)m.col=mix(vec3(.035,.045,.075),vec3(.12,.05,.03),step(.62,h))*(1.+.4*fbm3(p*14.,3));
  else if(id<12.5)m.col=vec3(.05,.045,.04);
  else if(id<12.7)m.col=vec3(.02);
  else if(id<12.95)m.col=vec3(.045,.04,.035);
  else if(id<13.5)m.col=vec3(.42,.22,.14);
  else if(id<14.2){m.col=mix(vec3(.72,.71,.66),vec3(.42,.07,.03),step(p.y,.12));m.rough=.5;}
  else if(id<14.8){m.col=vec3(.04,.12,.09);m.rough=.5;}
  else {m.col=vec3(.33,.26,.17)*(.7+.5*fbm3(p*9.,3));}
  return m;
}
//INCLUDE trace
