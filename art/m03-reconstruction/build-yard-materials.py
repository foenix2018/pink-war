"""Reproducible, tile-free court floor and neutral material variants."""
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw,ImageFilter

ROOT=Path(__file__).resolve().parents[2]/'dist/assets'
OUT=ROOT/'m03-reconstruction'
rng=np.random.default_rng(3135)
w,h=1152,576
Y,X=np.mgrid[0:h,0:w].astype(np.float32)
x=X/w*23.93
z=Y/h*11.87
def noise(n,m):
    src=Image.fromarray(np.uint8(rng.random((m,n))*255))
    return np.asarray(src.resize((w,h),Image.Resampling.BICUBIC),np.float32)/255-.50
cloud=noise(12,7);micro=noise(196,102);large=noise(5,3)
g=147+cloud*22+large*20+micro*13+rng.normal(0,2.4,(h,w))
for a,b,c,d,delta in [(3.1,2.1,1.10,.66,-12),(6.1,7.1,1.43,1.15,13),(10.1,4.7,1.18,.56,-8),(15.4,8.35,1.39,.69,9),(20.2,3.8,1.65,1.06,-10)]:
    dx=(x-a)/c;dz=(z-b)/d
    u=dx*dx+dz*dz+.34*cloud+.19*micro
    g+=delta*np.minimum(1,np.maximum(0,(1.02-u)*2.3))
# Unsynchronised slab bays, worn soft edges rather than a decorative grid.
Z=[0,3.13,7.75,11.87]
xs=[[3.21,7.85,13.43,19.12],[4.32,10.06,15.23,20.36],[3.58,8.87,14.05,19.24]]
for i,ab in enumerate(xs):
    a,b=Z[i:i+2]
    region=(z>=a)&(z<b)
    for k,j in enumerate([0]+ab+[23.93]):
        if k<len(ab)+1:g+=(float(rng.uniform(-7,8)))*((x>=j)&(x<([0]+ab+[23.93])[k+1])&region)
        if k in range(1,len(ab)+1):
            t=np.abs(x-j+.025*cloud)
            g-=36*np.maximum(0,1-t/.048)*region
            g+=11*np.maximum(0,1-np.abs(x-j-.055)/.026)*region
for j in Z[1:-1]:
    g-=39*np.maximum(0,1-np.abs(z-j+.019*cloud)/.048)
    g+=9*np.maximum(0,1-np.abs(z-j-.051)/.029)
# Small irregular repairs across two spots only. No high-contrast white aggregate.
repair=Image.new('L',(w,h))
pen=ImageDraw.Draw(repair)
for a,b,seed in [(6.25,8.0,12),(15.9,4.15,31),(10.8,2.55,9)]:
    q=np.random.default_rng(seed)
    lines=[(int((a+t)*w/23.93),int((b+t*.6+q.normal(0,.026))*h/11.87)) for t in np.linspace(0,.42,7)]
    pen.line(lines,fill=45,width=1)
g-=np.asarray(repair.filter(ImageFilter.GaussianBlur(.52)))
g=np.clip(g,82,184)
floor=np.stack([g*.979,g,g*1.019],axis=-1).astype('uint8')
Image.fromarray(floor).save(OUT/'cour-dalle-grise.webp',quality=84,method=6)

for filename,source,center,strength in [
    ('cour-beton-coffre.webp','vesper-concrete_diff_512.jpg',191,.79),
    ('cour-tole-usee.webp','rusty_painted_metal_diff_512.jpg',183,.91),
]:
    a=np.asarray(Image.open(ROOT/'cc0'/source).convert('L'),dtype=np.float32)
    a=np.clip(center+(a-a.mean())*strength,91,229)
    Image.fromarray(a.astype('uint8')).save(OUT/filename,quality=82,method=6)
