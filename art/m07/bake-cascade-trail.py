"""Unique N07 damp footpath atlas using the existing CC0 forest and rock scans."""
from pathlib import Path
import math
import numpy as np
from PIL import Image,ImageFilter

ROOT=Path(__file__).resolve().parents[2]/'dist/assets'
OUT=ROOT/'m07-cascade-trail'
OUT.mkdir(exist_ok=True)
W,H=256,1024
rng=np.random.default_rng(90772)
U,V=np.meshgrid(np.linspace(0,1,W,endpoint=False),np.linspace(1,0,H,endpoint=False))
def pattern(a,b):
    v=Image.fromarray(np.uint8(rng.random((b,a))*255)).resize((W,H),Image.Resampling.BICUBIC)
    return np.asarray(v)/255.
def read(file):
    return np.asarray(Image.open(ROOT/file).convert('RGB'),dtype=np.float64)
def sample(img,x,y):
    # Bilinear, repeat-safe sampling with irregular scale and domain warping.
    sx=x*img.shape[1];sy=y*img.shape[0]
    X=np.floor(sx).astype(int);Y=np.floor(sy).astype(int)
    a=(sx-X)[...,None];b=(sy-Y)[...,None]
    ix=X%img.shape[1];iy=Y%img.shape[0];jx=(X+1)%img.shape[1];jy=(Y+1)%img.shape[0]
    return (img[iy,ix]*(1-a)+img[iy,jx]*a)*(1-b)+(img[jy,ix]*(1-a)+img[jy,jx]*a)*b
def lerp(a,b,t):return a+(b-a)*t
def smooth(a,b,z):
    t=np.clip((z-a)/(b-a),0,1);return t*t*(3-2*t)
def chroma(a,rgb,amt=.36):
    l=a@np.array([.25,.55,.20])
    return lerp(a,l[...,None]*np.array(rgb),amt)
forest=read('cc0-m15/forest_ground_04_diff_512.jpg')
rock=read('cc0-m13/rocky_terrain_diff_512.jpg')
big=pattern(4,17);mid=pattern(13,56);detail=pattern(41,141);islands=pattern(7,28)
X=U*.92+.20*big+.045*mid+.32*V
Y=V*4.85+.22*big+.078*mid
A=sample(forest,X,Y)
B=sample(forest,X*.73+Y*.177+.41,Y*.64-X*.30+.17)
earth=lerp(A,B,smooth(.27,.76,islands)[...,None]*.82)
earth=chroma(earth,(1.075,1.005,.89),.25)
near_cliff=1-smooth(.11,.68,V)
patch=smooth(.52,.75,.66*big+.27*mid+.16*detail+near_cliff*.12)
stone=sample(rock,1.60*X+.09*Y+.07,1.11*Y+.12*X+.22)
stone=chroma(stone,(1.015,1.035,1),.68)
shale_weight=np.clip((.09+.63*near_cliff)*patch,0,.63)
width=np.abs(2*U-1)
damp=smooth(.40,.81,.56*big+.26*mid+.18*(1-U))
earth*= (1.095-.23*damp+.06*islands)[...,None]
out=lerp(earth,stone*1.03,shale_weight[...,None])
# Humus shows through irregular edges rather than ending at a parallel outline.
edge=smooth(.44,.94,width)*(.28+.55*mid)
out=lerp(out,chroma(out,(.90,1.035,.85),.71)*.81,edge[...,None])
margin=.11+(islands-.5)*.23+(detail-.5)*.077
open_edge=(1-width)-margin
cover=smooth(-.035,.31,open_edge)*smooth(0,.082,V)*smooth(0,.15,1-V)
# Washouts soften the margins at larger scales, never obscure the centre path.
cover*=1-smooth(.64,.83,mid)*smooth(.39,.90,width)*.65
rgb=np.dstack((np.uint8(np.clip(out,0,255)),np.uint8(np.clip(cover,0,1)*255)))
Image.fromarray(rgb).save(OUT/'schiste-humus.webp',quality=89,method=6,alpha_quality=90)
# Match the albedo microrelief, excluding broad tone/illumination variation.
l=(out@np.array([.25,.54,.21]))/255.
low=np.asarray(Image.fromarray(np.uint8(l*255)).filter(ImageFilter.GaussianBlur(2.2)))/255.
height=(l-low)*1.5+.04*detail
dy,dx=np.gradient(height)
N=np.dstack((-dx*.86,dy*.86,np.full_like(dx,.86)))
N/=np.linalg.norm(N,axis=2,keepdims=True)
Image.fromarray(np.uint8(np.clip((N*.5+.5)*255,0,255))).save(OUT/'schiste-humus-normales.webp',quality=82,method=6)
