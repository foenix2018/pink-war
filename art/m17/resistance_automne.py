"""Planche détourée de feuillage d'automne pour la place. Génération déterministe."""
from pathlib import Path
from PIL import Image,ImageDraw
import math,random
N=512
rng=random.Random(17821)
im=Image.new('RGBA',(N,N));d=ImageDraw.Draw(im)
# Asymmetric canopy groups split by light gaps and rendered as intersecting cards.
clusters=[(250,252,205,170),(160,240,92,79),(351,220,94,83),(246,149,94,80),(245,343,127,81)]
for i in range(1950):
    x,y,a,b=rng.choice(clusters);t=rng.uniform(0,math.tau);r=math.sqrt(rng.random())
    x+=r*a*math.cos(t);y+=r*b*math.sin(t)
    if x<12 or y<12 or x>N-12 or y>N-12 or (i%2 and math.sin(x*.057+y*.021)> .87):
        continue
    L=rng.uniform(3.5,12);w=rng.uniform(1.7,4.7);c=math.cos(t+i);s=math.sin(t+i)
    shade=rng.uniform(.72,1.3)*(1+(.5-y/N)*.23)
    color=rng.choice([(179,115,41),(201,139,62),(156,86,33),(133,104,48),(202,159,79),(98,80,40)])
    pts=[(x+u*c-v*s,y+u*s+v*c)for u,v in ((-L*.65,0),(-L*.23,-w),(L*.24,-w*.75),(L*.71,0),(L*.25,w*.85),(-L*.25,w))]
    d.polygon(pts,fill=tuple(min(255,round(z*shade)) for z in color)+(255,))
    if i%4==0:
        d.line((pts[0],pts[3]),fill=(91,66,33,255),width=1)
im.save(Path(__file__).resolve().parents[2]/'dist/assets/m17/resistance-feuillage.webp',quality=78,method=6)
