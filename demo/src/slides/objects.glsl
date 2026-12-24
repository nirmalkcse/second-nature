// ids: 1 clapboard 2 trim 3 pane 4 roof 5 brick 6 door 7 drum 8 rope 9 bare wood 10 ground 11 water 12 cloth/person 13 skin 14 boat hull 15 boat inside 16 red ochre 17 rock 18 lace 19 iron 20+ per scene
const float HX=3.3,HZ=2.6,HE=4.7,HR=6.9;
float gChim=1.;float gLit=0.;
// one opening: a,b along and up, dep out of the wall
vec2 opening(float a,float b,float dep,vec2 h){
  vec2 q=abs(vec2(a,b));vec2 o=q-h;float in2=max(o.x,o.y);
  float fr=max(max(in2-.095,-in2-.0),abs(dep-.0)-.04); // casing
  float sill=box(vec3(a,b+h.y+.14,dep-.03),vec3(h.x+.17,.03,.075));
  float sash=max(max(in2,-(max(o.x+.05,o.y+.05))),abs(dep+.03)-.022);
  float bars=max(min(q.x-.014,abs(b)-.026),max(abs(dep+.03)-.022,in2));
  return vec2(min(min(fr,sill),min(sash,bars)),2.);
}
float hole(float a,float b,float dep,vec2 h){vec2 o=abs(vec2(a,b))-h;return max(max(o.x,o.y),-(dep+.06));}
vec2 house(vec3 p){
  float bb=box(p-vec3(0,3.9,0),vec3(3.75,4.3,3.05));if(bb>.8)return vec2(bb-.2,1.);
  vec3 s=vec3(abs(p.x),p.y,abs(p.z));
  float sl=HR-(HR-HE)/HZ*s.z;
  float rd=(p.y-sl)*HZ/length(vec2(HZ,HR-HE)); // to the slope
  float side=.013*(1.-fract(p.y/.118))-.013;
  float w=max(max(s.x-HX,s.z-HZ)-side,max(rd+.05,-p.y));
  vec2 r=vec2(w,1.);
  // openings: front and gables
  float a,b,dep;vec2 h;float cut=1e3;vec2 op=vec2(1e3,2.);float pane=1e3;
  // front and back
  dep=s.z-HZ;bool front=p.z>0.;
  {float x2=s.x-2.05;
   if(p.y>2.75){float xx=s.x<1.02?s.x:x2;h=vec2(.39,.62);a=xx;b=p.y-3.72;}
   else if(s.x>.95||!front){h=vec2(.42,.68);a=x2;b=p.y-1.58;}
   else{h=vec2(.44,1.0);a=s.x;b=p.y-1.04;}
   if(front&&p.y<=2.75&&s.x<=.95){ // the door
     cut=min(cut,hole(a,b,dep,h));vec2 o=abs(vec2(a,b))-h;float in2=max(o.x,o.y);
     op=U(op,vec2(max(max(in2-.095,-in2),abs(dep)-.04),2.));
     float pn=max(abs(a)-.13-.16*step(1e3,b),abs(abs(b+.05)-.5)-.3);
     op=U(op,vec2(max(in2,abs(dep+.05)-.02+.012*step(pn,0.)),6.));
     op=U(op,vec2(length(vec3(p.x-.33,p.y-1.0,p.z-HZ+.0))-.035,19.));
     op=U(op,vec2(box(vec3(p.x,p.y+.05,p.z-HZ-.45),vec3(.75,.06,.42)),9.));
   }else{cut=min(cut,hole(a,b,dep,h));op=U(op,opening(a,b,dep,h));pane=min(pane,max(max(abs(a)-h.x,abs(b)-h.y),abs(dep+.05)-.01));}
  }
  dep=s.x-HX;
  {if(p.y>2.75){h=vec2(.36,.58);a=s.z-1.1;b=p.y-3.72;}else{h=vec2(.42,.68);a=s.z-1.15;b=p.y-1.58;}
   cut=min(cut,hole(a,b,dep,h));op=U(op,opening(a,b,dep,h));pane=min(pane,max(max(abs(a)-h.x,abs(b)-h.y),abs(dep+.05)-.01));}
  r.x=max(r.x,-cut);
  r=U(r,op);r=U(r,vec2(pane,3.));
  // corner boards, sill board, roof, fascia
  float cb=max(max(max(s.x-HX,s.z-HZ)-.022,rd+.05),max(max(HX-.10-s.x,HZ-.10-s.z),-p.y));r=U(r,vec2(cb,2.));
  float sb=max(box(vec3(p.x,p.y-.1,p.z),vec3(HX+.03,.13,HZ+.03)),-1.);r=U(r,vec2(sb,2.));
  float rf=max(max(abs(rd)-.035-.010*(1.-fract(sl/.16))*step(0.,rd),s.x-HX-.24),s.z-HZ-.26);r=U(r,vec2(rf,4.));
  float fa=max(max(abs(rd+.10)-.075,abs(s.x-HX-.20)-.022),s.z-HZ-.26);fa=min(fa,max(max(abs(rd+.09)-.065,s.x-HX-.24),abs(s.z-HZ-.235)-.022));r=U(r,vec2(fa,2.));
  if(gChim>.5){float c=min(box(p-vec3(.9,7.0,0.),vec3(.27,.85,.27)),box(p-vec3(.9,7.78,0.),vec3(.33,.07,.33)));c=min(c,cylY(p-vec3(.9,7.95,0.),.1,.16));r=U(r,vec2(c,5.));}
  return r;
}
// a person, feet at the origin, facing +z. lean forward; hands given in local space
vec2 person(vec3 p,float hgt,float lean,vec3 hl,vec3 hr,float step_,float kind){
  float bb=length(p-vec3(0,.9,.0))-1.35;if(bb>.6)return vec2(bb,12.);
  p/=hgt/1.72;
  vec3 q=p;float k=max(q.y-.85,0.);q.z-=0.;
  vec3 hip=vec3(0,.93,-lean*.05),ch=vec3(0,1.36,lean*.30),nk=vec3(0,1.52,lean*.42),hd=vec3(0,1.66,lean*.50+.02);
  float l1=min(cap2(q,hip+vec3(.09,0,0),vec3(.11,.5,step_*.22+.05),.105,.078),cap2(q,vec3(.11,.5,step_*.22+.05),vec3(.12,.08,step_*.30),.078,.062));
  float l2=min(cap2(q,hip-vec3(.09,0,0),vec3(-.11,.5,-step_*.12+.05),.105,.078),cap2(q,vec3(-.11,.5,-step_*.12+.05),vec3(-.12,.08,-step_*.32),.078,.062));
  float boots=min(cap(q,vec3(.12,.05,step_*.30-.03),vec3(.13,.04,step_*.30+.13),.055),cap(q,vec3(-.12,.05,-step_*.32-.03),vec3(-.13,.04,-step_*.32+.13),.055));
  float legs=min(l1,l2);
  if(kind>.5){ // a skirt
    float y=clamp((q.y-.42)/.55,0.,1.);float rr=mix(.235,.15,y);legs=min(legs+.03,max((length(q.xz*vec2(1.,1.15)-vec2(0,-.02))-rr-.012*sin(atan(q.x,q.z)*9.)*(1.-y))*.8,max(.42-q.y,q.y-1.0)));}
  vec3 tq=q;tq.x*=.80;
  float tor=cap2(tq,hip+vec3(0,.02,0),ch,.125,.150);
  float sh=cap(q,ch+vec3(.13,.07,0),ch+vec3(-.13,.07,0),.085);tor=smin(tor,sh,.10);
  vec3 sl=ch+vec3(.20,.08,0),sr=ch+vec3(-.20,.08,0);
  vec3 el=(sl+hl)*.5+vec3(.05,-.07,-.05),er=(sr+hr)*.5+vec3(-.05,-.07,-.05);
  float arms=min(min(cap2(q,sl,el,.068,.056),cap2(q,el,hl,.056,.043)),min(cap2(q,sr,er,.068,.056),cap2(q,er,hr,.056,.043)));
  tor=smin(tor,arms,.05);
  float wr=.008*sin(q.y*38.+q.x*20.)*sin(q.x*31.-q.y*12.);
  vec2 r=vec2(tor-wr-.012,12.);r=U(r,vec2(legs-wr,12.3));r=U(r,vec2(boots,12.6));
  float skin=min(length(q-hl)-.047,length(q-hr)-.047);skin=min(skin,cap(q,nk-vec3(0,.06,0),nk+vec3(0,.05,0),.058));
  vec3 hq=q-hd;skin=min(skin,length(hq*vec3(1.12,.88,1.))-.098);skin=min(skin,length(hq-vec3(0,-.015,.10))-.018);r=U(r,vec2(skin,13.));
  if(kind<.5){float cp=max(length((hq-vec3(0,.045,-.005))*vec3(1.,1.35,.95))-.115,-(hq.y-.03));cp=min(cp,box(hq-vec3(0,.035,.11),vec3(.07,.008,.05)));r=U(r,vec2(cp,12.8));}
  else{float hr2=max(length(hq-vec3(0,.02,-.022))-.112,hq.z-.0-max(hq.y-.055,0.)*2.2);r=U(r,vec2(hr2,12.9));}
  r.x*=hgt/1.72;return r;
}
// open wooden motor boat, bow to +z, waterline at y=0
vec2 boat(vec3 p,float L,float B){
  float bb=box(p-vec3(0,.2,0),vec3(B+.1,1.1,L+.2));if(bb>.8)return vec2(bb-.1,14.);
  float z=p.z/L;float sheer=.42+.42*z*z*(z>0.?1.25:.55);float ay=clamp((p.y+.45)/(sheer+.45),0.,1.);
  float plan=B*(z>0.?1.-pow(max(z,0.),2.4)*mix(1.0,.92,ay):1.-.42*pow(max(-z,0.),2.6));
  float prof=plan*pow(ay,.42);
  float x=abs(p.x);float d=x-prof;float hull=max(max(d*.75,p.y-sheer),abs(p.z)-L);
  float kn=.012*(1.-fract(p.y/.13));
  float inn=max(max((x-plan*pow(clamp((p.y+.30)/(sheer+.30),0.,1.),.5)+.045)*.75,-p.y-.12),abs(p.z)-L+.08);
  hull=max(hull-kn*.6+.006,-inn);
  vec2 r=vec2(hull,p.y<-.12+.0||inn>.03?14.:15.);
  float gw=max(abs(x-plan)-.05,abs(p.y-sheer)-.028);gw=max(gw,abs(p.z)-L);r=U(r,vec2(gw*.8,14.5));
  float th=box(vec3(p.x,p.y-.22,mod(p.z+L*.1,L*.52)-L*.26),vec3(plan-.06,.02,.12));th=max(th,abs(p.z)-L*.78);r=U(r,vec2(th*.8,15.));
  float eng=rbox(p-vec3(0,.16,-L*.12),vec3(.28,.26,.42),.03);r=U(r,vec2(eng,15.5));
  return r;
}
float rope(vec3 p,vec3 a,vec3 b,float sag,float r){float t=clamp(dot(p-a,b-a)/dot(b-a,b-a),0.,1.);vec3 c=mix(a,b,t);c.y-=sag*4.*t*(1.-t);return (length(p-c)-r)*.7;}
float drums(vec3 p){ // a row lashed along the sills, both sides and ends
  float bb=box(p-vec3(0,.1,0),vec3(4.4,.6,3.7));if(bb>.8)return bb-.05;
  vec3 s=vec3(p.x,p.y,abs(p.z)-HZ-.42);float c=clamp(round(s.x/.95),-3.,3.);s.x-=c*.95;s.y-=.12+.05*sin(c*3.+sign(p.z));
  float d=cylX(s,.29-.012*step(.028,abs(abs(s.x)-.16)),.43);
  vec3 e=vec3(abs(p.x)-HX-.42,p.y-.14,p.z);c=clamp(round(e.z/.95),-2.,2.);e.z-=c*.95;
  d=min(d,cylZ(e,.29-.012*step(.028,abs(abs(e.z)-.16)),.43));
  return d;
}
float logs(vec3 p){float d=1e3;vec3 s=vec3(p.x,p.y+.16,abs(p.z)-HZ-.08);d=cylX(s,.14,4.6);s=vec3(abs(p.x)-HX-.06,p.y+.02,p.z);return min(d,cylZ(s,.13,3.9));}
vec3 brickc(vec3 p,vec3 n,out float mort){vec2 u=abs(n.y)>.7?p.xz:abs(n.x)>abs(n.z)?p.zy:p.xy;u/=vec2(.215,.072);float r=floor(u.y);u.x+=.5*mod(r,2.);vec2 f=fract(u);mort=smoothstep(.0,.06,min(f.x,1.-f.x))*smoothstep(0.,.16,min(f.y,1.-f.y));float h=h2(vec2(floor(u.x),r));return mix(vec3(.33,.30,.27),mix(vec3(.30,.10,.06),vec3(.42,.17,.09),h),mort);}
Mat houseMat(float id,vec3 p,vec3 n,vec3 rd){
  Mat m=mat0(vec3(.5),.8);
  if(id<1.5){float g=fbm(p.xy*vec2(1.3,5.)+p.z*3.1,4);float st=smoothstep(.55,.95,vn(vec2(p.x*9.+p.z*9.,p.y*.7)));
    m.col=mix(vec3(.80,.79,.75),vec3(.66,.63,.56),smoothstep(.4,.8,g)*.7+st*.25);
    m.col=mix(m.col,vec3(.40,.36,.30),smoothstep(.72,.9,fbm(p.xy*vec2(6.,22.)+p.z*8.,3))*.6);
    float wy=p.y>2.75?3.72-.76:1.58-.84;float wx=abs(n.z)>.5?(p.y>2.75&&abs(p.x)<1.02?abs(p.x):abs(abs(p.x)-2.05)):abs(abs(p.z)-1.12);
    float run=smoothstep(.55,.25,wx)*smoothstep(-1.1,0.,p.y-wy)*step(p.y,wy)*(.4+.6*vn(vec2((p.x+p.z)*26.,p.y*1.2)));m.col=mix(m.col,vec3(.46,.42,.34),run*.55);
    float br=floor(p.y/.118);m.col*=.90+.13*h2(vec2(br,floor((p.x+p.z)*.45+h1(br)*7.)));
    m.col*=mix(.66,1.,smoothstep(.0,.9,p.y+.3*g));m.rough=.62;}
  else if(id<2.5){m.col=mix(vec3(.018,.058,.036),vec3(.038,.080,.056),fbm(p.xy*6.+p.z*5.,3));m.rough=.45;}
  else if(id<3.5){ // pane: dark room, net curtain at the edge
    vec3 q=p;float a=abs(n.z)>.5?abs(p.x):abs(p.z);float up=p.y>2.75?(p.y-3.72)/.62:(p.y-1.58)/.68;
    float ctr=abs(n.z)>.5?(p.y>2.75&&a<1.02?0.:2.05):(p.y>2.75?1.1:1.15);float u=(a-ctr);
    float cu=smoothstep(.10,.14,abs(u)+.10*up*0.-.10*(1.-abs(up)));cu*=.75+.25*sin(u*110.);
    m.col=mix(vec3(.012,.012,.013),vec3(.42,.41,.38),cu*.8);m.rough=.03;
    m.emit=gLit*(vec3(1.,.60,.24)*mix(1.,.55,cu)*(.8+.2*up));m.f0=.05;}
  else if(id<4.5){m.col=mix(vec3(.045,.045,.05),vec3(.10,.095,.09),fbm(p.xz*5.,4));{float ro=floor((HR-(HR-HE)/HZ*abs(p.z))/.16);m.col*=.72+.5*h2(vec2(p.x/.3+h1(ro)*3.,ro));m.col=mix(m.col,vec3(.13,.12,.08),smoothstep(.55,.8,fbm(p.xz*1.7+9.,4))*.6);}m.rough=.9;}
  else if(id<5.5){float mo;m.col=brickc(p,n,mo);m.col*=mix(.5,1.,smoothstep(8.1,7.4,p.y));if(p.y>7.83)m.col=vec3(.35,.17,.10);}
  else if(id<6.5){m.col=vec3(.23,.026,.017)*(.8+.4*fbm(p.xy*vec2(9.,2.),3));m.rough=.4;}
  else if(id<7.5){float ru=fbm3(p*3.+3.,4);m.col=mix(vec3(.36,.085,.018),vec3(.13,.055,.03),smoothstep(.40,.62,ru));m.rough=.5;}
  else if(id<8.5){m.col=vec3(.42,.35,.24);m.rough=.9;}
  else if(id<9.5){m.col=mix(vec3(.36,.31,.25),vec3(.20,.165,.13),fbm(p.xz*vec2(3.,30.)+p.y*20.,4));m.rough=.85;}
  else if(id<19.5&&id>18.5){m.col=vec3(.05);m.rough=.4;}
  return m;
}
// ---------- sky and sea ----------
float cloudL(vec3 rd,float k,float sc,float lo,float hi,vec2 off){if(rd.y<.01)return 0.;vec2 u=rd.xz/(rd.y+.09)*sc+off;float c=fbm(u+1.5*fbm(u*.6+7.,3),6);return smoothstep(lo,hi,c)*k*smoothstep(.0,.10,rd.y);}
