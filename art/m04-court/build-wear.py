"""Bake registered concrete finish maps from project-owned scans + seeded wear."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
A=Path(__file__).resolve().parents[2]/'dist/assets'
O=A/'m04bis'
S=np.asarray(Image.open(A/'m04/concrete_floor_worn_001_diff_1024.jpg').convert('L'),dtype=np.float32)
S=(S-np.median(S))/max(np.std(S),1)

def bake(prefix,W,D,w,h,seed):
    rng=np.random.default_rng(seed)
    Y,X=np.mgrid[:h,:w].astype(np.float32);x=X*W/w;z=Y*D/h
    def noise(u,v):
        src=Image.fromarray(np.uint8(rng.random((v,u))*255))
        return np.asarray(src.resize((w,h),Image.Resampling.BICUBIC),np.float32)/255-.50
    def scan(u,v):
        return S[((v/2.6%1)*S.shape[0]).astype(int),((u/2.6%1)*S.shape[1]).astype(int)]
    broad=noise(int(W*1.12)+3,int(D*1.1)+3)
    mottled=noise(int(W*5)+3,int(D*5)+3)
    aggregate=noise(w//2,h//2)
    a=scan(x+z*.13+.15*broad,z-x*.21)
    b=scan(z*.88+11+x*.15,x*.88+7-z*.18)
    blend=np.clip(.51+.77*noise(int(W/2)+3,int(D/2)+3),0,1)
    stone=np.clip(a*blend+b*(1-blend),-2.85,2.85)
    g=123+stone*11+23*broad+16*mottled+28*aggregate
    H=.052*stone+.084*mottled+.116*aggregate
    tr=np.zeros_like(g)
    for i,c in enumerate(([W*.43,W*.58] if W>12 else [W*.29,W*.66])):
        if W>12:
            distance=np.abs(x-c-.43*np.sin(z*.29+i)); progress=z/D
        else:
            distance=np.abs(z-c-.21*np.sin(x*.67+i)); progress=x/W
        tr+=np.exp(-(distance/.32)**2)*(.54+0.22*np.sin(progress*3.1+i)+.30*broad)
    g-=21*tr
    rows=np.linspace(0,D,5 if W>12 else 3)
    for j,(lo,hi) in enumerate(zip(rows,rows[1:])):
        row=(z>=lo)&(z<hi)
        seams=np.arange((1.28 if j%2 else 3.13),W,4.14) if W>12 else np.arange((1.02 if j%2 else 2.67),W,3.55)
        for k in seams:
            side=x-k-.012*np.sin(z*5.2)
            line=np.maximum(0,1-np.abs(side)/.071)*row
            lip=np.maximum(0,1-np.abs(side-.087)/.046)*row
            g+=-43*line+12*lip;H+=-.56*line+.09*lip
        for l,r in zip([0,*seams],[*seams,W+.1]):
            g+=rng.uniform(-8,8)*row*(x>=l)*(x<r)
    for k in rows:
        side=z-k-.011*np.sin(x*5.6)
        line=np.maximum(0,1-np.abs(side)/.072)
        g+=-42*line;H-=.54*line
    chips=Image.new('L',(w,h));d=ImageDraw.Draw(chips)
    for _ in range(125 if W>12 else 42):
        u,v=rng.uniform(3,w-3),rng.uniform(3,h-3)
        if rng.random()<.54: v=float(rng.choice(rows))*h/D+rng.uniform(-6,6)
        r=rng.uniform(.65,3.3)
        d.ellipse((u-r,v-r*.54,u+r,v+r*.54),fill=int(rng.uniform(27,95)))
    for u,v,dx,dz in [(W*.19,D*.38,-1.62,1.15),(W*.67,D*.82,1.70,-1.1),(W*.68,D*.22,-.54,.65)]:
        pts=[((u+dx*t+rng.normal(0,.026))*w/W,(v+dz*t+rng.normal(0,.024))*h/D) for t in np.linspace(0,1,18)]
        d.line(pts,fill=78,width=2)
        d.line(pts[8:11]+[(pts[10][0]+w/W*.22,pts[10][1]-h/D*.27)],fill=48,width=1)
    defect=np.asarray(chips.filter(ImageFilter.GaussianBlur(.42)),dtype=np.float32)/255
    g-=defect*67;H-=defect*.64
    # TextureLoader flips file rows for the renderer; normals therefore use -dU,+dRow.
    dy,dx=np.gradient(H)
    N=np.stack((-dx*2.7,dy*2.7,np.ones_like(H)),axis=-1)
    N/=np.linalg.norm(N,axis=-1,keepdims=True)
    g=np.clip(g,61,181)
    rough=np.clip(222+35*broad+24*mottled-63*tr+38*defect,119,252)
    for arr,name,quality in [(np.stack([g*.979,g,g*1.025],-1),'beton',77),((N*.5+.5)*255,'relief',72),(rough,'rugosite',80)]:
        Image.fromarray(arr.astype('uint8')).save(O/f'{prefix}-{name}.webp',quality=quality,method=6)

if __name__=='__main__':
    bake('parvis-sud',23.6,16,1024,704,45113)
    bake('seuil-ouest',8.4,7.2,512,448,45119)
    asphalt=np.asarray(Image.open(A/'cc0/asphalt_03_diff_512.jpg').convert('L'),dtype=np.float32)
    g=np.clip(99+(asphalt-asphalt.mean())*.96,59,151)
    Image.fromarray(np.stack([g*.979,g,g*1.023],-1).astype('uint8')).save(O/'cour-enrobe-gris.webp',quality=84,method=6)
