# ciel.py : plafond de smog au-dessus des Bas-Niveaux (équirectangulaire), éclairé d'en dessous par les néons
import numpy as np;from PIL import Image;from scipy.ndimage import map_coordinates,gaussian_filter
W,H=2048,1024;rg=np.random.default_rng(5);N=1024
f=np.fft.fftfreq(N)*N;k=np.hypot(*np.meshgrid(f,f));k[0,0]=1;b=np.real(np.fft.ifft2(np.fft.fft2(rg.normal(size=(N,N)))*k**-1.65));b=(b-b.min())/np.ptp(b)
el=np.radians(np.linspace(90,-90,H))[:,None];lo=np.radians(np.linspace(-180,180,W,endpoint=False))[None]
r=1/np.tan(np.maximum(el,.05));x=r*np.sin(lo);z=-r*np.cos(lo);e=np.degrees(el)
def nuages(s,o): return map_coordinates(b,[(z*s+o)%N,(x*s+o*1.7)%N],order=1,mode='grid-wrap')
n=.62*nuages(70,100)+.28*nuages(190,300)+.10*nuages(520,20);n=np.clip((n-.40)/.26,0,1);n=n*n*(3-2*n);n*=1-np.exp(-np.maximum(e-3,0)/9.)
hor=np.exp(-np.maximum(e,0)/9.);mid=np.exp(-np.maximum(e,0)/40.);c=np.zeros((H,W,3))+np.array([10,10,18.])
c+=mid[...,None]*np.array([13,9,17])+hor[...,None]*np.array([20,11,17])+n[...,None]*(np.array([15,10,17])+mid[...,None]*np.array([20,11,17]))
for a,w,q in((0,34,(30,9,9)),(180,40,(22,16,9)),(100,38,(6,15,24)),(-95,38,(26,8,20))):
    d=(np.degrees(lo)-a+180)%360-180;c+=(np.exp(-(d/w)**2)*np.exp(-np.maximum(e,0)/22.)*(.45+.75*n))[...,None]*np.array(q)
m=c[H//2-2].mean(0);c=np.where(e[...,None]<0,m*.85+(c[H//2-2:H//2-1]-m)*np.exp(e/6.)[...,None],c);print('horizon',m.round())
c+=rg.normal(0,.7,(H,W,1));im=Image.fromarray(np.clip(c,0,255).astype('u1'))
D='../../../dist/assets/m02/';im.save(D+'ciel.webp',quality=90,method=6);im.resize((1024,512),Image.LANCZOS).save(D+'ciel-m.webp',quality=86,method=6);im.resize((1024,512)).save('ciel.png')
