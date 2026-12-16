"""Unique lateral maintenance pad, from the bundled Concrete Floor CC0 scan."""
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
assets=Path(__file__).resolve().parents[2]/'dist/assets'
scan=np.asarray(Image.open(assets/'cc0/concrete_floor_diff_512.jpg').convert('L'),dtype=np.float32)
w,h=608,608
rng=np.random.default_rng(30909)
Y,X=np.mgrid[:h,:w].astype(np.float32)
x=X/w*13.93;z=Y/h*13.67
def noise(n,m):
 a=Image.fromarray(np.uint8(rng.random((m,n))*255))
 return np.asarray(a.resize((w,h),Image.Resampling.BICUBIC),np.float32)/255-.50
def sample(a,b):return scan[((b/3.6%1)*512).astype(int),((a/3.6%1)*512).astype(int)]
cloud=noise(12,13)
u=np.clip(.54+.3*np.sin(.58*x+.72*z)+.27*cloud,.02,.98)
g=132+(sample(x,z)*u+sample(17-x,z+1.6)*(1-u)-scan.mean())*.79
g+=21*cloud+24*noise(7,8)+11*noise(127,122)
yl=[0,2.77,6.12,9.21,13.67]
for i,(y0,y1) in enumerate(zip(yl,yl[1:])):
 row=(z>=y0)&(z<y1)
 xs=[3.04,6.12,10.29] if i%2 else [4.1,7.53,11.02]
 for j,t in enumerate(xs):
  g-=38*np.maximum(0,1-np.abs(x-t)/.048)*row
  g+=12*np.maximum(0,1-np.abs(x-t-.051)/.029)*row
 for a,b in zip([0]+xs,xs+[13.94]):
  g+=float(rng.uniform(-7,7))*row*(x>=a)*(x<b)
for y in yl[1:-1]:
 g-=44*np.maximum(0,1-np.abs(z-y)/.046)
for xx,zz,a,b in [(4.8,7.2,1.9,1.02),(7.13,9.4,1.13,1.69),(11.11,4.4,1.61,.62)]:
 g-=14*np.clip((1-((x-xx)/a)**2-((z-zz)/b)**2+.21*cloud),0,1)
m=Image.new('L',(w,h));d=ImageDraw.Draw(m)
for a,b,c,e in [(2.6,4.7,1.7,-.66),(7.8,10.1,.64,.98),(12.47,6.91,-.76,-.57)]:
 p=[((a+c*t+rng.normal(0,.026))*w/13.93,(b+e*t+rng.normal(0,.023))*h/13.67) for t in np.linspace(0,1,16)]
 d.line(p,fill=37,width=1)
g-=np.asarray(m.filter(ImageFilter.GaussianBlur(.41)),dtype=np.float32)
g=np.clip(g,72,177)
Image.fromarray(np.uint8(np.stack([g*.985,g,g*1.024],-1))).save(assets/'m03-reconstruction/abords-dalle-service.webp',quality=84,method=6)
