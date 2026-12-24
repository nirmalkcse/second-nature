// needs float H(vec2) and float turf(vec2): 1 grass, 0 bare
float blades(vec3 p,float g,float cell,float ht){ // bent blades, two by two cells round the point
  float y=p.y-g;if(y>ht*1.15)return y-ht*1.02;float d=1e3;vec2 c0=floor(p.xz/cell-.5);
  for(int i=0;i<4;i++){vec2 c=c0+vec2(i&1,i>>1);float a=h2(c+.5),b=h2(c+91.5),e=h2(c+37.5);
    float tf=turf((c+.5)*cell);float hh=ht*(.45+.6*a)*tf*(.55+.75*vn(c*cell*1.3));if(hh<.02)continue;
    vec2 o=(c+.5+(vec2(b,e)-.5)*.7)*cell;float k=clamp(y/hh,0.,1.);vec2 bend=(vec2(cos(e*6.28),sin(e*6.28))*.45+vec2(.5,.18))*hh*.75*k*k;
    vec2 q=p.xz-o-bend;float w=cell*.12*(1.-k*k)+.0008;float dd=length(vec2(length(q)-w*0.,max(y-hh,0.)))-w;d=min(d,dd);}
  return min(d*.62,cell*.35);
}
vec2 land(vec3 p,float o,float ht){float g=H(p.xz);float d=(p.y-g)*.62;vec2 r=vec2(d,10.);
  if(ht>0.){float t=length(p-CRO);if(t<GRASSD&&p.y-g<ht*1.6&&p.y-g>-.05){float b=blades(p,g,.034+.0011*t,ht);r=U(r,vec2(b,10.5));}else if(t<GRASSD+1.)r.x=min(r.x,max((p.y-g-ht*1.4)*.62,.02));}
  return r;}
vec3 grassCol(vec2 u){float a=fbm(u*.35+4.,4),b=fbm(u*2.3,4);vec3 c=mix(vec3(.034,.052,.013),vec3(.125,.100,.036),smoothstep(.34,.66,a));return mix(c,vec3(.056,.066,.017),b*.7)*(.75+.5*fbm(u*11.,3));}
vec3 rockCol(vec3 p){float a=fbm3(p*.8,5),b=fbm3(p*vec3(3.,9.,3.)+4.,4);vec3 c=mix(vec3(.105,.098,.092),vec3(.24,.22,.20),a);c=mix(c,vec3(.10,.085,.075),smoothstep(.5,.75,b));c=mix(c,vec3(.36,.30,.12),smoothstep(.62,.74,fbm3(p*2.3+9.,4))*.6);return c;}
Mat landMat(float id,vec3 p,vec3 n,vec3 rd){
  Mat m=mat0(vec3(.2),.95);float tf=turf(p.xz);
  if(id>10.3){m.col=grassCol(p.xz)*1.35*mix(.45,1.2,clamp((p.y-H(p.xz))*7.,0.,1.));m.col=mix(m.col,vec3(.36,.29,.12),step(.80,h2(p.xz*40.))*.6);m.thin=.35;m.rough=.55;return m;}
  float steep=smoothstep(.80,.62,n.y);vec3 g=grassCol(p.xz);
  vec3 bare=mix(vec3(.12,.090,.062),vec3(.21,.175,.13),fbm(p.xz*3.,5));bare*=.7+.6*vn(p.xz*31.);
  m.col=mix(bare,g,tf);m.col=mix(m.col,rockCol(p),steep);
  vec2 e=vec2(.02+.0008*length(p-CRO),0);float s=mix(.9,.35,tf)*(e.x);float f=fbm(p.xz*9./(1.+e.x*8.),4);m.bump=vec3(f-fbm((p.xz+e.xy)*9./(1.+e.x*8.),4),0.,f-fbm((p.xz+e.yx)*9./(1.+e.x*8.),4))*s/e.x*.10;
  return m;}
// a plain house for the distance: windows are painted on
vec2 hut(vec3 p,vec3 b,float rise,float id){float bb=box(p-vec3(0,(b.y+rise)*.5,0),vec3(b.x+.3,(b.y+rise)*.5+.3,b.z+.3));if(bb>2.)return vec2(bb-.4,id);
  vec3 s=abs(p);s.y=p.y;float L=length(vec2(b.z,rise));float rd=(s.y-(b.y+rise-rise/b.z*s.z))*b.z/L;
  vec2 r=vec2(max(max(s.x-b.x,s.z-b.z),max(rd+.05,-s.y-3.)),id);r=U(r,vec2(max(max(abs(rd)-.05,s.x-b.x-.2),s.z-b.z-.25),id+.4));
  r=U(r,vec2(box(p-vec3(b.x*.3,b.y+rise+.3,0.),vec3(.24,.6,.24)),id+.5));return r;}
Mat hutMat(float id,vec3 p,vec3 n,vec3 b,vec3 wall,vec3 trim){Mat m=mat0(wall,.7);float f=fract(id);
  if(f>.45){m.col=vec3(.30,.12,.07);return m;}if(f>.35){m.col=vec3(.055,.052,.052)*(.8+.5*vn(p.xz*4.));m.rough=.9;return m;}
  vec2 u=abs(n.z)>.5?p.xy:p.zy;float w=abs(n.z)>.5?b.x:b.z;float a=abs(u.x)-w*.58,y=u.y>b.y*.52?(u.y-b.y*.74):(u.y-b.y*.30);
  if(abs(n.z)>.5&&b.x>2.5&&abs(u.x)<.46&&u.y<2.05&&u.y>0.){m.col=trim*.8;return m;}
  vec2 o=abs(vec2(a,y))-vec2(.38,b.y*.12);float in2=max(o.x,o.y);if(n.y<.4&&u.y<b.y){if(in2<0.){m.col=vec3(.02,.022,.025);m.rough=.06;m.f0=.05;if(abs(a)<.025||abs(y)<.03)m.col=trim;}else if(in2<.11)m.col=trim;}
  if(w-abs(u.x)<.13)m.col=trim;m.col*=.80+.20*step(.18,fract(p.y/.14))+.5*(fbm(u*vec2(1.6,.8)+b.x*id,4)-.5);m.col*=mix(.7,1.,smoothstep(-.2,.8,p.y));return m;}
