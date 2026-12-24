# ciel d'aube : belfast_sunset_puresky (Poly Haven, CC0), tourné pour que le soleil soit dans l'axe de la rue et du toit (vers −z, un peu à gauche)
import os,numpy as np,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from rgbe import lire;from PIL import Image
S=os.path.dirname(os.path.abspath(__file__))+'/';D=os.path.abspath(os.path.dirname(os.path.abspath(__file__))+'/../../../dist/assets/epilogue')+'/'
SOLEIL=np.array([-.26,.15,-.954])
def ecrit(f,a):
    m=a.max(2);e=np.where(m>1e-9,np.floor(np.log2(np.maximum(m,1e-9)))+1,0);q=np.where((m>1e-9)[...,None],a/np.exp2(e)[...,None]*256,0).clip(0,255);o=np.concatenate([q,np.where(m>1e-9,e+128,0)[...,None]],2).astype('u1')
    open(f,'wb').write(b'#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y %d +X %d\n'%a.shape[:2]+o.tobytes())
a=lire(S+'hdr/belfast_4k.hdr');h,w=a.shape[:2];u0=.5+37.6/360;u1=.5+np.arctan2(SOLEIL[2],SOLEIL[0])/(2*np.pi);a=np.roll(a,int(round((u1-u0)*w)),1);print('u',u1)
# sous l'horizon : brume de la ville, pas le miroir d'eau de la photo
el=(90-(np.arange(h)+.5)/h*180)[:,None,None];hz=a[int(h*.470):int(h*.496)].mean(0,keepdims=True);from scipy.ndimage import gaussian_filter1d as gf;hz=np.minimum(gf(hz,w*.055,axis=1,mode='wrap'),gf(hz,w*.02,axis=1,mode='wrap')*1.5);k=np.exp(np.minimum(el,0)/5.);q=np.clip(-el/2.2,0,1);b=np.where(el<0,(a*(1-q)+hz*q)*(.16+.84*k)*np.array([.94,.9,1.0]),a)
ecrit(S+'aube.hdr',b[::2,::2]);print('moy ciel',b[:h//2].mean((0,1)))
def film(x): x=np.clip(x,0,None);return np.clip(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0,1)
def srgb(x): return np.where(x<=.0031308,x*12.92,1.055*np.maximum(x,1e-9)**(1/2.4)-.055)
def grain(x): return x+np.random.default_rng(3).normal(0,.004,x.shape[:2])[...,None]
c=film(b/3.6*np.array([1.05,.97,.98]));g=c.mean(2,keepdims=True);c=np.clip(g+(c-g)*1.22,0,1);im=Image.fromarray((np.clip(grain(srgb(c)),0,1)*255).astype('u1'));im.save(D+'ciel.webp',quality=86,method=6);im.resize((2048,1024),Image.LANCZOS).save(D+'ciel-m.webp',quality=86,method=6)
# une heure plus tôt : même ciel, éteint, bleu, une lisière claire à l'est
lum=b.mean(2,keepdims=True);n=(b*.45+lum*.55)*np.array([.040,.050,.082]);fr=np.exp(-((np.arange(w)/w-u1+.5)%1-.5)**2/(2*.11**2))[None,:,None]*np.exp(-np.abs(el)/6.);n=n+fr*np.array([.17,.085,.085]);ecrit(S+'nuit.hdr',n[::2,::2]);c=film(n*1.5);im=Image.fromarray((np.clip(grain(srgb(c)),0,1)*255).astype('u1'));im.resize((2048,1024),Image.LANCZOS).save(D+'ciel-n.webp',quality=86,method=6);im.resize((1024,512),Image.LANCZOS).save(D+'ciel-n-m.webp',quality=86,method=6)
s=Image.new('RGB',(1600,1600));s.paste(Image.open(D+'ciel-m.webp').resize((1600,800)),(0,0));s.paste(im.resize((1600,800)),(0,800));s.save(S+'ciels2.jpg',quality=86)
