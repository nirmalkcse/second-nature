#ifndef STEPS
#define STEPS 230
#endif
#ifdef SHSTEPS_
#define SHSTEPS SHSTEPS_
#else
#define SHSTEPS 80
#endif
#define SHDIST 45.
#define STEP .9
#define TMAX 900.
#define BOUNCES 4
#define SKYCLAMP 5.
#define EMITB 1.
#define GLASSW .02
#define FIRE 22.
#ifndef WAVE
#define WAVE .09
#define WFREQ .6
#define WBUMP .9
#endif
//INCLUDE objects sea
// the plot: harbour towards +z, hill behind
float turf(vec2 p){
  float t=smoothstep(.30,.46,fbm(p*.22+3.,4)+.12);
  float path=abs(p.x-1.0*sin(p.y*.18)*smoothstep(4.,12.,p.y))-.42-.15*vn(p*1.7);t*=mix(1.,smoothstep(-.05,.35,path),step(2.,p.y));
  t*=PLOT(p);return t;}
float H(vec2 p){
  float d=30.-p.y+5.*sin(p.x*.05+1.); // inland from the water
  float h=-3.2+smoothstep(30.,3.,p.y)*3.2-smoothstep(26.,46.,p.y)*3.;
  h+=smoothstep(-8.,-90.,p.y)*24.*(.45+.9*fbm(p*.02+2.,4));
  float far=smoothstep(8.,22.,length(p));h+=(ridge(p*.11+1.,5)-.36)*2.0*far+(fbm(p*.45,4)-.5)*.34*mix(.35,1.,far);
  h+=max(ridge(p*.24+5.,4)-.52,0.)*2.6*far*smoothstep(.38,.6,fbm(p*.06+7.,3));
  return h+HADD(p);}
//INCLUDE land
float fence(vec3 p,vec2 a,vec2 b,float gap){ // pickets between two points, following the ground
  vec2 d=b-a;float L=length(d);d/=L;vec2 q=p.xz-a;float u=dot(q,d),v=dot(q,vec2(-d.y,d.x));float bb=max(max(-u,u-L),abs(v))-.08;if(bb>.4||p.y>5.)return max(bb,.3);
  float g=H(p.xz);float i=round(u/.155);float x=u-i*.155;float hh=.52+.03*h1(i);float y=p.y-g-.02;float top=hh*2.-abs(x)*.9;float lean=.03*(h1(i+9.)-.5);
  float f=box(vec3(x-lean*y,y-hh,v),vec3(.036,hh,.010));f=max(f,(y-top)*.7);if(h1(i+33.)>.94)f=1.;
  f=min(f,box(vec3(u-L*.5,y-.80,v-.025),vec3(L*.5,.030,.014)));f=min(f,box(vec3(u-L*.5,y-.28,v-.025),vec3(L*.5,.030,.014)));
  float px=u-round(u/2.3)*2.3;f=min(f,box(vec3(px,y-.5,v-.07),vec3(.045,.58,.045)));return max(f,bb)*.75;}
Mat siteMat(float id,vec3 p,vec3 n,vec3 rd){
  if(abs(id-11.)<.05){float dp=max(-3.4-H(p.xz),0.);return sea(p,n,rd,mix(vec3(.030,.050,.034),vec3(.006,.026,.030),smoothstep(0.,2.4,dp)));}
  if(id>9.9&&id<10.9)return landMat(id,p,n,rd);
  if(id>=12.&&id<14.){Mat m=mat0(vec3(.05),.9);float f=fract(id);if(id<12.2)m.col=CLOTH(p);else if(id<12.5)m.col=SKIRT;else if(id<12.7)m.col=vec3(.02);else if(id<12.95)m.col=vec3(.05,.045,.045);else m.col=vec3(.40,.21,.14);return m;}
  if(id>=14.&&id<16.){Mat m=mat0(vec3(.6,.58,.53),.5);if(id>14.2)m.col=vec3(.05,.13,.09);if(id>=15.)m.col=vec3(.28,.22,.15);return m;}
  if(id>=23.&&id<24.){Mat m=mat0(vec3(.55,.54,.49)*(.7+.5*fbm(p.xy*vec2(3.,8.)+p.z*4.,4)),.75);m.col=mix(m.col,vec3(.20,.17,.13),smoothstep(.52,.72,fbm(p.xy*vec2(9.,3.)+p.z*7.,4)));return m;}
  return houseMat(id,p,n,rd);}
