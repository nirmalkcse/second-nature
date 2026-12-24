#ifndef INDMAX
#define INDMAX 6.
#endif
// needs: vec2 map(vec3) · Mat material(float id,vec3 p,vec3 n,vec3 rd) · vec3 sky(vec3 rd) · constants SUN, SUNC, SUNR · FOG(ro,rd,t,inout T,inout S) · camera
vec3 nrm(vec3 p,float e){vec3 n=vec3(0);for(int i=0;i<4;i++){vec3 k=.5773*(2.*vec3((((i+3)>>1)&1),((i>>1)&1),(i&1))-1.);n+=k*map(p+k*e).x;}return normalize(n);}
float gId;
float march(vec3 ro,vec3 rd,float t,float tmax,int steps){
  gId=-1.;
  for(int i=0;i<steps;i++){vec2 h=map(ro+rd*t);if(h.x<.0004+.00025*t){gId=h.y;return t;}t+=h.x*STEP;if(t>tmax)break;}
  return -1.;
}
float shade(vec3 ro,vec3 rd,float tmax){gSh=1.;float t=.004;for(int i=0;i<SHSTEPS;i++){float h=map(ro+rd*t).x;if(h<.0004+.0001*t){gSh=0.;return 0.;}t+=h*STEP;if(t>tmax)break;}gSh=0.;return 1.;}
mat3 basis(vec3 n){float s=n.z>=0.?1.:-1.,a=-1./(s+n.z),b=n.x*n.y*a;return mat3(vec3(1.+s*n.x*n.x*a,s*b,-s*n.x),vec3(b,s+n.y*n.y*a,-n.y),n);}
vec3 cosine(vec3 n,vec2 u){float r=sqrt(u.x),a=2.*PI*u.y;return normalize(basis(n)*vec3(r*cos(a),r*sin(a),sqrt(max(0.,1.-u.x))));}
vec3 cone(vec3 d,float ang,vec2 u){float c=mix(cos(ang),1.,u.x),s=sqrt(1.-c*c),a=2.*PI*u.y;return normalize(basis(d)*vec3(s*cos(a),s*sin(a),c));}
float ggxD(float nh,float a){float a2=a*a,d=nh*nh*(a2-1.)+1.;return a2/(PI*d*d);}
float smithV(float nl,float nv,float a){float k=a*.5+.0001;return .25/((nl*(1.-k)+k)*(nv*(1.-k)+k));}
vec3 radiance(vec3 ro,vec3 rd){
  vec3 L=vec3(0),T=vec3(1);float t0=.02;bool spec=true,ins=false;
  for(int b=0;b<BOUNCES;b++){
    float t=march(ro,rd,t0,TMAX,b==0?STEPS:STEPS/2);float id=gId;
    vec3 fT=vec3(1),fS=vec3(0);fog(ro,rd,t<0.?TMAX:t,fT,fS);L+=T*fS;T*=fT;
    if(t<0.){vec3 s=sky(rd);if(!spec)s=ins?vec3(0):min(s,vec3(SKYCLAMP));L+=T*s;break;}
    vec3 p=ro+rd*t;float e=max(.0006,.0006*t);vec3 g=nrm(p,e);
    if(dot(g,rd)>0.)g=normalize(g-1.02*dot(g,rd)*rd);
    Mat m=material(id,p,g,rd);
    vec3 n=normalize(g+m.bump);if(dot(n,rd)>-.02)n=normalize(n-(dot(n,rd)+.02)*rd);
    L+=T*m.emit*(b==0||spec?1.:EMITB);
    vec4 r=rnd(),r2=rnd();
    float nv=max(.02,dot(n,-rd));vec3 F0=mix(vec3(m.f0),m.col,m.metal);
    vec3 F=F0+(1.-F0)*pow(1.-nv,5.)*(m.metal>.5?1.:max(0.,1.-m.rough*.8));
    float pS=clamp(max(F.x,max(F.y,F.z)),.0,1.);if(m.metal>.5)pS=1.;else pS=clamp(pS,.05,.95);
    float a=max(m.rough*m.rough,.002);vec3 q=p+g*(.003+.0012*t);
    if(m.glass>.5){ // thin clear pane
      if(r.x<F.x){L+=0.;ro=q;rd=reflect(rd,n);T*=F.x/ max(F.x,1e-4);spec=true;t0=.004;continue;}
      ro=p+rd*GLASSW;T*=m.col;t0=.0;spec=true;continue;
    }
    // sun
    if(SUNC.x+SUNC.y>0.){vec3 l=cone(SUN,SUNR,r2.xy);float nl=dot(n,l),gg=dot(g,l);
      vec3 f=vec3(0);
      if(nl>0.&&gg>0.){vec3 h=normalize(l-rd);float nh=max(dot(n,h),0.),lh=max(dot(l,h),0.);vec3 Fh=F0+(1.-F0)*pow(1.-lh,5.);
        f=(m.metal>.5?vec3(0):m.col/PI*(1.-Fh)*(1.-m.thin))*nl+min(Fh*ggxD(nh,max(a,.004))*smithV(nl,nv,a)*nl,vec3(b==0?60.:4.));
      } else if(m.thin>0.){f=m.col/PI*m.thin*abs(nl);q=p-g*(.003+.0012*t);}
      if(f.x+f.y+f.z>0.){float s=shade(q,l,SHDIST);if(s>0.){vec3 ft=vec3(1),fs=vec3(0);L+=min(T*SUNC*f*s*sunSeen(q),vec3(b==0?1e3:INDMAX));}}
      q=p+g*(.003+.0012*t);
    }
#ifdef PORTAL
    // a window in the wall: light comes through it, so aim at it
    if(m.metal<.5){vec3 PO=PO,PU=PU,PV=PV,PN=PN;float pg=PGAIN;
#ifdef PORTAL2
 if(r.w<.5){PO=PO2;PU=PU2;PV=PV2;PN=PN2;}pg*=2.;
#endif
 vec3 w=PO+PU*(r2.z*2.-1.)+PV*(r2.w*2.-1.),d=w-q;float dd=dot(d,d);vec3 l=d/sqrt(dd);float nl=dot(n,l),cl=abs(dot(l,PN));
      float area=4.*length(PU)*length(PV);
      if(nl>0.&&dot(g,l)>0.&&dot(q-PO,PN)>0.){float s=shade(q,l,sqrt(dd)+.3);if(s>0.)L+=min(T*m.col/PI*(1.-F.x)*nl*cl*area/dd*min(sky(l),vec3(SKYCLAMP))*s*pg,vec3(b==0?1e3:INDMAX));}}
#endif
    if(r.x<pS){ // reflect, by visible roughness
      float ph=2.*PI*r.y,ct=sqrt((1.-r.z)/(1.+(a*a-1.)*r.z)),st=sqrt(max(0.,1.-ct*ct));
      vec3 h=normalize(basis(n)*vec3(st*cos(ph),st*sin(ph),ct));vec3 l=reflect(rd,h);
      if(dot(l,g)<=0.){l=reflect(rd,g);}
      T*=F/pS;rd=l;ro=q;spec=m.rough<.35;
    }else{
      T*=m.col*(1.-F)/(1.-pS);
      if(m.thin>0.&&r.w<m.thin){ro=p-g*(.003+.0012*t);rd=cosine(-n,r.yz);}else{ro=q;rd=cosine(n,r.yz);}
#ifdef PORTAL
      spec=false;ins=dot(p-PO,PN)>0.;
#else
      spec=false;
#endif
    }
    t0=.0;
    if(b>1){float k=clamp(max(T.x,max(T.y,T.z)),.05,1.);vec4 z=rnd();if(z.x>k)break;T/=k;}
  }
  return L;
}
void main(){
  uvec2 px=uvec2(gl_FragCoord.xy);gS=uvec4(px.x,px.y,uint(uSeed),px.x*1973u+px.y*9277u+uint(uSeed)*26699u);rnd();
  vec4 r=rnd(),r2=rnd();
  vec2 j=vec2(r.x+r.y-1.,r.z+r.w-1.)*.75; // tent filter
  vec2 uv=(gl_FragCoord.xy+j-.5*uRes)/uRes.y; // height is 1
  vec3 f=normalize(CTA-CRO),x=normalize(cross(f,vec3(sin(CROLL),cos(CROLL),0))),y=cross(x,f);
  uv*=1.+CDIST*dot(uv,uv);
  vec3 d=normalize(uv.x*x+uv.y*y+CFL*f);
  float A=2.*PI*r2.x,R=sqrt(r2.y)*CAPR;vec3 ap=(x*cos(A)+y*sin(A))*R;
  vec3 fp=CRO+d*(CFD/dot(d,f)),ro=CRO+ap;vec3 rd=normalize(fp-ro);
  vec3 c=radiance(ro,rd);
  if(!(c.x>=0.&&c.y>=0.&&c.z>=0.&&c.x+c.y+c.z<1e4))c=vec3(0);
  outC=vec4(min(c,vec3(FIRE)),1);
}
