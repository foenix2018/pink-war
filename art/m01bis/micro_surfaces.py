"""Generate the garden substrate and awning weave as tileable, original PBR maps."""
from pathlib import Path
import numpy as np
from PIL import Image

SIZE = 256
out = Path(__file__).resolve().parents[2] / 'dist/assets/m01bis'
rng = np.random.default_rng(107)
y, x = np.mgrid[:SIZE, :SIZE]

def noise(cells):
    lattice = rng.uniform(-1, 1, (cells, cells))
    u, v = x*cells/SIZE, y*cells/SIZE
    i, j = u.astype(int), v.astype(int)
    a, b = u-i, v-j
    a, b = a*a*(3-2*a), b*b*(3-2*b)
    return ((1-a)*lattice[j,i]+a*lattice[j,(i+1)%cells])*(1-b) + ((1-a)*lattice[(j+1)%cells,i]+a*lattice[(j+1)%cells,(i+1)%cells])*b

def export(stem, color, height, rough):
    dx = (np.roll(height,-1,axis=1)-np.roll(height,1,axis=1))*.5
    dy = (np.roll(height,-1,axis=0)-np.roll(height,1,axis=0))*.5
    normal = np.stack((-dx,dy,np.ones_like(dx)),axis=-1)
    normal /= np.linalg.norm(normal,axis=-1,keepdims=True)
    for channel, pixels in [('diff',color),('nor',(normal+1)*127.5),('rough',rough)]:
        Image.fromarray(np.clip(pixels,0,255).astype('uint8')).save(out/(stem+'_'+channel+'_256.webp'),quality=92)

granules = .44*noise(9)+.31*noise(29)+.18*noise(64)+.07*noise(118)
chips = np.zeros_like(granules)
for _ in range(90):
    px, py = rng.uniform(0,SIZE,2)
    angle = rng.uniform(0,np.pi)
    u, v = (x-px+SIZE/2)%SIZE-SIZE/2, (y-py+SIZE/2)%SIZE-SIZE/2
    along, across = u*np.cos(angle)+v*np.sin(angle), -u*np.sin(angle)+v*np.cos(angle)
    chips += np.maximum(0,1-(along/rng.uniform(2,6))**2-(across/rng.uniform(.6,1.9))**2)
tone = 115+granules*88+chips*60
export('substrat', np.stack((tone*1.13,tone*.96,tone*.79),axis=-1), 3.2*granules+chips, 224-24*granules-20*chips)

u,v = (x+.28*noise(8))/8, (y+.28*noise(8))/8
warp = np.cos(np.pi*2*u)
weft = np.cos(np.pi*2*v)
crossing = ((np.floor(u)+np.floor(v))%2)==0
relief = np.where(crossing, .55*warp+.16*weft,.55*weft+.16*warp)
tone = 193+28*relief+9*noise(32)
export('toile', np.stack((tone,tone*.985,tone*.96),axis=-1),relief,223+12*relief)
