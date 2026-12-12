"""Canevas sable usé : variation basse fréquence et trame fine périodiques."""
from pathlib import Path
from PIL import Image,ImageFilter
import math,random
N=256
rng=random.Random(9217);t=Image.new('L',(16,16));t.putdata([rng.randrange(256) for _ in range(256)])
grid=Image.new('L',(48,48))
for a in range(3):
    for b in range(3):grid.paste(t,(16*a,16*b))
g=grid.resize((3*N,3*N),Image.Resampling.BICUBIC).crop((N,N,2*N,2*N)).filter(ImageFilter.GaussianBlur(2)).load()
im=Image.new('RGB',(N,N));q=im.load()
for y in range(N):
    for x in range(N):
        damp=max(0,(g[x,y]-108)/148)
        warp=(math.cos(x*math.pi*.5)+math.sin(y*math.pi*.5))*3.25
        seam=(.5+.5*math.sin(x/N*math.tau*3 + math.sin(y/N*math.tau)*.55))**7
        v=176-43*damp-16*seam+warp+rng.uniform(-5,5)
        q[x,y]=tuple(round(min(255,max(0,k*v))) for k in (1.03,.98,.90))
im.save(Path(__file__).resolve().parents[2]/'dist/assets/m17/resistance-canevas.webp',quality=78,method=6)
