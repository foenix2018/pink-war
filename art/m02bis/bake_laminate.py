"""Bake an original, seamless laminate finish for the recovered furniture."""
from pathlib import Path
import numpy as np
from PIL import Image

size = 384
y, x = np.mgrid[:size, :size] / size
rng = np.random.default_rng(20261211)
u = y + .011 * np.sin(x * np.pi * 2) + .008 * np.sin((2*x+y) * np.pi * 2)
grain = .13*np.sin(2*np.pi*37*u) + .09*np.cos(2*np.pi*73*u)
figure = .18*np.cos(2*np.pi*(6*y + .45*np.sin(2*np.pi*x)))
pores = np.maximum(0, np.cos(2*np.pi*121*u) * np.sin((12*x+3*y)*2*np.pi) - .70)
wear = np.maximum(0,np.cos(2*np.pi*(x-y))-.56) * np.maximum(0,np.cos(8*np.pi*y))
shade = 1 + .35*grain + .31*figure - .27*pores + .17*wear
albedo = shade[...,None] * np.array([185,158,127])
height = .4*grain + .3*pores + rng.normal(0,.023,(size,size))
dx = np.roll(height,1,1)-np.roll(height,-1,1)
dy = np.roll(height,-1,0)-np.roll(height,1,0)
normal = np.stack((dx,dy,np.ones_like(dx)),axis=-1)
normal /= np.linalg.norm(normal,axis=-1,keepdims=True)
roughness = 190+43*wear+37*pores
out = Path(__file__).resolve().parents[2] / 'dist/assets/m02bis'
for channel, values in [('diff',albedo),('nor',(normal+1)*127.5),('rough',roughness)]:
    Image.fromarray(np.clip(values,0,255).astype('uint8')).save(out/f'stratifie-{channel}.webp',quality=91)
