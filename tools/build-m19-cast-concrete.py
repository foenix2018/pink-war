"""Generate the seamless fine-grain concrete PBR maps. Requires numpy and Pillow."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

N = 512
rng = np.random.default_rng(1902)
out = Path("dist/assets/m19bis")
out.mkdir(parents=True, exist_ok=True)

def noise(cells):
    coarse = rng.integers(30, 226, (cells,cells),dtype=np.uint8)
    pad = np.pad(coarse,1,mode="wrap")
    step = N//cells
    img = Image.fromarray(pad).resize((N+2*step,N+2*step),Image.Resampling.BICUBIC)
    return (np.asarray(img.crop((step,step,N+step,N+step)),dtype=np.float32)-128)/100

macro, cast, fine = noise(8),noise(32),noise(128)
grain = rng.normal(0, .7, (N,N)).astype(np.float32)
height = fine*.17 + grain*.033
pore = np.ones((N,N),np.float32)
for _ in range(2350):
    y,x = rng.integers(0,N,2)
    weight = rng.uniform(.26,.86)
    for iy,ix,decay in [(0,0,1),(1,0,.29),(-1,0,.29),(0,1,.29),(0,-1,.29)]:
        pore[(y+iy)%N,(x+ix)%N] -= weight*decay
height -= (1-pore)*.76
base = 153 + macro*6.2 + cast*6.2 + fine*4.4 + grain*1.35 - (1-pore)*22
albedo = np.stack((base+1.6,base+.5,base-1.6),axis=-1)
rough = 212 + macro*11 + cast*12 + (1-pore)*14
dx = (np.roll(height,-1,axis=1)-np.roll(height,1,axis=1))*.29
dy = (np.roll(height,-1,axis=0)-np.roll(height,1,axis=0))*.29
normal=np.stack((-dx,dy,np.ones_like(dx)),axis=-1)
normal /= np.linalg.norm(normal,axis=-1,keepdims=True)
for channel, data, quality in [("diff",albedo,88),("nor",normal*127.5+127.5,91),("rough",rough,84)]:
    Image.fromarray(np.uint8(np.clip(data,0,255))).save(out/f"bunker-coffrage_{channel}_512.jpg", quality=quality, optimize=True,subsampling=0)
