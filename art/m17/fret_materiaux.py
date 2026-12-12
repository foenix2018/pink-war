"""One recoloured CC0 metal source; seamless procedural crushed-stone albedo."""
from pathlib import Path
import math
import random

import numpy as np
from PIL import Image, ImageDraw

root=Path(__file__).resolve().parents[2]/'dist/assets'
folder=root/'m17'
source=np.asarray(Image.open(root/'cc0/rusty_painted_metal_diff_512.jpg').convert('RGB'),dtype=np.float32)
value=(source@np.array([.24,.65,.11])) / 255.
wear=np.clip((.46-value)*1.32,.0,.61)[...,None]
grade=np.clip(.59+value*.73,.62,1.14)[...,None]
for name,paint,metal in (
    ('portique',(223,165,63),(100,70,43)),
    ('wagon',(196,79,71),(88,57,51)),
    ('conteneur',(137,143,93),(83,71,55)),
    ('fonte',(117,120,125),(73,66,61)),
):
    rgb=(np.asarray(paint)*(1.-wear)+np.asarray(metal)*wear)*grade
    Image.fromarray(np.uint8(np.clip(rgb,0,255))).save(folder/f'fret-{name}-diff_512.jpg',quality=84,optimize=True)
rng=random.Random(606)
size=512
img=Image.new('RGB',(size,size),(53,50,45));d=ImageDraw.Draw(img)
for i in range(2700):
    x,y=rng.uniform(0,size),rng.uniform(0,size);r=rng.uniform(3.2,11.8)
    ang=rng.random()*math.tau
    pts=[(math.cos(ang+math.tau*j/6)*r*rng.uniform(.52,1.16),
          math.sin(ang+math.tau*j/6)*r*rng.uniform(.49,.85)) for j in range(6)]
    base=rng.choice(((108,103,91),(87,82,73),(75,76,71),(89,92,90),(63,62,60),(123,113,102)))
    for ox in (-size,0,size):
        for oy in (-size,0,size):
            a,b=x+ox,y+oy
            if not(-12<a<size+12 and -12<b<size+12):continue
            pp=[(a+c,b+e) for c,e in pts]
            d.polygon([(c+1.5,e+1.9) for c,e in pp],fill=(42,40,37))
            d.polygon(pp,fill=base)
            d.polygon([pp[k] for k in (0,1,2)]+[(a,b)],fill=tuple(c+12 for c in base))
img.save(folder/'fret-ballast-diff_512.jpg',quality=85,optimize=True)
