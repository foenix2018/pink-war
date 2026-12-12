"""Masque continu de ruissellement pour la chaussée ORDRE, sans texture propriétaire."""
import math
import random
from pathlib import Path
from PIL import Image

N=512
rng=random.Random(761)
noise=[]
for size in (12,38,122):
    f=Image.new('L',(size,size))
    f.putdata([rng.randrange(256) for _ in range(size*size)])
    noise.append(f.resize((N,N),Image.Resampling.BICUBIC).load())
mask=Image.new('L',(N,N))
px=mask.load()
def smooth(x):
    x=max(0,min(1,x))
    return x*x*(3-2*x)
for iy in range(N):
    u=-21.8+43.5*iy/(N-1)
    for ix in range(N):
        s=-18.7+37.4*ix/(N-1)
        a,b,c=(n[ix,iy]/255 for n in noise)
        gutters=sum(math.exp(-((s-edge-.19*math.sin(u*.75))/.72)**2) for edge in (-5.1,5.3,-17,17))
        lanes=sum(math.exp(-((s-edge-.38*math.sin(u*.33+edge)-.48*(b-.5))/width)**2)
                  for edge,width in ((-9,.56),(-3.1,.94),(-.8,1.3),(2.2,1.05),(7.7,.76),(12.3,.52)))
        joints=.73+.27*abs(math.sin(u*19+.65*math.sin(s*8)))**1.5
        water=smooth((a*.55+b*.27+c*.18-.27)*2.1)*(.17+.58*lanes+.65*gutters)*joints
        fade=smooth(min(ix,iy,N-1-ix,N-1-iy)/23)
        px[ix,iy]=round(255*min(.76,water)*fade)
dest=Path(__file__).resolve().parents[2]/'dist/assets/m17/carrefour-ruissellement.webp'
mask.save(dest,quality=78,method=6)
