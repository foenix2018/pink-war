"""Generate unique indexed views of the N17 church. No wrapping source textures."""
import argparse
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

CELLS = (
    (48., 19., 'wall', (125, 118, 104)), (48., 19., 'wall', (131, 123, 108)),
    (24., 19., 'wall', (120, 116, 105)), (24., 19., 'wall', (125, 119, 106)),
    (48., 23., 'vault', (118, 112, 99)), (22., 46., 'floor', (91, 94, 94)),
    (10., 19., 'carved', (129, 121, 106)), (14., 19., 'carved', (132, 124, 109)),
)
PAD=10

def noise(rng, w, h, nx, ny):
    data=rng.integers(10,246,(ny,nx),dtype=np.uint8)
    return np.asarray(Image.fromarray(data).resize((w,h),Image.Resampling.BICUBIC),dtype=np.float32)/255-.5

def soft(x):
    q=np.clip(x,0,1)
    return q*q*(3-2*q)

def cell(i, size):
    width,height,kind,tint=CELLS[i]
    n=size-2*PAD
    rng=np.random.default_rng(31241+4999*i)
    x,y=np.meshgrid(np.linspace(0,width,n,dtype=np.float32),np.linspace(height,0,n,dtype=np.float32))
    w,h=n,n
    cloud=noise(rng,w,h,7,9)
    fine=noise(rng,w,h,59,103)
    middle=noise(rng,w,h,21,29)
    grain=rng.normal(0,1,(h,w)).astype(np.float32)
    dye=15*cloud+8*middle+8*fine+grain*1.6
    dye+=np.sin(y*(7 if kind=='floor' else 16)+2.4*middle+x*.46)*2+np.sin(43*y+.61*x+2.6*fine)*.9
    relief=.0023*middle+.0012*fine+.0007*grain
    if kind=='floor':
        # Follow the real flagstones, including the alternating offsets. Enlarge only
        # their feathered contact-darkening to keep seams legible at walking distance.
        wx=x-11.; u=23.-y
        row=np.floor((u+22.)/1.375).astype(np.int32)
        band=np.mod(u+22.,1.375)
        stp=20./11.
        step=(wx+10.)/stp+.5*(row%2)
        col=np.floor(step).astype(np.int32)
        joints_x=np.abs(step-np.rint(step))*stp
        joints_y=np.minimum(band,1.375-band)
        joints=np.minimum(joints_x,joints_y)+.020*middle
        oc=1-soft((joints-.010)/.057)
        # Unique wear per flagstone. A few chips/cracks live on these actual blocks only.
        rnd=np.random.default_rng(905418)
        codes=rnd.uniform(-1,1,(41,24))
        a=np.clip(row+3,0,40)
        b=np.clip(col+3,0,23)
        identity=codes[a,b]
        wet=soft((middle+.82*cloud-.10)*3.2)
        wear=soft((1-np.abs(x-width*.51)/(width*.26)))*.38
        crackpath=.28+.38*identity+.27*(step-col)+.024*np.sin(21*wx)+.08*fine
        fracture=.48*(1-soft(np.abs(band-crackpath)/.026))*soft((identity-.57)*4.2)*soft((joints-.033)*9.)
        dye+=-21*oc+9.*identity-13*wet+5*wear-27*fracture
        relief-=.0072*oc+.0021*fracture
    else:
        floors=np.zeros_like(x)
        shade=np.zeros_like(x)
        has_joints=kind in ('wall','vault')
        if has_joints:
            wx=x+(.023+.017*np.sin(y*.62+i))*np.sin(y*21+x*.31)+.073*middle
            wy=y+.012*np.sin(x*.75+i)+.022*np.sin(2.4*x)+.094*middle
            yy=-1.
            while yy<height+1:
                row=float(rng.uniform(.36,.63) if kind=='wall' else rng.uniform(.43,.69))
                top=yy+row
                # Spatially bound each stone; coordinate perturbations stay below .2 m.
                lo=max(0,int((height-top-.20)*(h-1)/height)-1)
                hi=min(h,int((height-yy+.20)*(h-1)/height)+2)
                xx=-float(rng.uniform(.25,1.4))
                while xx<width+.75:
                    end=xx+float(rng.uniform(.53,1.25) if kind=='wall' else rng.uniform(.62,1.40))
                    left=max(0,int((xx-.20)*(w-1)/width)-1)
                    right=min(w,int((end+.20)*(w-1)/width)+2)
                    patch=np.s_[lo:hi,left:right]
                    X,Y=wx[patch],wy[patch]
                    m=(X>=xx)&(X<end)&(Y>=yy)&(Y<top)
                    if m.any():
                        dx=np.minimum(X[m]-xx,end-X[m])-.010
                        dy=np.minimum(Y[m]-yy,top-Y[m])-.008
                        chip=.012+.028*soft((fine[patch][m]-.05)*4)
                        dist=np.minimum(np.minimum(dx,dy),dx+dy-chip)
                        f=soft(dist/.034)
                        floors[patch][m]=f
                        shade[patch][m]=f*float(rng.normal(0.,3.7))
                    xx=end
                yy=top
            softened=np.asarray(Image.fromarray(np.uint8(floors*255)).resize((w,h),Image.Resampling.BICUBIC),np.float32)/255
            dye+=shade-((1-softened)*12)
            relief+=.0073*softened
        # Uneven humidity at the foot of the wall, not mirrored grime stripes.
        base=np.exp(-y/(.54+.53*soft((cloud+.3)*1.6))) if kind!='vault' else 0
        if kind=='carved':
            tool=2.2*np.sin(2.5*x+4.4*middle)*np.sin(.92*y+.2*x)
            spall=soft((fine+.47*middle-.19)*3)
            dye+=5.1*tool-11.8*spall
            relief+=.0032*spall
        soot=soft((cloud+.26*middle-.14)*3)*(.64 if kind=='vault' else .42)
        dye-=21*base+15*soot
        dye+=np.where(middle>.12,(middle-.12)*8,0)
    rgb=np.uint8(np.clip(np.array(tint,np.float32)[None,None,:]+dye[:,:,None]+cloud[:,:,None]*np.array([3,-1,-4]),15,220))
    # Derivative in real metres, deliberately low normal strength; grazing sunlight reveals it.
    gy,gx=np.gradient(relief,height/(h-1),width/(w-1))
    nn=np.stack([-gx,gy,np.ones_like(gx)],axis=-1);nn/=np.linalg.norm(nn,axis=-1,keepdims=True)
    nor=np.uint8(np.clip(nn*.5+.5,0,1)*255+.5)
    return [Image.fromarray(np.pad(c,((PAD,PAD),(PAD,PAD),(0,0)),mode='edge')) for c in (rgb,nor)]

def glass(path):
    out=Image.new('RGB',(800,600))
    for k in range(12):
        rng=np.random.default_rng(9201+k*523)
        W,H=200,200
        im=Image.new('RGB',(W,H),(76,78,67));d=ImageDraw.Draw(im)
        palette=[(155,132,88),(132,148,136),(160,158,138),(120,136,157),(166,143,125),(114,129,111)]
        palette[(k+3)%6]=(143+k%5*5,126+k%3*7,98+k%4*7)
        xs=[int(j*28+rng.integers(-5,6)) for j in range(9)]
        ys=[int(j*34+rng.integers(-5,6)) for j in range(8)]
        pts={(i,j):(x+int(rng.integers(-6,7)),y+int(rng.integers(-7,8))) for i,x in enumerate(xs) for j,y in enumerate(ys)}
        for j in range(7):
            for i in range(8):
                A,B,C,D=[pts[p] for p in [(i,j),(i+1,j),(i+1,j+1),(i,j+1)]]
                if (i+j+k)%4:
                    polys=((A,B,C),(A,D,C)) if (i+j+k)%2 else ((A,B,D),(B,C,D))
                else:polys=((A,B,C,D),)
                for poly in polys:
                    g=palette[int(rng.integers(0,6))]; delta=int(rng.integers(-13,15))
                    d.polygon(poly,fill=tuple(np.clip(np.array(g)+delta,0,255)),outline=(66,63,59))
        d.rectangle((2,2,197,197),outline=(84,76,58),width=3)
        out.paste(im,((k%4)*200,(k//4)*200))
    out.save(path/'nef-vitraux-atlas.webp','WEBP',quality=90,method=6)

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--out',type=Path,default=Path(__file__).resolve().parents[2]/'dist/assets/m17')
    s=p.parse_args()
    s.out.mkdir(parents=True,exist_ok=True)
    size=640
    atlases=[Image.new('RGB',(4*size,2*size)) for _ in range(2)]
    for i in range(len(CELLS)):
        for atlas,data in zip(atlases,cell(i,size)):
            atlas.paste(data,(i%4*size,i//4*size))
    for name,atlas,q in zip(('calcaire','relief'),atlases,(93,92)):
        atlas.save(s.out/f'nef-{name}-atlas.webp','WEBP',quality=q,method=6)
        atlas.resize((1280,640),Image.Resampling.LANCZOS).save(s.out/f'nef-{name}-compact.webp','WEBP',quality=q,method=6)
    glass(s.out)
