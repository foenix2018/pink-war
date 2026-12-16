"""Unique JANUS arrival platform, from its existing bundled concrete scan."""
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
assets=Path(__file__).resolve().parents[2]/'dist/assets'
scan=np.asarray(Image.open(assets/'m04/concrete_floor_worn_001_diff_1024.jpg').convert('L'),dtype=np.float32)
w,h=1280,608
rng=np.random.default_rng(41130)
Y,X=np.mgrid[:h,:w].astype(np.float32)
x=X/w*48;z=Y/h*22
def n(a,b):
 img=Image.fromarray(np.uint8(rng.random((b,a))*255))
 return np.asarray(img.resize((w,h),Image.Resampling.BICUBIC),np.float32)/255-.50
def sample(a,b):return scan[((b/3.6%1)*scan.shape[0]).astype(int),((a/3.6%1)*scan.shape[1]).astype(int)]
cloud=n(24,16)
blend=np.clip(.53+.33*np.sin(x*.32+z*.48)+.32*cloud,.02,.98)
g=154+(sample(x,z)*blend+sample(50-x,z+.8)*(1-blend)-scan.mean())*.76
g+=21*cloud+21*n(11,7)+13*n(260,123)
zs=(0,3.8,8.64,13.43,18.48,22)
for j,(lo,hi) in enumerate(zip(zs,zs[1:])):
 row=(z>=lo)&(z<hi)
 a0=2.1 if j%2 else 4.1
 seams=np.arange(a0,48,4.76)
 for a in seams:
  g-=38*np.maximum(0,1-np.abs(x-a)/.062)*row
  g+=13*np.maximum(0,1-np.abs(x-a-.07)/.044)*row
 for a,b in zip([0]+list(seams),list(seams)+[48.01]):
  g+=float(rng.uniform(-7,7))*row*(x>=a)*(x<b)
for zz in zs[1:-1]:
 g-=44*np.maximum(0,1-np.abs(z-zz)/.065)
for x0,z0,a,b in [(4.91,8.45,1.52,1.32),(11.79,18.65,2.38,.85),(26.42,3.93,1.65,2.04),(43.48,5.58,2.68,.82),(38.9,14.18,3.13,1.12)]:
  g-=16*np.clip(1-((x-x0)/a)**2-((z-z0)/b)**2+.3*cloud,0,1)
p=Image.new('L',(w,h));d=ImageDraw.Draw(p)
for a,b,c,e in [(6.33,10.8,1.57,-1.43),(13.8,5.1,-.97,.59),(17.4,14.2,1.37,1.02),(37.9,13.62,-1.91,.73),(42.1,7.99,1.01,1.63)]:
 pts=[((a+c*t+rng.normal(0,.039))*w/48,(b+e*t+rng.normal(0,.031))*h/22) for t in np.linspace(0,1,16)]
 d.line(pts,fill=37,width=1)
g-=np.asarray(p.filter(ImageFilter.GaussianBlur(.38)),dtype=np.float32)
g=np.clip(g,85,191)
Image.fromarray(np.uint8(np.stack([g*.979,g,g*1.022],-1))).save(assets/'m04bis/quai-dalles-jointes.webp',quality=84,method=6)
