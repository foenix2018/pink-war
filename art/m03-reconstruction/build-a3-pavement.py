"""Bake the existing Red Line Heat 20 m asphalt scan into one continuous N3 road strip."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

assets=Path(__file__).resolve().parents[2]/'dist/assets'
src=np.asarray(Image.open(assets/'urban/rlh-worn-asphalt-fine.webp').convert('L'),dtype=np.float32)
w,h=512,4096
rng=np.random.default_rng(9073)
Y,X=np.mgrid[:h,:w].astype(np.float32)
x=X/w*16-8
z=Y/h*152.02-129.02
def sample(a,b):
    ix=((a/20%1)*src.shape[1]).astype(int)
    iy=((b/20%1)*src.shape[0]).astype(int)
    return src[iy,ix]
def noise(a,b):
    small=Image.fromarray(np.uint8(rng.random((b,a))*255))
    return np.asarray(small.resize((w,h),Image.Resampling.BICUBIC),np.float32)/255-.50
# Blend offset samples gradually across the road instead of repeating a patch edge.
n=noise(13,79)
blend=np.clip(.5+.32*np.sin((z+17)*.235)+.24*np.sin(x*.71+z*.073)+.24*n,0,1)
a=sample(x+.42,z-2.9)
b=sample(16-x,z+7.86)
g=90+(a*(1-blend)+b*blend-src.mean())*2.7
g+=noise(9,65)*19+n*17+rng.normal(0,2.4,(h,w))
# Irregular wheel polishing; the crown and gutters weather at different rates.
for i,xx in enumerate((-5.1,-3.3,1.9,3.8)):
    offset=.24*np.sin(z*.117+i)+.12*np.cos(z*.27-i)
    g-=9*np.exp(-((x-xx-offset)/(.27+.06*i))**2)*(0.55+.45*np.sin(z*.06+i)**2)
g+=7*np.clip((np.abs(x)-6.8)/1.2,0,1)
# Local resurfacing patches at locations visible on the approach; no raised mesh.
def pixel(xx,zz):return ((xx+8)/16*w,(zz+129.02)/152.02*h)
i=Image.new('L',(w,h)); d=ImageDraw.Draw(i)
for points in [[(3.9,-75.5),(5.4,-74.7),(6.1,-71.7),(5.4,-70.9),(4.5,-71.2),(3.8,-73.3)],
               [(-4.8,-80.2),(-2.2,-79.9),(-2.45,-76.55),(-4.9,-77.05)],
               [(2.8,-94.6),(5.9,-95.0),(6.1,-91.4),(4.4,-90.1),(2.6,-91.0)],
               [(-6.0,-61.2),(-3.1,-60.8),(-2.9,-58.1),(-6.0,-58.3)]]:
    d.polygon([pixel(*p) for p in points],fill=215)
patch=np.asarray(i.filter(ImageFilter.GaussianBlur(1.7)),dtype=np.float32)/255
g-=patch*(12+10*n)
c=Image.new('L',(w,h)); pen=ImageDraw.Draw(c)
for x0,z0,x1,z1 in [(2.65,-71.6,4.6,-75.55),(6.05,-76.6,4.75,-77.12),(-4.1,-76.25,-2.62,-78.3),
                   (5.5,-88.5,6.45,-92.5),(-4.25,-65.8,-3.95,-63.9)]:
    xx,zz=x0,z0; pts=[pixel(xx,zz)]
    for t in np.linspace(.075,1,14):
        xx=x0+t*(x1-x0)+rng.normal(0,.034);zz=z0+t*(z1-z0)+rng.normal(0,.060)
        pts.append(pixel(xx,zz))
    pen.line(pts,fill=37,width=1)
    j=9; px,pz=pts[j]; pen.line([pts[j],(px+5,pz+3),(px+8,pz+6)],fill=31,width=1)
g-=np.asarray(c.filter(ImageFilter.GaussianBlur(.35)),dtype=np.float32)
g=np.clip(g,48,136)
shades=np.stack([g*.972,g,g*1.024],axis=-1).astype('uint8')
out=assets/'m03-reconstruction/a3-goudron-rlh.webp'
Image.fromarray(shades).save(out,quality=78,method=6)
print(out.name,out.stat().st_size)
