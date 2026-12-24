# linear light in, a 1968 colour slide out
import sys, json, numpy as np
from PIL import Image
Y=np.array([.2126,.7152,.0722])
def load(n):
    w,h=json.load(open(f'out/{n}.json')); return np.fromfile(f'out/{n}.bin',np.float32).reshape(h,w,3).astype(np.float64)
def blur(a,s):
    if s<=0: return a
    h,w=a.shape[:2]; p=int(min(max(4*s,4),min(h,w)-1)); b=np.pad(a,((p,p),(p,p),(0,0)),'reflect'); H,W=b.shape[:2]
    fy=np.fft.fftfreq(H)[:,None]; fx=np.fft.rfftfreq(W)[None]; k=np.exp(-2*(np.pi*s)**2*(fx*fx+fy*fy))[...,None]
    return np.fft.irfft2(np.fft.rfft2(b,axes=(0,1))*k,s=(H,W),axes=(0,1))[p:-p,p:-p]
def curve(x,toe,gam,sho,dmax):
    # log exposure to transmission, like a reversal film: long toe in the shadows, quick shoulder in the lights
    e=np.log10(np.maximum(x,1e-6)/.18)*gam; k=sho
    t=1/(1+np.exp(-(e*2.55+k)))**toe
    return dmax+(1-dmax)*t
def film(n,ev=0.,wb=(1,1,1),sat=1.18,gam=(1.42,1.40,1.36),fade=0.,hal=.055,vig=.30,soft=.6,cross=1.,flare=.004,auto=True,burn=None,dirt=1,denoise=0):
    a=load(n); h,w=a.shape[:2]; s=w/1500
    if denoise:
        # clear fireflies only: a pixel far above the median of its neighbours
        st=np.stack([np.roll(np.roll(a,i,0),j,1) for i in(-1,0,1) for j in(-1,0,1)]); md=np.median(st,0); l=a@Y; ml=md@Y; m=l>ml*2.2+.02; a[m]=md[m]
    if auto: a=a*(.18/np.exp(np.mean(np.log(np.maximum(a@Y,1e-4)))))
    a=a*2**ev*np.array(wb)
    y,x=np.mgrid[0:h,0:w]; r2=(((x-w/2)/(w/2))**2+((y-h/2)/(w/2))**2)/1.44
    a=a*(1-vig*r2[...,None]*1.15)**2
    # an old triplet: sharp in the middle, soft at the corners, a veil of flare
    b0=blur(a,soft*s); b1=blur(a,(soft+1.7)*s); k=np.clip(r2*1.5-.35,0,1)[...,None]; a=b0*(1-k)+b1*k
    a=a+flare*a.mean((0,1))+.018*blur(a,24*s)-.018*a
    # light that goes through the film and comes back red
    over=np.maximum(a-1.1,0); over=np.minimum(over,8); a=a+hal*blur(over,7*s)*np.array([1.,.30,.07])+hal*.35*blur(over,26*s)*np.array([1.,.25,.05])
    # lateral colour, a fraction of a pixel
    # dyes leak into each other, then the film's own contrast
    M=np.array([[1+.16*cross,-.12*cross,-.04*cross],[-.05*cross,1+.10*cross,-.05*cross],[-.02*cross,-.12*cross,1+.14*cross]])
    l=(a@Y)[...,None]; a=np.maximum(l+(a-l)*sat,1e-5); a=np.maximum(a@M.T,1e-5)
    out=np.stack([curve(a[...,0],1.18,gam[0],.86,.006),curve(a[...,1],1.22,gam[1],.86,.0065),curve(a[...,2],1.20,gam[2],.84,.010)],-1)
    # sixty years in a box: cyan goes first
    if fade: out=out*(1-fade*np.array([.0,.10,.13]))+fade*np.array([.035,.012,.014])
    out=out*np.array([1.,.985,.94])
    if burn is not None: out=burn(out,x/w,y/h)
    return np.clip(out,0,1)
def save(o,f,size=None):
    s=np.where(o<=.0031308,o*12.92,1.055*np.maximum(o,1e-9)**(1/2.4)-.055); s=s*255+np.random.default_rng(1).random(s.shape)-.5
    im=Image.fromarray(np.clip(np.round(s),0,255).astype(np.uint8))
    if size: im=im.resize(size,Image.LANCZOS)
    im.save(f)
if __name__=='__main__':
    import looks
    for n in sys.argv[1].split(','): save(film(n,**looks.L.get(n,{})),f'out/{n}.png')
