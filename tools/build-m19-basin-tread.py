"""Generate seamless galvanized safety-tread PBR maps (Pillow and numpy)."""
from pathlib import Path
import numpy as np
from PIL import Image

N=512
rng=np.random.default_rng(1905)
y,x=np.mgrid[0:N,0:N].astype('f')
pitch=N/14
row=np.floor(y/pitch).astype(int)
offset=np.where(row%2,.5,0)
col=np.floor(x/pitch+offset).astype(int)
u=((x/pitch+offset)%1)-.5
v=(y/pitch)%1-.5
variation=rng.uniform(-1,1,(14,14))
cell=variation[row%14,col%14]
# Same diagonal direction and low albedo contrast: the ridges respond to
# light instead of baking a checker of bright/dark alternating scratches.
a=(u+v)*.7071
b=(u-v)*.7071
bead=np.clip(1-((np.abs(a)/(.34+.037*cell))**2+(np.abs(b)/(.114+.015*cell))**2),0,1)**.79
bead*=.88+.12*cell
phase=2*np.pi/N
mottle=.65*np.sin(phase*(3*x+2*y))+.45*np.cos(phase*(8*x-5*y))+.37*np.sin(phase*(16*x+13*y))
grain=rng.normal(0,1.15,(N,N))
brush=np.sin(phase*(87*x+3*y+.65*np.sin(phase*y*8)))
abrasion=(np.maximum(0,mottle-.2)+.18*brush)
height=bead*2.85+.023*grain+.13*abrasion
base=138+2.7*mottle+3.1*bead+1.3*grain+.72*brush
color=np.stack((base-1.6,base+1.0,base+3.1),axis=-1)
rough=181+7*mottle-13*bead+2.2*grain+4*abrasion
dx=(np.roll(height,-1,axis=1)-np.roll(height,1,axis=1))*.49
dy=(np.roll(height,-1,axis=0)-np.roll(height,1,axis=0))*.49
norm=np.stack((-dx,dy,np.ones_like(dx)),axis=-1)
norm/=np.linalg.norm(norm,axis=-1,keepdims=True)
out=Path('dist/assets/m19bis')
out.mkdir(parents=True,exist_ok=True)
for k,data,q in [('diff',color,88),('nor',norm*127.5+127.5,83),('rough',rough,82)]:
    Image.fromarray(np.uint8(np.clip(data,0,255))).save(out/f'steel-tread-v2_{k}_512.jpg',quality=q,optimize=True,subsampling=0)
