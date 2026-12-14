"""Original 4.5 x 2.8 m periodic fieldstone, with lime mortar and tangent-space relief."""
from pathlib import Path
import numpy as np
from PIL import Image
rng=np.random.default_rng(70517); n=1024
y,x=np.mgrid[0:n,0:n]/n
def noise(points):
 a=np.pad(rng.random((points,points),dtype=np.float32),1,mode='wrap')
 return np.asarray(Image.fromarray(a).resize((n,n),Image.Resampling.BICUBIC,
  box=(1,1,1+points,1+points))).clip(0,1)-.5
macro,cloud,seams,chip,grain=[noise(k) for k in (6,13,28,92,240)]
fine=rng.random((n,n),dtype=np.float32)-.5
def lerp(a,b,t):return a*(1-t)+b*t
def smooth(x):
 t=x.clip(0,1)
 return t*t*(3-2*t)
vy=np.mod(y+.019*cloud+.014*seams+.004*chip,1)
distance=np.ones_like(y); variations=np.zeros_like(y); oxide=np.zeros_like(y)
rows=np.r_[0,np.cumsum([.104,.174,.129,.182,.147,.117,.147])]
for iy,(low,high) in enumerate(zip(rows,rows[1:])):
 pattern=[.105,.18,.112,.116,.16,.205,.122]
 width=np.roll(np.array(pattern)*rng.uniform(.61,1.44,7),iy)
 border=np.r_[0,np.cumsum(width)/sum(width)]
 vv=(vy-low)/(high-low)
 vx=np.mod(x+rng.random()+.012*seams+.025*cloud+(vv.clip(0,1)-.5)*(.022 if iy%2 else -.018),1)
 for left,right in zip(border,border[1:]):
  mask=(vy>=low)&(vy<high)&(vx>=left)&(vx<right)
  dx=np.minimum(vx[mask]-left,right-vx[mask])*4.5
  dz=np.minimum(vy[mask]-low,high-vy[mask])*2.8
  # The corner is often broken off on rubble stone, not a machined right angle.
  chamfer=rng.uniform(.018,.105)
  chamfered=np.minimum(np.minimum(dx,dz),(dx+dz-chamfer)*.7071)
  distance[mask]=chamfered;variations[mask]=rng.uniform(-14,17);oxide[mask]=rng.uniform(-4,7)
bed=smooth((distance-.006-chip*.013)/.036)
texture=131+variations+macro*14+cloud*28+seams*16+chip*23+grain*14+fine*8
mortar=104+macro*19+cloud*11+grain*21+fine*8
patina=smooth((macro*.56+cloud*.39+chip*.13-.17)*5)
rgb=np.stack([lerp(mortar+6,texture+7+oxide,bed),lerp(mortar+4,texture+5+patina*12,bed),lerp(mortar,texture-oxide*.6-patina*3,bed)],axis=2)
height=bed*.014+cloud*.004+seams*.004+chip*.003+grain*.002+fine*.0004
dx=(np.roll(height,-1,1)-np.roll(height,1,1))*n/9
dy=(np.roll(height,-1,0)-np.roll(height,1,0))*n/5.6
k=np.sqrt(dx*dx+dy*dy+1)
normal=(np.stack([-dx,dy,np.ones_like(dx)],axis=2)/k[:,:,None]+1)*127.5
out=Path('dist/assets/m07-moulin')
for name,data in [('moellons-diff',rgb),('moellons-normal',normal)]:
 Image.fromarray(np.uint8(data.clip(0,255))).resize((512,512) if name.endswith('normal') else (768,768),Image.Resampling.LANCZOS).save(out/f'{name}.webp',quality=83,method=6)
