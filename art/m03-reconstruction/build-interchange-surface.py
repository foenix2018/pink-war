"""Continue the existing Red Line Heat asphalt grade through the exchange."""
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
assets=Path(__file__).resolve().parents[2]/'dist/assets'
src=np.asarray(Image.open(assets/'urban/rlh-worn-asphalt-fine.webp').convert('L'),dtype=np.float32)
prev=np.asarray(Image.open(assets/'m03-reconstruction/a3-goudron-rlh.webp').convert('RGB'),dtype=np.float32)
rng=np.random.default_rng(309913)
w,h=896,1536
Y,X=np.mgrid[:h,:w].astype(np.float32)
x=X/w*23.64-15.64
z=Y/h*49.15-163.05
def noise(n,m):
    small=Image.fromarray(np.uint8(rng.random((m,n))*255))
    return np.asarray(small.resize((w,h),Image.Resampling.BICUBIC),np.float32)/255-.50
def sample(a,b):return src[((b/20%1)*src.shape[0]).astype(int),((a/20%1)*src.shape[1]).astype(int)]
cloud=noise(17,34)
n=np.clip(.53+.33*np.sin(z*.183+x*.261)+.18*cloud,.02,.98)
g=90+(sample(x+.42,z-2.9)*(1-n)+sample(17-x,z+7.86)*n-src.mean())*2.7
g+=21*cloud+12*noise(7,15)+rng.normal(0,2.1,(h,w))
g-=8*np.clip((-x-8)/4,0,1)
for xx in (-5.1,-3.3,1.9,3.8):
    g-=7*np.exp(-((x-xx-.18*np.sin(z*.112))/.28)**2)
def pix(xx,zz):return ((xx+15.64)/23.64*w,(zz+163.05)/49.15*h)
patch=Image.new('L',(w,h));pen=ImageDraw.Draw(patch)
for points in [[(-7.3,-127.6),(-5.4,-128.8),(-4.8,-132.3),(-7.2,-132.9)],
               [(2.6,-135.2),(4.9,-134.4),(5.4,-138.8),(3.8,-141.1),(2.2,-139.3)],
               [(-2.2,-153.2),(-.51,-152.4),(1.6,-155.8),(-2.1,-157.4)]]:
    pen.polygon([pix(*p) for p in points],fill=16)
g-=np.asarray(patch.filter(ImageFilter.GaussianBlur(1.7)),dtype=np.float32)
cracks=Image.new('L',(w,h));pen=ImageDraw.Draw(cracks)
for x0,z0,x1,z1 in [(-6.3,-125.0,-5.7,-129.4),(4.0,-132.2,2.6,-137.7),(-1.7,-137.6,.9,-139.8),(1.7,-154.4,3.2,-157.1)]:
    pts=[pix(x0+(x1-x0)*t+rng.normal(0,.039),z0+(z1-z0)*t+rng.normal(0,.044)) for t in np.linspace(0,1,18)]
    pen.line(pts,fill=37,width=1)
g-=np.asarray(cracks.filter(ImageFilter.GaussianBlur(.42)),dtype=np.float32)
g=np.clip(g,48,136)
g=np.stack([g*.972,g,g*1.024],axis=-1)
# Same albedo at the overlap, then a short soft transition along the new strip.
old=prev[np.clip(((z+129.02)/152.02*prev.shape[0]).astype(int),0,prev.shape[0]-1),
         np.clip(((x+8)/16*prev.shape[1]).astype(int),0,prev.shape[1]-1)]
blend=np.clip((z+129.02)/3.2,0,1)*np.clip((x+8.22)/.22,0,1)
a=np.uint8(g*(1-blend[...,None])+old*blend[...,None])
Image.fromarray(a).save(assets/'m03-reconstruction/echangeur-goudron-rlh.webp',quality=82,method=6)
