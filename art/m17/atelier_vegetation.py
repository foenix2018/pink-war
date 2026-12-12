"""Atlas de lierre original, échantillonné dans le GLB sans géométrie de feuillage lourde."""
from pathlib import Path
from PIL import Image,ImageDraw
import random,math
N=384
im=Image.new('RGBA',(N*2,N*2))
r=random.Random(9217)
for i in range(4):
    tile=Image.new('RGBA',(N,N)); dr=ImageDraw.Draw(tile)
    cx=N*.5
    for b in range(5):
        d=(b-2)*33
        sign=-1 if b%2 else 1
        pts=[]
        for j in range(25):
            t=j/24
            pts.append((cx+d*(.22+t*.97)+sign*30*math.sin(4*t+b),18+338*t))
        dr.line(pts,fill=(59,46,26,255),width=3)
        for j in range(1,24):
            x,y=pts[j]
            a=(-1 if j%2 else 1)*r.uniform(.46,2.1)
            ln=r.uniform(17,34)*(1-j*.012)
            tx=x+math.cos(a)*ln;ty=y+abs(math.sin(a))*ln*.69
            dr.line([(x,y),(tx,ty)],fill=(62,54,30,255),width=2)
            sz=r.uniform(13,25)*(1-j*.012)
            turn=a*.8+(0 if b%2 else .3)
            ca,sa=math.cos(turn),math.sin(turn)
            def p(u,v):return(tx+(u*ca-v*sa)*sz,ty+(u*sa+v*ca)*sz)
            col=(r.randrange(50,96),r.randrange(63,120),r.randrange(22,51),255)
            dr.polygon([p(0,-.52),p(-.34,-.67),p(-.76,-.34),p(-.56,-.11),p(-.62,.24),p(-.32,.37),p(0,.69),p(.31,.43),p(.61,.20),p(.58,-.12),p(.72,-.34),p(.33,-.67)],fill=col)
            dr.line([p(0,-.50),p(.022,.52)],fill=(col[0]+22,min(155,col[1]+24),col[2]+10,225),width=1)
    im.paste(tile,((i%2)*N,(i//2)*N))
dest=Path(__file__).resolve().parents[2]/'dist/assets/m17/atelier-lierre.webp'
im.save(dest,quality=81,method=6)
