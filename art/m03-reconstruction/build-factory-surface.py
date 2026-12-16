"""Unique N3 factory floor; local CC0 concrete scan with authored wear."""
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
assets=Path(__file__).resolve().parents[2]/'dist/assets'
scan=np.asarray(Image.open(assets/'cc0/concrete_floor_diff_512.jpg').convert('L'),dtype=np.float32)
w,h=1152,480
rng=np.random.default_rng(30883)
Y,X=np.mgrid[:h,:w].astype(np.float32)
x=X/w*36.16;z=Y/h*12.12
def n(a,b):
    small=Image.fromarray(np.uint8(rng.random((b,a))*255))
    return np.asarray(small.resize((w,h),Image.Resampling.BICUBIC),np.float32)/255-.50
cloud=n(24,12);grain=n(214,88)
def sample(x,z):return scan[((z/3.5%1)*512).astype(int),((x/3.5%1)*512).astype(int)]
mix=np.clip(.53+.37*np.sin(x*.49+z*.37)+.33*cloud,.07,.93)
g=141+(sample(x,z)*mix+sample(39-x,z+1.12)*(1-mix)-scan.mean())*.92
g+=22*cloud+25*n(11,6)+14*grain+rng.normal(0,2.1,(h,w))
# Wear darkens selectively under machinery; varied patches are never tiling repeats.
for a,b,dx,dz,amp in [(5.9,5.1,1.67,.77,-14),(9.7,4.0,2.21,1.27,-16),(16.4,6.53,2.7,.76,-24),(19.8,9.23,1.35,.8,11),(27.0,7.15,1.96,1.4,-12),(33.2,8.0,1.1,.84,-15)]:
    u=((x-a)/dx)**2+((z-b)/dz)**2+.29*cloud
    g+=amp*np.clip((1.1-u)*1.8,0,1)
edges=(0,2.67,6.2,9.61,12.12)
for j,(lo,hi) in enumerate(zip(edges,edges[1:])):
    region=(z>=lo)&(z<hi)
    seams=([3.8,8.31,13.20,17.92,23.01,27.18,31.22] if j%2==0 else [2.83,6.89,11.67,16.55,20.78,25.9,30.5,34.3])
    for xx in seams:
        t=np.abs(x-xx+grain*.027)
        g-=43*np.maximum(0,1-t/.049)*region
        g+=13*np.maximum(0,1-np.abs(x-xx-.057)/.034)*region
    for a,b in zip([0]+seams,seams+[36.17]):
        g+=float(rng.uniform(-7,7))*region*(x>=a)*(x<b)
for zz in edges[1:-1]:
    g-=39*np.maximum(0,1-np.abs(z-zz+.017*grain)/.05)
    g+=10*np.maximum(0,1-np.abs(z-zz-.051)/.029)
overlay=Image.new('L',(w,h));pen=ImageDraw.Draw(overlay)
for a,b,u,v in [(3.27,8.35,1.2,-.6),(10.1,9.32,-1.05,-.56),(17.47,6.49,-1.1,.81),(29.2,9.13,-1.25,1.17),(34.5,7.56,-.92,1.33)]:
    pts=[((a+u*t+rng.normal(0,.026))*w/36.16,(b+v*t+rng.normal(0,.019))*h/12.12) for t in np.linspace(0,1,14)]
    pen.line(pts,fill=43,width=1)
g-=np.asarray(overlay.filter(ImageFilter.GaussianBlur(.42)),dtype=np.float32)
g=np.clip(g,77,184)
Image.fromarray(np.uint8(np.stack([g*.982,g,g*1.024],-1))).save(assets/'m03-reconstruction/usine-dalle-grise.webp',quality=83,method=6)
