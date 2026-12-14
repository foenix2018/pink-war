"""Unique colour, relief, and roughness/metalness for N17's metal framing."""
from pathlib import Path
import numpy as np
from PIL import Image
PAD=12

def atlas_cell(kind,n):
    rng=np.random.default_rng(41119+4817*kind)
    def noise(w,h):
        a=rng.integers(10,246,(h,w),dtype=np.uint8)
        return np.asarray(Image.fromarray(a).resize((n,n),Image.Resampling.BICUBIC),dtype=np.float32)/255.-.5
    def smooth(a):
        s=np.clip(a,0.,1.);return s*s*(3-2*s)
    macro=noise(11,17);mottle=noise(63,79);grain=noise(79,262)
    brushed=noise(20,312)
    scatter=macro*.7+mottle*.63+grain*.21
    relief=.080*grain+.21*brushed
    if kind==0:
        # Mill scale remains matte; broken oxide exposes the reflective steel below.
        oxide=smooth((scatter-.085)*4.4)
        bare=smooth((-.11-scatter)*5)
        rgb=np.array([95,104,113],np.float32)+bare[:,:,None]*np.array([46,45,43])+oxide[:,:,None]*np.array([10,-21,-44])
        metal=.73+.24*bare-.65*oxide
        rough=.57-.18*bare+.34*oxide
        relief+=.32*oxide+.13*mottle
    elif kind==1:
        # Galvanising. Separate patches of zinc crystal grain, without stamped repeats.
        flecks=noise(137,113); bloom=np.tanh(5.5*(flecks+.23*mottle))
        worn=smooth((-.15-scatter)*6)
        gray=161.+14*bloom+16*worn
        rgb=gray[:,:,None]+np.array([1.,8.,14.])
        metal=.92-.24*smooth((scatter-.23)*4)
        rough=.55-.19*worn+.071*bloom
        relief+=.20*flecks+.075*macro
    elif kind==2:
        # Bare machined edges and riveted fittings. Directional abrasion, not chrome on every part.
        worn=smooth((-.06-scatter)*5.5)
        rgb=(173+26*worn+15*brushed)[:,:,None]+np.array([.0,5.,8.])
        metal=.94+.055*worn
        rough=.28+.13*macro-.105*worn+.057*brushed
        relief+=.14*brushed
    else:
        # Safety paint is not metal. Chips are lower and show bare steel or oxide on the margins.
        chips=smooth((scatter-.19)*7.0)
        oxide=smooth((scatter-.27)*7.9)*.69
        rgb=np.array([169,124,54],np.float32)+chips[:,:,None]*np.array([-18,22,93])+oxide[:,:,None]*np.array([-29,-52,-95])
        metal=.055+.92*chips-.74*oxide
        rough=.47+.12*macro-.19*chips+.36*oxide
        relief-=.28*chips
    rgb+=np.array([.93,1.,1.02])[None,None,:]*(11*macro+9*mottle+12*brushed)[:,:,None]
    ry,rx=np.gradient(relief)
    normal=np.stack([-rx*2.35,ry*2.35,np.ones_like(rx)],axis=-1)
    normal/=np.linalg.norm(normal,axis=-1,keepdims=True)
    mr=np.stack([np.ones_like(rough),rough,metal],axis=-1)
    rgb=np.uint8(np.clip(rgb,0,255)+.0)
    mr=np.uint8(255*np.clip(mr,0,1)+.5)
    normal=np.uint8(255*(normal*.5+.5)+.5)
    return [Image.fromarray(np.pad(c,((PAD,PAD),(PAD,PAD),(0,0)),mode='edge')) for c in (rgb,mr,normal)]

if __name__=='__main__':
    out=Path(__file__).resolve().parents[2]/'dist/assets/m17';out.mkdir(parents=True,exist_ok=True)
    sz=512
    a=[Image.new('RGB',(2*sz,2*sz)) for k in range(3)]
    for k in range(4):
        for img,cell in zip(a,atlas_cell(k,sz-2*PAD)):
            img.paste(cell,((k%2)*sz,(k//2)*sz))
    for img,name,q in zip(a,('base','orm','normal'),(94,94,93)):
        img.save(out/f'metal-structure-{name}-hd.webp','WEBP',quality=q,method=6,lossless=(name=='orm'))
        img.resize((512,512),Image.Resampling.LANCZOS).save(out/f'metal-structure-{name}-compact.webp','WEBP',quality=q,method=6,lossless=(name=='orm'))
