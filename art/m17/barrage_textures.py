"""Generate compact, seamless Barrage patina from the shipped CC0 stone/concrete maps."""
from pathlib import Path
import math
import random
from PIL import Image,ImageFilter
ROOT=Path(__file__).resolve().parents[2]
A=ROOT/'dist/assets/m17'
N=512
def generate(source,prefix,stone):
    im=Image.open(A/f'{source}_diff_512.jpg').convert('RGB').resize((N,N))
    rough=Image.open(A/f'{source}_rough_512.jpg').convert('L').resize((N,N))
    blur=im.filter(ImageFilter.GaussianBlur(2.2))
    rng=random.Random(137 if stone else 194)
    noise=[[rng.random() for _ in range(8)] for _ in range(8)]
    def f(x,y):
        fx,fy=x*8/N,y*8/N
        i,j=int(fx),int(fy);u,v=fx-i,fy-j
        u=u*u*(3-2*u);v=v*v*(3-2*v)
        a=noise[j%8][i%8]*(1-u)+noise[j%8][(i+1)%8]*u
        b=noise[(j+1)%8][i%8]*(1-u)+noise[(j+1)%8][(i+1)%8]*u
        return a*(1-v)+b*v
    out=Image.new('RGB',(N,N));q=Image.new('L',(N,N))
    p=out.load();r=q.load();src=im.load();avg=blur.load();sr=rough.load()
    for y in range(N):
        for x in range(N):
            v=f(x,y)
            stain=min(1.,max(0.,(v-.38)*2.65))
            grain=rng.uniform(-2.8,2.8)
            strip=math.sin(x/N*2*math.pi*19+.65*math.sin(y/N*6.28))*.03
            strength=(.25 if stone else .37)*stain
            rgb=[]
            for c,factor in enumerate((.92,.93,.91)):
                base=src[x,y][c];detail=(base-avg[x,y][c])*(.17 if stone else .36)
                rgb.append(max(0,min(255,round((base+detail)*(factor-strength+strip)+grain))))
            p[x,y]=tuple(rgb)
            r[x,y]=max(38,min(246,round(sr[x,y]*(1-.53*stain)+22+grain*1.65)))
    out.save(A/f'{prefix}_diff_512.jpg',quality=84,optimize=True)
    q.save(A/f'{prefix}_rough_512.jpg',quality=84,optimize=True)
generate('sandstone_blocks_08','epars-pierre',True)
generate('concrete_floor_worn_001','epars-beton',False)

# Original glazed-window maps: broad interior shadows, runoff and warm patches.
def window(name,warm,seed):
    rng=random.Random(seed)
    W,H=256,256
    im=Image.new('RGB',(W,H))
    p=im.load()
    blobs=[(rng.uniform(.10,.91),rng.uniform(.11,.88),rng.uniform(.13,.41),rng.uniform(.06,.22),rng.uniform(.18,.67)) for _ in range(13)]
    for y in range(H):
        for x in range(W):
            u,v=x/W,y/H
            field=sum(a*math.exp(-((u-i)/rx)**2-((v-j)/ry)**2) for i,j,rx,ry,a in blobs)
            runoff=(.03*math.sin(191*u+.31*math.sin(16*v))+.018*math.cos(44*u-v*8))*(.2+.8*v)
            shoulder=.68 + .32*min(1,min(u,1-u)*7,min(v,1-v)*10)
            horizon=.45 + .50*math.exp(-((v-.59)/.35)**2)
            v2=max(0,field*.78+runoff)*shoulder*horizon + rng.uniform(-.009,.009)
            col=( (38+v2*164,27+v2*112,20+v2*69) if warm else (13+v2*46,21+v2*47,28+v2*66) )
            p[x,y]=tuple(max(0,min(255,round(value))) for value in col)
    im.save(A/f'{name}.jpg',quality=84,optimize=True)
window('epars-vitrine-chaude',True,172)
window('epars-verre-froid',False,271)

# Dried dust, old weave and tide lines; alpha and the existing mark stay untouched.
def faded_canvas():
    src=Image.open(A/'m17-enseignes.png').convert('RGBA')
    out=src.copy();p=out.load();q=src.load()
    rng=random.Random(9961)
    for y in range(512):
        for x in range(1024 if y<128 else 256):
            if x>=256 and x<512:continue
            r,g,b,a=q[x,y]
            if a==0:continue
            v=(y%128)/128 if x>=512 else y/512
            thread=.046*math.sin(x*math.pi*.91)+.041*math.sin(y*math.pi*.82)
            crease=.069*math.sin(x*.095+v*.74)+.078*math.cos(x*.031+y*.016)
            grime=max(0,.60+(v-.64)*.85)*(.24+.53*max(0,math.sin(x*.072+y*.034)))
            f=max(.39,min(1.1,1+thread+crease-grime+rng.uniform(-.051,.061)))
            p[x,y]=(round(min(255,r*f+12*grime)),round(min(255,g*f+9*grime)),round(min(255,b*f+7*grime)),a)
    out.save(A/'epars-toile.webp',quality=89,method=6)
faded_canvas()
