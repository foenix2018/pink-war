"""Unique court apron, based on the game's existing open-license concrete scans."""
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
assets=Path(__file__).resolve().parents[2]/'dist/assets'
scan=np.asarray(Image.open(assets/'m04/concrete_floor_worn_001_diff_1024.jpg').convert('L'),dtype=np.float32)
w,h=1024,704
rng=np.random.default_rng(41303)
Y,X=np.mgrid[:h,:w].astype(np.float32);x=X/w*23.6;z=Y/h*16
def noise(a,b):
 p=Image.fromarray(np.uint8(rng.random((b,a))*255))
 return np.asarray(p.resize((w,h),Image.Resampling.BICUBIC),np.float32)/255-.50
def sample(a,b):return scan[((b/3.7%1)*scan.shape[0]).astype(int),((a/3.7%1)*scan.shape[1]).astype(int)]
cloud=noise(37,27)
mix=np.clip(.39+.32*np.sin((x+z*.51)*.54)+.36*cloud,.02,.98)
g=136+(sample(x,z)*mix+sample(z+34,x+.9)*(1-mix)-scan.mean())*.79
g+=21*cloud+23*noise(13,11)+22*noise(256,165)
rows=(0,3.79,7.89,12.11,16)
for j,(lo,hi) in enumerate(zip(rows,rows[1:])):
 row=(z>=lo)&(z<hi);seams=np.arange(3.41 if j%2==0 else 1.65,23.60,4.23)
 for a in seams:
  g-=44*np.maximum(0,1-np.abs(x-a)/.059)*row
  g+=12*np.maximum(0,1-np.abs(x-a-.085)/.052)*row
 for a,b in zip([0]+list(seams),list(seams)+[23.61]):
  g+=float(rng.uniform(-7,7))*row*(x>=a)*(x<b)
for a in rows:g-=42*np.maximum(0,1-np.abs(z-a)/.060)
for a in [0,23.59]:g-=36*np.maximum(0,1-np.abs(x-a)/.079)
for a,b,r,d in [(3.2,3.4,1.52,1.29),(11.3,1.6,1.47,1.28),(15.2,12.2,1.71,1.34),(22.1,10.8,1.19,1.56)]:
 g-=15*np.clip(1-((x-a)/r)**2-((z-b)/d)**2+.4*cloud,0,1)
p=Image.new('L',(w,h));d=ImageDraw.Draw(p)
for a,b,c,e in [(3.33,5.8,1.57,-1.43),(10.8,5.1,-.97,.59),(17.4,14.2,1.37,1.02),(20.9,7.62,1.15,.84)]:
 pts=[((a+c*t+rng.normal(0,.039))*w/23.6,(b+e*t+rng.normal(0,.031))*h/16) for t in np.linspace(0,1,16)]
 d.line(pts,fill=37,width=1)
g-=np.asarray(p.filter(ImageFilter.GaussianBlur(.39)),dtype=np.float32)
g=np.clip(g,72,187)
Image.fromarray(np.uint8(np.stack([g*.979,g,g*1.024],-1))).save(assets/'m04bis/parvis-sud-beton.webp',quality=84,method=6)
