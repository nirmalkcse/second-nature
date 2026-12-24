#define STEPS 200
#define SHSTEPS 90
#define SHDIST 25.
#define STEP .85
#define TMAX 600.
#define BOUNCES 6
#define SKYCLAMP 8.
#define EMITB 1.
#define GLASSW .02
#define FIRE 9.
#define GRASSD 0.
#define PORTAL
#ifndef PGAIN
#define PGAIN 8.
#endif
#ifndef CURT
#define CURT .0
#endif
#define INDMAX 1.6
#define PORTAL2
const vec3 PO=vec3(-.05,1.46,-.02),PU=vec3(.46,0,0),PV=vec3(0,.64,0),PN=vec3(0,0,1);
const vec3 PO2=vec3(1.90,1.46,1.75),PU2=vec3(0,0,.46),PV2=vec3(0,.64,0),PN2=vec3(-1,0,0);
const vec3 CRO=vec3(.60,1.58,3.05),CTA=vec3(-.10,1.13,.2);const float CFL=1.62,CAPR=.008,CFD=2.55,CROLL=.0,CDIST=.02;
#define WAVE .10
#define WFREQ .5
#define WBUMP .8
//INCLUDE objects sea
float turf(vec2 p){return 1.;}
float H(vec2 p);
//INCLUDE land
const vec3 RC=vec3(-.2,1.17,1.95),RB=vec3(2.1,1.17,1.95);
vec2 kettle(vec3 p){ // blue enamel, sits on y=0
  vec2 q=vec2(length(p.xz),p.y);float bb=length(p-vec3(0,.13,0))-.27;if(bb>.15)return vec2(bb,40.);
  float body=length(vec2(q.x,max(q.y-.075,0.)*1.25-min(q.y-.075,0.)*0.))-.125;body=max(smin(length(vec2(max(q.x-.075,0.),(q.y-.085)))-.058,length(vec2(q.x,(q.y-.10)*1.15))-.108,.05),-q.y);
  float r=abs(q.x-.108);float lid=max(length(vec2(q.x,(q.y-.150)*1.9))-.074,.182-q.y-.02);lid=min(lid,torus(p-vec3(0,.186,0),.066,.005));
  float knob=length((p-vec3(0,.226,0))*vec3(1,1.2,1))-.016;
  vec3 a=vec3(.095,.085,0),b=vec3(.165,.135,0),c=vec3(.205,.195,0);float sp=smin(cap2(p,a,b,.032,.018),cap2(p,b,c,.018,.012),.02);sp=max(sp,-(length(p-c-vec3(.012,.018,0))-.012));
  body=smin(body,sp,.02);
  vec3 h=p-vec3(0,.165,0);float R=.115;float arc=max(length(vec2(length(h.xy*vec2(1.,.86))-R,h.z))-.0045,-h.y-.02);
  float grip=max(length(vec2(length(h.xy*vec2(1.,.86))-R,h.z))-.013,abs(h.x)-.055);grip=max(grip,-h.y);
  vec2 o=vec2(min(body,lid)*.85,40.);o=U(o,vec2(knob,41.));o=U(o,vec2(arc,42.));return U(o,vec2(grip,43.));}
vec2 cup(vec3 p){float r=length(p.xz);float bb=length(p-vec3(0,.035,0))-.11;if(bb>.1)return vec2(bb,44.);
  float w=mix(.026,.041,smoothstep(0.,.055,p.y));float d=max(abs(r-w)-.0022,abs(p.y-.036)-.034);d=min(d,cylY(p-vec3(0,.006,0),.027,.004));
  float h=length(vec2(length(vec2(p.x-.050,p.y-.040)*vec2(1.,.9))-.017,p.z))-.0035;h=max(h,-(r-.038));
  float s=max(abs(p.y-.004-.35*max(r-.035,0.)*.6)-.002,r-.070);float tea=max(abs(p.y-.054)-.002,r-.038);
  vec2 o=vec2(min(min(d,h),s)*.8,44.);return U(o,vec2(tea,45.));}
float loaf(vec3 p){vec3 q=p-vec3(0,.055,0);float d=1e3;for(int i=-1;i<2;i++)d=smin(d,length((q-vec3(float(i)*.062,.0,0))*vec3(1.05,1.,.92))-.062,.022);d=smin(d,rbox(q+vec3(0,.02,0),vec3(.105,.04,.052),.02),.03);return max(d+.004*fbm3(p*40.,3)-.002,-p.y);}
float chair(vec3 p){ // a plain pressed-back kitchen chair, back to us
  float d=1e3;vec3 s=vec3(abs(p.x),p.yz);d=min(d,cap(s,vec3(.19,.0,.20),vec3(.17,.95,.26),.016));d=min(d,cap(s,vec3(.18,0.,-.2),vec3(.17,.44,-.18),.017));d=min(d,rbox(p-vec3(0,.45,.02),vec3(.21,.016,.21),.012));
  d=min(d,rbox(p-vec3(0,.90,.255),vec3(.19,.055,.012),.01));float x=p.x-clamp(round(p.x/.075),-1.,1.)*.075;d=min(d,cap(vec3(x,p.yz),vec3(0,.46,.22),vec3(0,.86,.255),.008));d=min(d,cap(p,vec3(-.18,.2,-.0),vec3(.18,.2,.0),.01));return d;}
vec2 room(vec3 p){
  float sb=box(p-RC,RB);float wall=max(-sb,sb-.2);wall=max(wall,-box(p-PO-vec3(0,0,-.1),vec3(.42,.60,.4)));wall=max(wall,-box(p-PO2,vec3(.4,.60,.42)));
  // boards up to the dado
  if(p.y<1.0)wall+=-.006*(1.-smoothstep(.0,.05,abs(fract(p.x/.09)-.5)*0.+min(fract(p.x/.09),1.-fract(p.x/.09))))*0.;
  vec2 r=vec2(wall,30.);
  r=U(r,vec2(max(box(p-vec3(-.2,.98,.012),vec3(2.1,.03,.022)),-box(p-PO,vec3(.5,.7,.3))),31.));
  vec2 o=abs(p.xy-PO.xy)-vec2(.42,.60);float in2=max(o.x,o.y);
  r=U(r,vec2(max(max(in2-.085,-in2),abs(p.z-.012)-.022),31.));r=U(r,vec2(rbox(p-PO-vec3(0,-.65,.05),vec3(.54,.018,.075),.006),31.));
  float sash=max(max(in2,-(in2+.045)),abs(p.z+.06)-.02);float bars=max(min(abs(p.x-PO.x)-.011,abs(p.y-PO.y)-.024),max(abs(p.z+.06)-.02,in2));r=U(r,vec2(min(sash,bars),31.));
  // curtains, gathered to each side
  {vec3 q=p-PO;float ax=abs(q.x);float ed=.25+.10*smoothstep(-.1,.62,q.y)*0.+.09*smoothstep(-.30,-.62,q.y)-.10*smoothstep(-.1,.6,q.y)-.05+CURT;float wv=.016*sin(q.x*95.+3.*sin(q.y*2.))+.006*sin(q.x*41.);
    float c=max(max(abs(q.z-.075-wv)-.0014,ed-ax),max(ax-.50,abs(q.y+.02)-.66));r=U(r,vec2(c*.42,18.));r=U(r,vec2(cylX(q-vec3(0,.655,.075),.008,.56),19.));}
  // table and its oilcloth
  {vec3 q=p-vec3(-.05,.755,.56);float top=rbox(q,vec3(.98,.012,.44),.010);float ov=max(max(abs(q.x)-.985,abs(q.z)-.445),abs(q.y+.115)-.125);float wv=.010*sin(q.x*17.+sin(q.x*5.))*smoothstep(.0,-.22,q.y);
    float sk=max(max(box(vec3(q.x-wv*.6,q.y+.24,q.z-wv),vec3(.99,.25,.452)),-box(vec3(q.x-wv*.6,q.y+.27,q.z-wv),vec3(.985,.25,.447))),-.22-q.y+.008*sin(q.x*17.));r=U(r,vec2(min(top,sk*.8),32.));
    vec3 l=vec3(abs(q.x)-.86,q.y+.38,abs(q.z)-.35);r=U(r,vec2(box(l,vec3(.028,.38,.028)),33.));}
  return r;}
Mat roomMat(float id,vec3 p,vec3 n,vec3 rd){
  Mat m=mat0(vec3(.6),.7);
  if(id<30.5){if(p.y<.004){float b=floor(p.x/.14);m.col=mix(vec3(.20,.10,.045),vec3(.11,.055,.025),h1(b))*(.7+.5*fbm(vec2(p.x*30.,p.z*1.5+b),3));m.rough=.35;}
    else if(p.z<.05&&p.y<.98||p.x<-2.29&&p.y<.98||p.x>1.89&&p.y<.98){m.col=vec3(.30,.42,.33);float f=fract((abs(n.z)>.5?p.x:p.z)/.09);float gr=smoothstep(.06,.0,min(f,1.-f));m.col*=1.-.6*gr;m.rough=.4;}
    else{vec2 u=abs(n.z)>.5?p.xy:p.zy;vec2 c=u/vec2(.16,.20);float rw=floor(c.y);c.x+=.5*mod(rw,2.);vec2 f=fract(c)-.5;f+=vec2(.05,.0)*sin(f.y*9.);float a=atan(f.y,f.x),r=length(f);float fl=smoothstep(.02,.0,r-.13-.05*cos(a*5.));float st=smoothstep(.02,.0,abs(f.x+.12*sin(f.y*7.))-.012)*step(.16,r);
      m.col=mix(vec3(.60,.53,.38),vec3(.42,.17,.12),fl*.75);m.col=mix(m.col,vec3(.25,.33,.18),st*.5);m.col*=.85+.25*fbm(u*3.,4);if(n.y<-.5)m.col=vec3(.62,.60,.54);}}
  else if(id<31.5){m.col=vec3(.66,.64,.57)*(.86+.2*fbm(p.xy*8.,3));m.rough=.32;}
  else if(id<32.5){vec2 u=p.xz/.052;if(n.y<.5)u=vec2(p.x,p.y)/.052;vec2 k=step(.5,fract(u*.5));float c=k.x+k.y;m.col=mix(vec3(.70,.69,.64),vec3(.10,.17,.34),c*.42);m.col*=.9+.15*fbm(p.xz*9.,3);m.rough=.22;}
  else if(id<33.5){m.col=vec3(.12,.06,.03);m.rough=.4;}
  else if(id<40.5&&id>39.5){float sp=smoothstep(.72,.80,vn3(p*170.));m.col=mix(vec3(.018,.05,.16),vec3(.45,.5,.58),sp*.55);m.rough=.12;m.f0=.05;m.col=mix(m.col,vec3(.02),smoothstep(.62,.8,fbm3(p*14.,3))*.7);}
  else if(id<41.5){m.col=vec3(.02);m.rough=.25;}else if(id<42.5){m.col=vec3(.55);m.metal=1.;m.rough=.35;}
  else if(id<43.5){m.col=vec3(.16,.07,.03);m.rough=.4;}
  else if(id<44.5){m.col=vec3(.72,.71,.67);m.rough=.12;m.f0=.05;}
  else if(id<45.5){m.col=vec3(.10,.032,.008);m.rough=.03;}
  else if(id<46.5){m.col=mix(vec3(.30,.13,.04),vec3(.46,.27,.11),smoothstep(.3,.7,fbm3(p*vec3(18.,22.,18.),4)))*mix(1.,.6,smoothstep(.055,.10,p.y-.80));m.rough=.6;}
  else if(id<47.5){m.col=vec3(.30,.18,.09)*(.7+.5*fbm(p.xz*vec2(12.,60.),3));m.rough=.6;}
  else if(id<48.5){m.col=vec3(.10,.045,.022)*(.8+.5*fbm3(p*vec3(9,40,9),3));m.rough=.3;}
  if(id>17.5&&id<18.5){float hol=smoothstep(.35,.5,abs(fract(p.y*42.)-.5))*smoothstep(.35,.5,abs(fract(p.x*70.)-.5));m.col=vec3(.80,.79,.74);m.thin=.55;m.rough=.9;}
  if(id>18.5&&id<19.5){m.col=vec3(.5,.36,.14);m.metal=1.;m.rough=.3;}
  return m;}
