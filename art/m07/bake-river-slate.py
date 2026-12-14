"""Unique worn river slate atlas for N07, with CC0 mineral micrograin."""
from pathlib import Path
import numpy as np
from PIL import Image,ImageFilter

ROOT=Path(__file__).resolve().parents[2]/'dist/assets'
OUT=ROOT/'m07-ford-slate'
OUT.mkdir(exist_ok=True)
W=256
rng=np.random.default_rng(41378)
U,V=np.meshgrid(np.linspace(0,1,W,endpoint=False),np.linspace(0,1,W,endpoint=False))
def soft(a,b):
    img=Image.fromarray(np.uint8(rng.random((b,a))*255)).resize((W,W),Image.Resampling.BICUBIC)
    return np.asarray(img,dtype=float)/255
def clamp(v):return np.clip(v,0,1)
def smooth(a,b,z):
    t=clamp((z-a)/(b-a));return t*t*(3-2*t)
def atlas(d):
    return np.concatenate((np.concatenate(d[:2],axis=1),np.concatenate(d[2:],axis=1)),axis=0)
src=Image.open(ROOT/'cc0-m15/forest_ground_04_diff_512.jpg').convert('L')
albedos=[];normals=[];roughness=[]
for i,base in enumerate([(132,139,145),(135,142,137),(145,143,134),(122,132,137)]):
    big=soft(4,6);mid=soft(14,17);fine=soft(70,50);small=soft(183,167)
    piece=src.crop(((i%2)*256,(i//2)*256,(i%2+1)*256,(i//2+1)*256))
    raw=np.asarray(piece,dtype=float)
    fine_scan=np.clip(raw-np.asarray(piece.filter(ImageFilter.GaussianBlur(2.8)),dtype=float),-34,34)
    # Thin tapered beds run across the stone. No cellular network / tile cracks:
    # wet silt gathers in shallow, short discontinuous bedding planes.
    bed=(.38+.10*i)*U+V+.10*(big-.5)+.047*(mid-.5)
    line=(.5+.5*np.sin((bed*7.2+i*.61)*np.pi*2))**8
    continuation=smooth(.28,.65,.69*big+.34*mid)
    hair=(.5+.5*np.sin((bed*16.60+i*.37)*np.pi*2))**19
    band=(.5+.5*np.sin((bed*2.6-i*.17)*np.pi*2))
    washed=smooth(.30,.73,.77*big+.16*fine+.09*mid)
    quartz=smooth(.80,.98,soft(110,116))*.42*continuation
    L=1+.17*(big-.5)+.12*(mid-.5)+.062*(band-.5)-.085*line*continuation+.063*hair*continuation
    L+=fine_scan*.0024+.013*(small-.5)+quartz*.20
    base=np.array(base,dtype=float)
    rgb=base[None,None,:]*L[...,None]
    rgb+=(washed-.5)[...,None]*np.array([-2.1,1.3,1.8])
    albedos.append(np.uint8(np.clip(rgb,0,255)))
    # Relief in the few microns of grain, not painted broken stone slabs.
    depth=.083*(fine-.5)+.053*(fine_scan/34)+.031*(small-.5)-.064*line*continuation+.031*hair*continuation
    dy,dx=np.gradient(depth)
    n=np.dstack((-dx*.65,dy*.65,np.full_like(dx,.44)))
    n/=np.linalg.norm(n,axis=2,keepdims=True)
    normals.append(np.uint8((n*.5+.5)*255))
    rough=np.uint8(np.clip(.82-.22*washed+.05*line+.06*mid,.54,.88)*255)
    roughness.append(np.stack((rough,rough,rough),axis=2))
for name,data,quality in [('schiste-roule',albedos,89),('schiste-roule-normal',normals,87),('schiste-roule-rugosite',roughness,82)]:
    Image.fromarray(atlas(data)).save(OUT/(name+'.webp'),quality=quality,method=6)
