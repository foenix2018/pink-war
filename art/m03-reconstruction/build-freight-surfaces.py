"""CC0 quay concrete plus a short continuation of the actual RLH asphalt."""
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
assets=Path(__file__).resolve().parents[2]/'dist/assets'
out=assets/'m03-reconstruction'
rng=np.random.default_rng(31047)
scan=np.asarray(Image.open(assets/'cc0/concrete_floor_diff_512.jpg').convert('L'),dtype=np.float32)
w,h=896,1280
Y,X=np.mgrid[:h,:w].astype(np.float32)
x=X/w*27.51;z=Y/h*49
def n(a,b):
    small=Image.fromarray(np.uint8(rng.random((b,a))*255))
    return np.asarray(small.resize((w,h),Image.Resampling.BICUBIC),np.float32)/255-.50
def sample(a,b):return scan[((b/3.5%1)*512).astype(int),((a/3.5%1)*512).astype(int)]
cloud=n(18,30);grain=n(162,185)
mix=np.clip(.53+.37*np.sin(x*.49+z*.37)+.33*cloud,.07,.93)
g=147+(sample(x,z)*mix+sample(39-x,z+1.12)*(1-mix)-scan.mean())*.75
g+=22*cloud+21*n(11,14)+14*grain+rng.normal(0,2.1,(h,w))
for a,b,dx,dz,amp in [(1.9,5.1,1.3,.77,-14),(3.1,14.4,1.21,.87,-16),(16.4,6.53,2.7,.76,-24),(19.8,29.23,1.35,.8,11),(24,17.15,1.96,1.4,-12),(25,33,1.1,.84,-15)]:
    u=((x-a)/dx)**2+((z-b)/dz)**2+.29*cloud
    g+=amp*np.clip((1.1-u)*1.8,0,1)
for lo,hi,phase in [(0,3.8,.7),(14.445,20.155,1.9),(23.27,27.50,3.05)]:
    mask=(x>=lo)&(x<=hi)
    for k,j in enumerate(np.arange(phase,49,3.35)):
        t=np.abs(z-j+.021*grain)
        g-=42*np.maximum(0,1-t/.051)*mask
        g+=13*np.maximum(0,1-np.abs(z-j-.055)/.03)*mask
        g+=float(rng.uniform(-8,8))*mask*(z>=j)*(z<j+3.35)
        x0=lo+(hi-lo)*(.52+.06*(k%3-1))
        g-=32*np.maximum(0,1-np.abs(x-x0+.018*grain)/.042)*(z>=j)*(z<j+3.35)*mask
cracks=Image.new('L',(w,h));pen=ImageDraw.Draw(cracks)
for a,b,u,v in [(17.31,9.12,-.89,1.22),(1.72,14.5,.71,-.47),(24.83,32.01,.67,1.11),(15.91,22.64,-.71,-.82)]:
    pts=[((a+u*t+rng.normal(0,.026))*w/27.51,(b+v*t+rng.normal(0,.019))*h/49) for t in np.linspace(0,1,18)]
    pen.line(pts,fill=37,width=1)
g-=np.asarray(cracks.filter(ImageFilter.GaussianBlur(.42)),dtype=np.float32)
g=np.clip(g,82,184)
Image.fromarray(np.uint8(np.stack([g*.98,g,g*1.022],-1))).save(out/'gare-quai-joints.webp',quality=84,method=6)
# Use the end of the earlier texture across the entrance joint.
w,h=480,576
Y,X=np.mgrid[:h,:w].astype(np.float32)
x=X/w*13.12-8.59;z=Y/h*17-169.5
src=np.asarray(Image.open(assets/'urban/rlh-worn-asphalt-fine.webp').convert('L'),dtype=np.float32)
prev=np.asarray(Image.open(out/'echangeur-goudron-rlh.webp').convert('RGB'),dtype=np.float32)
g=90+(src[((z/20%1)*1024).astype(int),((x/20%1)*1024).astype(int)]-src.mean())*2.7
g+=20*n(10,12)+13*n(85,125)+rng.normal(0,2.1,(h,w))
g=np.clip(g,48,136)
g=np.stack([g*.972,g,g*1.024],axis=-1)
old=prev[np.clip(((z+163.05)/49.15*prev.shape[0]).astype(int),0,prev.shape[0]-1),
         np.clip(((x+15.64)/23.64*prev.shape[1]).astype(int),0,prev.shape[1]-1)]
blend=np.clip((z+163.05)/2.5,0,1)
Image.fromarray(np.uint8(g*(1-blend[...,None])+old*blend[...,None])).save(out/'gare-goudron-raccord.webp',quality=83,method=6)
