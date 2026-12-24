#define PLOT(p) smoothstep(-.02,.40,box(vec3(p.x,0,p.y),vec3(HX+.2,1.,HZ+.2))+.3*(vn(p*3.)-.5))*smoothstep(1.4,2.3,length(p-vec2(-6.3,6.4)))
#define HADD(p) 0.
vec3 clothCol(vec3 p){return p.x<-1.?vec3(.035,.04,.055):vec3(.20,.055,.035);}
#define CLOTH(p) mix(vec3(.05,.055,.07),vec3(.17,.05,.035),step(1.,p.x))
#define SKIRT vec3(.05,.045,.04)
#define GRASSD 11.
const vec3 SUN=normalize(vec3(-.5,.8,.4));const float SUNR=.35;const vec3 SUNC=vec3(1.5,1.5,1.5)*.5;
const vec3 CRO=vec3(-8.4,1.62,10.6),CTA=vec3(-1.6,2.95,0.);const float CFL=1.24,CAPR=.007,CFD=10.5,CROLL=-.012,CDIST=.02;
//INCLUDE site
float bricks(vec3 p){ // a heap: stacked rows at the back, thrown ones in front
  float bb=length(p)-2.1;if(bb>.4)return bb;
  float d=1e3;vec3 q=p-vec3(-.1,0,-.35);q.xz*=rot(.12);float row=clamp(floor(q.y/.075),0.,8.);vec3 s=q;s.y-=row*.075+.036;s.x+=mod(row,2.)*.11;float n=5.-floor(row*.35);float i=clamp(round(s.x/.222),-n,n);s.x-=i*.222;s.z-=clamp(round(s.z/.115),-1.,1.)*.115;s.xz*=rot((h1(i*7.+row*13.)-.5)*.16);
  d=rbox(s-vec3(0,0,(h1(i+row*3.)-.5)*.02),vec3(.103,.0335,.050),.006);
  for(int j=0;j<16;j++){float a=h1(float(j)*3.+1.),b=h1(float(j)*5.+2.),c=h1(float(j)*7.+3.);vec3 t=p-vec3((a-.45)*2.3,.035+.05*step(.75,c),.15+b*.95);if(dot(t,t)>.09)continue;t.xz*=rot(a*7.);t.xy*=rot((c-.5)*.7);d=min(d,rbox(t,vec3(.103,.034,.05),.008));}
  return d*.8;}
vec2 map(vec3 p){gChim=0.;
  vec2 r=land(p,0.,.15);r=U(r,vec2(p.y+3.4,11.));
  vec3 q=p-vec3(0,.62,0);r=U(r,house(q));
  // up on logs, with drums rolled in beside it
  r=U(r,vec2(logs(q-vec3(0,-.02,0)),9.));{vec3 s=p-vec3(0,.17,0);s.x-=clamp(round(s.x/1.6),-2.,2.)*1.6;r=U(r,vec2(cylZ(s,.15,3.6),9.));}
  {vec3 s=p-vec3(-1.2,.29,4.1);float i=clamp(round(s.x/.98),-1.,3.);s.x-=i*.98;s.xz*=rot((h1(i)-.5)*.3);r=U(r,vec2(cylX(s,.29-.012*step(.028,abs(abs(s.x)-.16)),.43),7.));s=p-vec3(3.3,.44,4.9);r=U(r,vec2(cylY(s,.29-.012*step(.028,abs(abs(s.y)-.16)),.44),7.));}
  float rp=max(abs(q.y-.70)-.02,abs(box(q-vec3(0,3.,0),vec3(HX+.03,3.,HZ+.03)))-.03);r=U(r,vec2(rp*.8,8.));
  // a ladder still on the roof side, and the pile
  {vec3 l=p-vec3(1.6,0,0);vec3 a=vec3(0,.1,4.35),b=vec3(0,5.6,2.75);vec3 dz=normalize(b-a);vec3 w=l-a;float u=dot(w,dz);vec3 v=w-u*dz;float s=max(length(vec2(abs(v.x)-.20,length(v.yz)))-.022,max(-u,u-5.9));float ru=clamp(round(u/.3),1.,19.);s=min(s,length(vec2(u-ru*.3,length(v.yz)))-.014+max(abs(v.x)-.2,0.));r=U(r,vec2(s*.8,9.));}
  r=U(r,vec2(bricks(p-vec3(-6.0,H(vec2(-6.0,6.6)),6.4)),5.));
  // one man by the corner, one on the drums with his back to us
  vec3 m=p-vec3(-4.6,H(vec2(-4.6,3.5)),3.5);m.xz*=rot(-2.2);r=U(r,person(m,1.76,.05,vec3(.13,.93,.12),vec3(-.13,.90,.10),0.,0.));
  m=p-vec3(5.2,H(vec2(5.2,4.4)),4.4);m.xz*=rot(2.5);r=U(r,person(m,1.72,.0,vec3(.24,.85,.05),vec3(-.24,.85,.04),0.,0.));
  return r;}
vec3 skyc(vec3 rd){float y=max(rd.y,0.);vec3 c=mix(vec3(.74,.77,.80),vec3(.62,.66,.72),smoothstep(0.,.6,y));float cl=fbm(rd.xz/(y+.22)*1.3+3.,5);return c*(.72+.55*cl);}
vec3 sky(vec3 rd){return skyc(rd);}
void fog(vec3 ro,vec3 rd,float t,inout vec3 T,inout vec3 S){if(t>=TMAX)return;float k=exp(-max(t-12.,0.)*.011);T=vec3(k);S=vec3(.66,.69,.73)*(1.-k);}
float sunSeen(vec3 p){return 1.;}
Mat material(float id,vec3 p,vec3 n,vec3 rd){
  if(abs(id-5.)<.2){Mat m=mat0(vec3(.33,.12,.07),.9);vec3 q=p-vec3(-6.,0,6.4);float h=h3(floor(q*vec3(4.5,13.,8.)));m.col=mix(vec3(.24,.075,.045),vec3(.36,.16,.09),h);m.col=mix(m.col,vec3(.45,.42,.38),smoothstep(.48,.66,fbm3(p*11.,4))*.75);m.col=mix(m.col,vec3(.03),smoothstep(.62,.7,fbm3(p*3.+4.,3))*.7);return m;}
  if(id<9.9)return houseMat(id,p-vec3(0,.62,0),n,rd);
  return siteMat(id,p,n,rd);}
//INCLUDE trace
