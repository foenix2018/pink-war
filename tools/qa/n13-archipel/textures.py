"""Textures procédurales du bassin de Vesper. numpy/scipy/pillow."""
from pathlib import Path
import numpy as np
from scipy.ndimage import map_coordinates, gaussian_filter
from PIL import Image
root=Path(__file__).resolve().parents[3]/'dist/assets/m13/archipel'
root.mkdir(exist_ok=True,parents=True)
rng=np.random.default_rng(13284)
def domain(w,h):
 global x,y
 y,x=np.mgrid[0:h,0:w].astype(np.float32);x/=w;y/=h
def noise(n,m=None,u=None,v=None):
 m=m or n
 return map_coordinates(rng.normal(size=(m,n)).astype(np.float32),[(y if v is None else v)*m,(x if u is None else u)*n],order=3,mode='grid-wrap')
def rgb(v):return np.array(v,dtype='f')
def save(n,p):Image.fromarray(np.uint8(np.clip(p,0,255))).save(root/(n+'.webp'),quality=92)
def stack(a):return a[:,:,None]
domain(1024,1024)
u=x+.019*noise(7)+.004*noise(30);v=y+.033*noise(6)+.012*noise(16)+.002*noise(68)
sea=sum(noise(i,i*2,u,v)*s for i,s in [(8,.40),(16,.36),(35,.32),(84,.29),(150,.25),(270,.14),(490,.07)])
dx,dy=np.gradient(sea)
sheen=np.maximum(0,(dx+.38*dy)-.14)**1.85
deep=rgb([13,39,58])+stack(sea)*rgb([5,9,10])+stack(sheen)*rgb([165,185,208])
foam=np.clip((sea-1.42)*2.1,0,1)*np.clip(.6+noise(24),0,1)
save('houle',deep+stack(foam)*rgb([60,77,83]))
norm=np.stack([-dy,-dx,np.ones_like(x)*.63],2);norm/=np.linalg.norm(norm,axis=2,keepdims=True)
save('rides',127.5+127.5*norm)
domain(512,128)
f=noise(12,3)*.06+noise(33,6)*.04+noise(78,14)*.034+noise(198,53)*.028
d=y+f;alpha=np.exp(-((d-.30)/.17)**2)*.74+np.exp(-((d-.63)/.25)**2)*.27
alpha*=np.clip(.7+f*4+.4*noise(96,17)+.25*noise(299,66),0,1)*np.clip(10*np.minimum(y,1-y),0,1)
save('embruns',np.dstack([np.zeros_like(x)+c for c in [175,213,225]]+[alpha*255]))
domain(2048,1024)
# Equirectangular cloud strata wrapping around the horizon
f=noise(7,11)*.4+noise(21,32)*.36+noise(48,75)*.22+noise(101,159)*.12+noise(214,336)*.07+noise(425,666)*.045
h=(.5-y);glow=(.6+.4*np.cos(2*np.pi*(x-.18)))**3
t=np.exp(-abs(h-.014+f*.02)*15)
sky=rgb([22,32,63])+stack(t)*rgb([87,73,71])+stack(glow*t)*rgb([133,50,21])
cloud=np.clip(1.7*f+.42,0,1)
sky=sky*(1-stack(cloud)*.68)+stack(cloud)*rgb([26,32,53])+stack(t*np.maximum(0,1-abs(f+.18)*5)*glow)*rgb([77,16,24])
save('vesper',sky)
