#define PLOT(p) smoothstep(-.02,.10,box(vec3(p.x,0,p.y),vec3(HX,1.,HZ)))
#define HADD(p) 0.
#define CLOTH(p) vec3(.16,.20,.32)
#define SKIRT vec3(.62,.60,.55)
#define GRASSD 13.
const vec3 SUN=normalize(vec3(-.70,.50,.52));const float SUNR=.006;const vec3 SUNC=vec3(13.,11.4,8.8)*1.1;
const vec3 CRO=vec3(6.6,1.1,15.6),CTA=vec3(1.05,3.05,0.);const float CFL=1.62,CAPR=.006,CFD=15.,CROLL=.018,CDIST=.02;
//INCLUDE site
vec2 map(vec3 p){
  vec2 r=land(p,0.,.13);r=U(r,vec2(p.y+3.4,11.));
  r=U(r,house(p-vec3(0,.12,0)));
  r=U(r,vec2(min(min(fence(p,vec2(-8.,7.2),vec2(-.75,7.2),0.),fence(p,vec2(.75,7.2),vec2(6.4,7.2),0.)),fence(p,vec2(6.4,7.2),vec2(6.4,-4.),0.)),23.));
  // the line, and a sheet on it
  {vec3 q=p-vec3(10.4,0,1.6);float g=H(vec2(10.4,1.6));float po=min(cylY(q-vec3(-3.4,g+1.1,0),.05,1.15),cylY(q-vec3(3.6,g+1.1,0),.05,1.15));r=U(r,vec2(po,9.));r=U(r,vec2(rope(q,vec3(-3.4,g+2.2,0),vec3(3.6,g+2.2,0),.08,.008),8.));
   float y=q.y-g;float wv=.10*sin(q.x*3.1+y*1.2)*(2.2-y)*.6+.3*(2.2-y)*(2.2-y)*.35;float sh=1e3;for(int i=0;i<3;i++){float w=i==1?.85:.55,c=i==0?-1.9:i==1?.1:1.85,b=i==1?.75:1.15;sh=min(sh,box(vec3(q.x-c,y-(2.17+b)*.5,q.z-wv),vec3(w,(2.17-b)*.5,.006)));}r=U(r,vec2(sh*.6,18.));}
  // she is at the door
  vec3 m=p-vec3(1.15,H(vec2(1.15,3.7))+.0,3.7);m.xz*=rot(-.35);r=U(r,person(m,1.60,.0,vec3(.17,.98,.16),vec3(-.14,1.0,.17),0.,1.));
  return r;}
vec3 skyc(vec3 rd){float y=max(rd.y,0.);float mu=max(dot(rd,SUN),0.);vec3 c=mix(vec3(.62,.74,.90),vec3(.20,.38,.76),smoothstep(-.02,.30,y));c=mix(c,vec3(.07,.18,.50),smoothstep(.18,.9,y));c+=vec3(1.,.9,.7)*.3*pow(mu,14.);
  float cl=cloudL(rd,1.,.8,.43,.72,vec2(4.4,1.2));return mix(c,vec3(1.35,1.32,1.28)*(.72+.4*mu),cl*.9);}
vec3 sky(vec3 rd){return skyc(rd);}
void fog(vec3 ro,vec3 rd,float t,inout vec3 T,inout vec3 S){if(t>=TMAX)return;float k=exp(-max(t-30.,0.)*.0016);T=vec3(k);S=vec3(.55,.66,.84)*(1.-k);}
float sunSeen(vec3 p){return 1.;}
Mat material(float id,vec3 p,vec3 n,vec3 rd){
  if(id>17.5&&id<18.5){Mat m=mat0(vec3(.76,.75,.72),.9);m.thin=.45;if(p.x>11.3)m.col=mix(vec3(.62,.60,.55),vec3(.45,.08,.07),step(.7,fract(p.x*4.)));return m;}
  if(id<9.9)return houseMat(id,p-vec3(0,.12,0),n,rd);
  return siteMat(id,p,n,rd);}
//INCLUDE trace
