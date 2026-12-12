"""Patine du Carrefour : dérivation du calcaire CC0 déjà présent dans le projet."""
from pathlib import Path
from PIL import Image, ImageFilter
import math
import random

folder=Path(__file__).resolve().parents[2]/'dist/assets/m17'
src=Image.open(folder/'sandstone_blocks_08_diff_512.jpg').convert('RGB')
N=512
rng=random.Random(717)
channels=[]
for f in (12,38,124):
    field=Image.new('L',(f,f));field.putdata([rng.randrange(256) for _ in range(f*f)])
    canvas=Image.new('L',(3*f,3*f))
    for a in range(3):
        for b in range(3):canvas.paste(field,(a*f,b*f))
    channels.append(canvas.resize((3*N,3*N),Image.Resampling.BICUBIC).crop((N,N,2*N,2*N)).filter(ImageFilter.GaussianBlur(.52)))
px=src.load();weather=[a.load() for a in channels]
for y in range(N):
    for x in range(N):
        a,b,c=(p[x,y]/255 for p in weather)
        t=(.5+.5*math.sin(math.tau*(x/N*17+.13*math.sin(math.tau*(y/N*2.0)))))**3
        wash=max(0,a-.32)*(.31+b*.48)*t
        moss=max(0,.39-a)*max(0,b-.35)*1.30
        gravel=(c-.50)*.095+(b-.46)*.14
        r,g,bb=px[x,y]
        k=.94+gravel-wash*.29
        px[x,y]=(round(min(255,max(0,r*k-51*moss))),round(min(255,max(0,g*k+18*moss))),
                 round(min(255,max(0,bb*k-30*moss+6*wash))))
src.save(folder/'carrefour-calcaire-diff_512.jpg',quality=88,optimize=True)

# Reuse the game's own ORDRE insignia; reverse its ink and wear to read on dark concrete.
atlas=Image.open(folder/'m17-enseignes.png').convert('RGB').crop((260,18,507,508)).resize((128,256),Image.Resampling.LANCZOS)
out=Image.new('RGBA',atlas.size)
p=out.load();ink=atlas.load()
for y in range(256):
    for x in range(128):
        r,g,b=ink[x,y]
        k=1.-min(r,g,b)/255
        worn=.89+.11*rng.random()
        if rng.random()<.067:worn*=.18
        alpha=int(max(0,min(1,(k-.55)/.295))*208*worn)
        p[x,y]=(215,201,176,alpha)
out.save(folder/'carrefour-pochoir.webp',quality=84,method=6)
