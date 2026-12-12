"""Parement original en pierre de taille : joint, albédo, relief et rugosité tilables."""
from pathlib import Path
from PIL import Image
import random, math
N=512
rng=random.Random(31017)
rows=[]
for j in range(7):
    starts=[0,68,162,252,338,426,N]
    xs=[starts[k]+(rng.randrange(-9,10) if 0<k<len(starts)-1 else 0) for k in range(len(starts))]
    shift=(j*37+rng.randrange(57))%N
    rows.append((xs,shift,[(rng.uniform(-13,15),rng.uniform(-6,8)) for _ in range(6)]))
coarse = Image.new("L",(18,18))
coarse.putdata([rng.randrange(256) for _ in range(18*18)])
variation=coarse.resize((N,N),Image.Resampling.BICUBIC).load()
base=Image.new("RGB",(N,N)); rough=Image.new("L",(N,N)); hmap=[]
def clip(a):return int(max(0,min(255,a)))
for y in range(N):
    j=min(6,y*7//N);v=y/(N/7)-j
    xs,shift,tints=rows[j]
    hrow=[]
    for x in range(N):
        u=(x+shift)%N
        k=next(n for n in range(6) if xs[n]<=u<xs[n+1])
        tint,temp=tints[k]
        grit=rng.gauss(0,2.4)
        wear=(variation[x,y]-128)*.088+grit
        d=min(u-xs[k],xs[k+1]-u,v*N/7,(1-v)*N/7)
        d+=.48*math.sin(x*.31)*math.sin(y*.19)
        blend=max(0,min(1,(d-1.6)/3.3))
        stone=148+tint+wear-8*math.exp(-max(0,d)/8)
        joint=80+wear*.78
        c=joint+(stone-joint)*blend
        base.putpixel((x,y),(clip(c+7+temp*.54*blend),clip(c-3+temp*.15*blend),clip(c-14-temp*.28*blend)))
        rough.putpixel((x,y),clip((227+wear*.40)-(18+wear*.21)*blend))
        hrow.append(blend*.75+wear*.008)
    hmap.append(hrow)
normal=Image.new("RGB",(N,N))
for y in range(N):
    for x in range(N):
        a=hmap[y][(x-1)%N]-hmap[y][(x+1)%N]
        b=hmap[(y+1)%N][x]-hmap[(y-1)%N][x]
        norm=math.sqrt(a*a+b*b+1)
        normal.putpixel((x,y),(clip(128+127*a/norm),clip(128+127*b/norm),clip(128+127/norm)))
dest=Path(__file__).resolve().parents[2]/'dist/assets/m17'
for suffix,im in [('diff',base),('rough',rough),('nor',normal)]:
    im.save(dest/f'vesper-rempart_{suffix}_512.jpg',quality=84,optimize=True)
