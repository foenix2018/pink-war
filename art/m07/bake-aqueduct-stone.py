"""Bakes original periodic stone albedo and tangent-space normals (Pillow + NumPy)."""
from pathlib import Path
import numpy as np
from PIL import Image
rng=np.random.default_rng(70421)
n=1024
y,x=np.mgrid[0:n,0:n]/n
def noise(points):
 a=rng.random((points,points),dtype=np.float32)
 z=np.pad(a,1,mode='wrap')
 return np.asarray(Image.fromarray(z).resize((n,n),Image.Resampling.BICUBIC,
  box=(1,1,points+1,points+1))).clip(0,1)-.5
cloud,vein,chip,grain,grain2=[noise(k) for k in (7,21,52,170,350)]
fine=rng.random((n,n),dtype=np.float32)-.5
def lerp(a,b,t): return a*(1-t)+b*t
def soften(x):
 v=np.clip(x,0,1)
 return v*v*(3-2*v)
warpedY=np.mod(y+.0038*vein+.0017*chip,1)
courses=[0,.123,.241,.394,.508,.642,.775,.909,1]
dist=np.ones_like(x)
var=np.zeros_like(x)
for row,(lo,hi) in enumerate(zip(courses,courses[1:])):
 rowmask=(warpedY>=lo)&(warpedY<hi)
 start=rng.uniform(0,1); widths=np.array([.157,.102,.164,.119,.155,.138,.165])*rng.uniform(.83,1.15,7)
 edges=np.r_[0,np.cumsum(widths)/sum(widths)]
 X=np.mod(x+start+.0038*vein+.0022*chip,1)
 for l,r in zip(edges,edges[1:]):
  mask=rowmask&(X>=l)&(X<r)
  dh=np.minimum(X-l,r-X)[mask]*4.8
  dv=np.minimum(warpedY-lo,hi-warpedY)[mask]*3.2
  dist[mask]=np.minimum(dh,dv)
  var[mask]=rng.uniform(-13,15)
# Recessed mortar; shallow chipped bedding with no black checkerboard.
blend=soften((dist-.009-chip*.012)/.023)
base=129+cloud*23+vein*15+chip*15+grain*17+grain2*10+fine*8
bed=base+var+(1-blend)*3
buff=np.clip(cloud*.8+.36,0,1)*6
lichen=soften((cloud*.48+grain*.19+vein*.29-.17)*5)
mortar=104+cloud*16+grain2*16+fine*12
rgb=np.dstack([lerp(mortar+4,bed+buff+3,blend),lerp(mortar+3,bed+buff*.38+lichen*8,blend),lerp(mortar-3,bed-buff*.58-lichen*5,blend)])
height=blend*.009+cloud*.002+vein*.003+chip*.002+grain*.0015+fine*.0004
stone=np.dstack([base+7+buff,base+5+lichen*7,base+1-buff*.43])
stoneHeight=cloud*.009+vein*.005+chip*.004+grain*.003+fine*.0006
def normal(height,metersX,metersY):
 dx=(np.roll(height,-1,1)-np.roll(height,1,1))*n/metersX/2
 dy=(np.roll(height,-1,0)-np.roll(height,1,0))*n/metersY/2
 k=np.sqrt(dx*dx+dy*dy+1)
 return ((np.dstack([-dx,dy,np.ones_like(dx)])/k[:,:,None]+1)*127.5).clip(0,255)
out=Path('dist/assets/m07-aqueduct')
for name,color,h,mx,my in [('assises',rgb,height,4.8,3.2),('voussoirs',stone,stoneHeight,2.4,2.4)]:
 for label,data,quality in [('diff',color,82),('normal',normal(h,mx,my),83)]:
  img=Image.fromarray(np.uint8(data.clip(0,255)))
  if name=='voussoirs':img=img.resize((512,512),Image.Resampling.LANCZOS)
  img.save(out/f'{name}-{label}.webp',quality=quality,method=6)
