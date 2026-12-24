#define PGAIN 12.
#define CURT .035
const vec3 SUN=normalize(vec3(-.42,.50,-.80));const float SUNR=.010;const vec3 SUNC=vec3(12.5,10.0,6.6)*.75;
//INCLUDE kitchen
float H(vec2 p){return -.95+p.y*.035*step(p.y,0.)*0.-.055*max(-p.y,0.)*smoothstep(0.,14.,-p.y)*.5-6.*smoothstep(-30.,-46.,p.y)+.25*fbm(p*.6,3);}
vec2 map(vec3 p){
  vec2 r=room(p);
  if(p.z>-.3){
    vec3 t=p-vec3(-.05,.767,.56);
    vec3 k=t-vec3(-.36,0,-.05);k.xz*=rot(.45);r=U(r,kettle(k));
    vec3 c=t-vec3(.06,0,.16);c.xz*=rot(-.5);r=U(r,cup(c));c=t-vec3(.25,0,-.17);c.xz*=rot(.9);r=U(r,cup(c));
    vec3 l=t-vec3(.50,.018,.20);l.xz*=rot(-.35);float bb=length(l)-.2;if(bb<.1){r=U(r,vec2(loaf(l),46.));}else r=U(r,vec2(bb,46.));
    r=U(r,vec2(rbox(t-vec3(.50,.010,.20),vec3(.17,.009,.11),.004),47.));
    vec3 ch=p-vec3(-1.02,0,1.02);ch.xz*=rot(.35);float cb=box(ch-vec3(0,.5,0),vec3(.3,.55,.35));r=U(r,vec2(cb>.2?cb:chair(ch),48.));
  }else{
    r=U(r,land(p,0.,0.));if(p.z<-30.)r=U(r,vec2(p.y+4.6,11.));
    vec3 q=p-vec3(0,0,-9.);float g=H(p.xz);float x=q.x-round(q.x/.30)*.30;float f=min(box(vec3(x,p.y-g-.45,q.z),vec3(.05,.48,.018)),box(vec3(q.x,p.y-g-.62,q.z+.03),vec3(9.,.04,.03)));r=U(r,vec2(f*.7,2.));
  }
  return r;}
vec3 skyc(vec3 rd){float y=max(rd.y,0.);vec3 c=mix(vec3(1.5,1.38,1.15),vec3(.55,.80,1.25),smoothstep(-.02,.45,y));c+=vec3(3.,2.5,1.8)*pow(max(dot(rd,SUN),0.),10.);return c*.9;}
vec3 sky(vec3 rd){vec3 c=skyc(rd)*.07;float a=atan(rd.x,-rd.z);float h=.045+.075*(fbm(vec2(a*5.+3.,1.),5));if(rd.y<h&&rd.z<0.)c=mix(c,vec3(.10,.13,.10),.62);return c;}
void fog(vec3 ro,vec3 rd,float t,inout vec3 T,inout vec3 S){float z=ro.z+rd.z*t;if(z>-3.||t>=TMAX)return;float k=exp(-t*.006);T=vec3(k);S=vec3(.08,.083,.08)*(1.-k);}
float sunSeen(vec3 p){return p.z>-.1?1.3:.055;}
Mat material(float id,vec3 p,vec3 n,vec3 rd){
  if(id>17.5&&!(id>18.99&&id<17.))return roomMat(id,p,n,rd);
  if(id<2.5){return mat0(vec3(.66),.7);}
  if(id<10.6)return landMat(id,p,n,rd);
  return mat0(vec3(.10,.17,.22),.3);}
//INCLUDE trace
