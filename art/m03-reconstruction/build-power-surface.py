"""Unique grey concrete yard treatment from the shipped CC0 Concrete Floor scan."""
from pathlib import Path
import numpy as np
from PIL import Image,ImageFilter,ImageDraw
assets=Path(__file__).resolve().parents[2]/'dist/assets'
scan=np.asarray(Image.open(assets/'cc0/concrete_floor_diff_512.jpg').convert('L'),dtype=np.float32)
w,h=896,704
rng=np.random.default_rng(30717)
Y,X=np.mgrid[:h,:w].astype(np.float32)
x=X/w*15.10
z=Y/h*12.25
def n(a,b):
    m=Image.fromarray(np.uint8(rng.random((b,a))*255))
    return np.asarray(m.resize((w,h),Image.Resampling.BICUBIC),np.float32)/255-.50
cloud=n(18,15)
broad=n(8,6)
grain=n(190,138)
def sample(x,z):return scan[((z/3.2%1)*512).astype(int),((x/3.2%1)*512).astype(int)]
mix=np.clip(.48+.6*cloud+.35*np.sin(z*1.14+x*.42),.08,.92)
g=142+(sample(x,z)*mix+sample(17-x,z+.91)*(1-mix)-scan.mean())*.74
g+=22*cloud+26*broad+13*grain+rng.normal(0,1.9,(h,w))
for a,b,dx,dz,amp in [(1.2,2.1,1.21,.95,-21),(4.94,6.34,1.4,1.03,-22),(10.7,7.53,1.0,1.28,-17),(12.48,4.35,1.84,.92,12)]:
    u=((x-a)/dx)**2+((z-b)/dz)**2+.29*cloud
    g+=amp*np.clip((1.1-u)*1.8,0,1)
edges=(0,2.80,6.65,10.26,12.25)
for j,(lo,hi) in enumerate(zip(edges,edges[1:])):
    region=(z>=lo)&(z<hi)
    seams=([3.72,7.45,11.38] if j%2==0 else [2.26,5.94,9.86,13.43])
    for xx in seams:
        t=np.abs(x-xx+grain*.027)
        g-=38*np.maximum(0,1-t/.042)*region
        g+=13*np.maximum(0,1-np.abs(x-xx-.046)/.033)*region
    for a,b in zip([0]+seams,seams+[15.11]):
        g+=float(rng.uniform(-7,7))*region*(x>=a)*(x<b)
for zz in edges[1:-1]:
    g-=39*np.maximum(0,1-np.abs(z-zz+.017*grain)/.043)
    g+=10*np.maximum(0,1-np.abs(z-zz-.051)/.029)
overlay=Image.new('L',(w,h))
pen=ImageDraw.Draw(overlay)
for a,b,u,v in [(11.85,4.12,-.57,.82),(13.50,4.86,-1.05,-.51),(6.47,5.17,-.42,1.22),(8.88,2.17,.82,.39)]:
    pts=[((a+u*t+rng.normal(0,.026))*w/15.1,(b+v*t+rng.normal(0,.019))*h/12.25) for t in np.linspace(0,1,14)]
    pen.line(pts,fill=37,width=1)
g-=np.asarray(overlay.filter(ImageFilter.GaussianBlur(.42)),dtype=np.float32)
g=np.clip(g,82,184)
Image.fromarray(np.uint8(np.stack([g*.979,g,g*1.023],-1))).save(assets/'m03-reconstruction/poste-dalle-grise.webp',quality=84,method=6)
