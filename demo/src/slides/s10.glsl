#define PGAIN 11.
#define CURT .06
const vec3 SUN=normalize(vec3(.40,.30,-.86));const float SUNR=.022;const vec3 SUNC=vec3(9.,8.0,6.6)*.42;
//INCLUDE kitchen
float H(vec2 p){return -9.;}
vec3 out_(vec3 p){p-=vec3(0,1.5,0);p.xy*=rot(.050);p.yz*=rot(.012);return p+vec3(0,1.5,0);}
vec2 map(vec3 p){
  vec2 r=room(p);
  if(p.z>-.3){
    vec3 t=p-vec3(-.05,.767,.56);
    vec3 k=t-vec3(-.36,0,-.05);k.xz*=rot(.45);r=U(r,kettle(k));
    vec3 c=t-vec3(.10,0,.14);c.xz*=rot(-.2);r=U(r,cup(c));
  }else{
    vec3 q=out_(p);r=U(r,vec2(q.y+.62-(q.y<.2?wh(q.xz,5):.1),11.));
    vec3 b=q-vec3(-2.7,-.50,-31.);b.xz*=rot(2.95);vec2 o=boat(b,3.6,1.05);
    float bt=length(b-vec3(0,.9,0));if(bt<5.){o=U(o,person(b-vec3(.1,.05,-2.2),1.75,.2,vec3(.22,.95,.25),vec3(-.24,.9,.1),0.,0.));o=U(o,person(b-vec3(-.15,.02,1.2),1.68,.0,vec3(.22,.85,.05),vec3(-.24,.85,.05),0.,0.));}
    r=U(r,o);
    vec3 b2=q-vec3(5.6,-.52,-44.);b2.xz*=rot(3.3);r=U(r,boat(b2,3.4,1.0));bt=length(b2-vec3(0,.9,0));if(bt<5.)r=U(r,person(b2-vec3(.1,.05,-2.0),1.75,.2,vec3(.22,.95,.25),vec3(-.24,.9,.1),0.,0.));
    r=U(r,vec2(rope(q,vec3(-.7,-.1,-1.),vec3(-2.3,-.1,-27.6),.55,.018),8.));
  }
  return r;}
vec3 skyc(vec3 rd){rd=out_(rd+vec3(0,1.5,0))-vec3(0,1.5,0)-0.*rd;float y=max(rd.y,0.);float mu=max(dot(rd,SUN),0.);vec3 c=mix(vec3(1.05,1.02,.98),vec3(.52,.66,.88),smoothstep(-.02,.5,y));c+=vec3(1.5,1.3,1.)*pow(mu,18.);float cl=cloudL(rd,1.,.9,.38,.70,vec2(7.2,3.3));return mix(c,vec3(1.1,1.08,1.06),cl*.6);}
vec3 sky(vec3 rd){vec3 c=skyc(rd)*.135;vec3 q=out_(rd+vec3(0,1.5,0))-vec3(0,1.5,0);float a=atan(q.x,-q.z);float h=.018+.035*(fbm(vec2(a*7.+1.,1.),6))*smoothstep(-.45,.1,a);if(q.y<h&&rd.z<0.)c=mix(c,vec3(.02,.03,.032),.6);return c;}
void fog(vec3 ro,vec3 rd,float t,inout vec3 T,inout vec3 S){float z=ro.z+rd.z*t;if(z>-3.||t>=TMAX)return;float k=exp(-t*.004);T=vec3(k);S=vec3(.13,.135,.14)*(1.-k);}
float sunSeen(vec3 p){return p.z>-.1?2.4:.34;}
Mat material(float id,vec3 p,vec3 n,vec3 rd){
  if(id>17.5)return roomMat(id,p,n,rd);
  if(abs(id-11.)<.05)return sea(p,n,rd,vec3(.006,.020,.024));
  if(id<8.5)return mat0(vec3(.4,.33,.22),.9);
  Mat m=mat0(vec3(.05,.05,.06),.9);if(id>=14.){m.col=id<14.2?vec3(.32,.31,.29):vec3(.05,.14,.1);if(id>=15.)m.col=vec3(.3,.24,.16);}else if(id>12.9)m.col=vec3(.4,.22,.14);else if(id<12.2)m.col=mix(vec3(.03,.04,.07),vec3(.13,.05,.03),step(6.,abs(p.x+2.7+2.)));
  return m;}
//INCLUDE trace
