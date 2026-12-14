"""Offline material bake: centre of the landing court, concrete scan already licensed in dist/assets/cc0."""
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
N=1024
rng=np.random.default_rng(70756)
root=Path('dist/assets')
photo=np.asarray(Image.open(root/'cc0/concrete_floor_diff_512.jpg').convert('L').resize((N,N)),dtype='float32')
def noise(s):
 a=Image.fromarray(np.uint8(rng.random((s,s))*255)).resize((N,N),Image.Resampling.BICUBIC)
 return (np.asarray(a,dtype='float32')-127.5)/127.5
Y,X=np.mgrid[0:N,0:N].astype('float32');x=(X/N-.5)*16;z=(Y/N-.5)*16
n0,n1,n2,n3,crazing=[noise(k) for k in (6,17,48,207,96)]
sand=rng.normal(0,1.85,(N,N))
wet=np.maximum(0,(n0*.68+n1*.32-.19))*(.5+.7*((z+8)/16))
v=114+(photo-photo.mean())*.76+n0*10+n1*6+n2*9+n3*6+sand-wet*19
# Broad irregular construction joints, staggered rather than an identical checker.
j=(np.abs(z+2.55)<.027)|(np.abs(z-2.85)<.024)
j|=(np.abs(x+1.79)<.024)&(z<-2.55)
j|=(np.abs(x-2.38)<.020)&(z>=-2.55)&(z<2.85)
j|=(np.abs(x+.71)<.029)&(z>=2.85)
v-=j*(25+4*n3)
stress=Image.new('L',(N,N));d=ImageDraw.Draw(stress)
def line(pts,weight):
 d.line([((a/16+.5)*N,(b/16+.5)*N) for a,b in pts],fill=167,width=weight)
line([(-7.6,4.6),(-6.9,4.36),(-6.3,4.5),(-5.71,4.11),(-5.03,4.17),(-4.52,3.98),(-3.87,4.05)],2)
line([(-6.3,4.5),(-6.08,4.88),(-5.72,5.08),(-5.45,5.53)],1)
line([(2.38,-1.7),(2.62,-1.4),(2.92,-1.50),(3.3,-1.12),(3.69,-1.21)],1)
line([(.94,-6.8),(1.2,-6.26),(1.84,-5.95),(2.05,-5.33),(2.58,-5.57),(2.91,-4.98)],1)
v-=np.asarray(stress.filter(ImageFilter.GaussianBlur(.34)),dtype='float32')*.24
rgb=np.dstack((v*.96,v*.98,v*1.03))
# Scuffed paint on the real surface; no raised letters, no bright artificial glow.
xx=x+n2*.019;zz=z+n2*.019
H=((((abs(xx+2.5)<.46)|(abs(xx-2.5)<.46))&(abs(zz)<2.95))|((abs(xx)<2.23)&(abs(zz)<.44)))
corner=np.zeros((N,N),dtype=bool)
for a in [-1,1]:
 for b in [-1,1]:
  along=6.75-a*xx;across=6.60-b*zz
  corner|=((abs(along)<.13)&(across>-.1)&(across<1.78))|((abs(across)<.13)&(along>-.1)&(along<1.78))
wear=np.clip(.86+n1*.21+n2*.22+n3*.18-(abs(crazing)>.68)*.53-wet*.30,0,1)
wear*=np.where(j,.16,1)
for mask,col in [(H,np.array([211.,211.,190.])),(corner,np.array([197.,158.,57.]))]:
 w=(mask*wear)[:,:,None]; rgb=rgb*(1-w)+(col+n2[:,:,None]*8)*w
path=root/'m07-cour';path.mkdir(exist_ok=True)
Image.fromarray(np.uint8(np.clip(rgb,0,255))).save(path/'dalle-veille.webp',quality=84,method=6)
# Rebalance the original tan scan into the cooler gray used by the same outdoor pour.
a=np.asarray(Image.open(root/'cc0/concrete_floor_diff_512.jpg').convert('L'),dtype='float32')
g=122+(a-a.mean())*.88
Image.fromarray(np.uint8(np.clip(np.dstack((g*.978,g,g*1.013)),0,255))).save(path/'cour-gris.webp',quality=84,method=6)
