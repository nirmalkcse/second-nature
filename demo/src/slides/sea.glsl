float wh(vec2 p,int o){float a=WAVE,s=0.;vec2 q=p;q*=WFREQ;for(int i=0;i<o;i++){float n=vn(q*vec2(.55,1.)+float(i)*7.3);n=1.-abs(2.*n-1.);s+=a*(n*n*.6+.4*vn(q*1.3+3.));q=RR*q*1.93;a*=.47;}return s;}
vec3 wbump(vec3 p,float far){vec2 e=vec2(.012+far*.0012,0);float h=wh(p.xz,8);vec3 n=vec3(h-wh(p.xz+e.xy,8),e.x,h-wh(p.xz+e.yx,8));n.xz*=WBUMP;return normalize(n);}
Mat sea(vec3 p,vec3 n,vec3 rd,vec3 deep){Mat m=mat0(deep,.045);float t=length(p-CRO);vec3 w=wbump(p,t);m.bump=w-n;m.f0=.02;m.rough=clamp(.04+t*.0009,.04,.22);return m;}
