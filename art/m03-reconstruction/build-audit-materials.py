"""Muted, scale-appropriate material grades, derived from the bundled CC0 scans."""
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
assets=Path(__file__).resolve().parents[2]/'dist/assets'
out=assets/'m03-reconstruction'
rng=np.random.default_rng(31123)
scan=np.asarray(Image.open(assets/'cc0/concrete_floor_diff_512.jpg').convert('L'),dtype=np.float32)
paint=np.asarray(Image.open(assets/'cc0/vesper-paint_diff_512.jpg').convert('L'),dtype=np.float32)
steel=np.asarray(Image.open(assets/'cc0/rusty_painted_metal_diff_512.jpg').convert('L'),dtype=np.float32)
def n(w,h,a,b):
  small=Image.fromarray(np.uint8(rng.random((b,a))*255))
  return np.asarray(small.resize((w,h),Image.Resampling.BICUBIC),np.float32)/255-.50
def grade(name,g,quality=82):
  g=np.clip(g,65,231)
  im=Image.fromarray(np.uint8(np.stack([g*.989,g,g*1.013],-1)))
  if im.size==(512,512):im=im.resize((384,384),Image.Resampling.LANCZOS)
  im.save(out/(name+'.webp'),quality=quality,method=6)
def center(g):return g-g.mean()
p,q=np.mgrid[0:512,0:512].astype(np.float32)
coffrage=180+.86*center(scan)+18*n(512,512,7,9)+7*n(512,512,73,4)
for yy in (78,255,424):coffrage-=23*np.clip(1-np.abs(p-yy)/2.8,0,1)
grade('audit-beton-coffre',coffrage)
pierre=178+center(scan)*1.13+26*n(512,512,9,13)
for i in range(7):
  y0=i*73.14;y1=(i+1)*73.14
  mask=(p>=y0)&(p<y1)
  a=(q+(i%2)*41+(i%3)*7)%128
  pierre-=29*np.clip(1-np.minimum(a,128-a)/3.2,0,1)*mask
  for dx in (0,128,256,384):pierre+=(10*rng.random()-5)*mask*((q//128)*128==dx)
  pierre-=31*np.clip(1-np.abs(p-y0)/3.2,0,1)
grade('audit-pierre',pierre)
grade('audit-enduit',183+center(paint)*.75+center(scan)*.55+18*n(512,512,7,10)+6*n(512,512,52,48))
grade('audit-trottoir',149+center(scan)*1.18+13*n(512,512,15,12)+11*n(512,512,93,73))
grade('audit-platre',212+center(scan)*.29+12*n(512,512,7,12)+6*n(512,512,65,58))
grade('audit-plinthe',186+15*n(512,512,20,7)+7*center(scan)/18+3.4*n(512,512,74,67))
grade('audit-atelier-beton',174+.97*center(scan)+24*n(512,512,8,11)+9*n(512,512,31,69))
grade('audit-atelier-zinc',192+.78*center(steel)+9*n(512,512,82,8))
grade('audit-depot-voile',174+.87*center(scan)+13*n(512,512,8,9)+12*n(512,512,62,7))
# Bake one full loading shed floor (28.96 × 12 m); geometry and door sweeps stay untouched.
w,h=1120,480
Y,X=np.mgrid[:h,:w].astype(np.float32);x=X/w*28.96;z=Y/h*12
def sample(a,b):return scan[((b/3.5%1)*512).astype(int),((a/3.5%1)*512).astype(int)]
cloud=n(w,h,19,10);g=142+(sample(x,z)*(.5+cloud*.67)+sample(29-x,z+1.48)*(.5-cloud*.67)-scan.mean())*.8
g+=22*cloud+23*n(w,h,10,7)+12*n(w,h,205,83)
edges=(0,2.88,6.51,9.37,12)
for i,(y0,y1) in enumerate(zip(edges,edges[1:])):
  region=(z>=y0)&(z<y1)
  seams=([3.44,7.88,12.41,16.56,20.86,25.25] if i%2==0 else [2.28,6.85,10.48,15.10,19.65,24.38,27.15])
  for xx in seams:
    g-=39*np.maximum(0,1-np.abs(x-xx)/.047)*region
    g+=11*np.maximum(0,1-np.abs(x-xx-.05)/.035)*region
  for a,b in zip([0]+seams,seams+[28.97]):
    g+=float(rng.uniform(-7,7))*region*(x>=a)*(x<b)
for y in edges[1:-1]:
  g-=38*np.maximum(0,1-np.abs(z-y)/.047)
for i,yy in enumerate((3.83,6.79,7.94)):
  track=yy+.22*np.sin(x*.31+i)+.09*np.cos(x*.62)
  g-=13*np.exp(-((z-track)/(.21+.06*i))**2)*(0.50+.50*np.sin(x*.37+i)**2)
grade('audit-depot-dalle',g)
