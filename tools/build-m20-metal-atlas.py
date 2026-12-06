"""Generate the shared N20 PBR atlas from the already-vendored CC0 scans."""
from pathlib import Path
import numpy as np
from PIL import Image,ImageFilter
root=Path(__file__).resolve().parents[1]
src=root/'dist/assets'
dest=src/'m20-workshop'
S=256
def read(name, crop=None):
    im=Image.open(src/name).convert('RGB')
    if crop: im=im.crop(crop)
    return np.asarray(im.resize((S,S),Image.Resampling.LANCZOS)).astype(float)/255
def gray(a):return a@np.array([.2126,.7152,.0722])
def rgb(a):return np.repeat(a[...,None],3,axis=-1)
def middle(name,kind):return read(f'ligne9/l9-{name}_{kind}_512.jpg',(90,90,440,440))
def paint(kind):return read(f'cc0/rusty_painted_metal_{kind}_512.jpg',(36,36,476,476))
x,y=np.meshgrid(np.arange(S),np.arange(S))
rng=np.random.default_rng(6920)
brushing=(np.sin(y*2.7+.3*np.sin(x*.025))*.012+np.sin(y*1.1+x*.013)*.010)
wear=gray(middle('metal_plate','diff'))
worn=gray(paint('diff'))
paint_pat=np.clip((worn-np.median(worn))*1.13+.84,.42,1)
bright=np.clip(.86+(wear-np.median(wear))*1.25+brushing,.44,1)
di=np.clip(.90+(rng.random((S,S))-.5)*.11+.037*np.sin(x*2.9)*np.sin(y*2.9),.67,1)
glass=np.clip(.97-.04*np.sin(x/47)**2,0,1)
# OpenGL tangent-space normal encoded as RGB; slight brushing layered over the scan.
def normals(a,gain,extra=0):
    v=a*2-1;v[...,:2]*=gain;v[...,1]+=extra
    v/=np.maximum(1e-6,np.sqrt((v*v).sum(axis=-1,keepdims=True)))
    return (v+1)*.5
flat=np.full((S,S,3),.5);flat[:,:,2]=1
# Color of diffuse maps stays neutral, tinted per part by the vertex colors.
normal=[normals(middle('metal_plate','nor'),.82,brushing),normals(paint('normal'),.58),flat,flat]
albedo=[rgb(bright),rgb(paint_pat),rgb(di),rgb(glass)]
def orm(r,m):
    r=np.broadcast_to(r,(S,S));m=np.broadcast_to(m,(S,S));return np.stack([np.ones_like(r),r,m],axis=-1)
rough=gray(middle('metal_plate','rough'));p_rough=gray(paint('rough'))
mask=[orm(.38+.28*rough,.84),orm(.41+.44*p_rough,.27),orm(.69+.19*di,.01),orm(.28,.03)]
for name,tiles in [('metal-albedo',albedo),('metal-normal',normal),('metal-orm',mask)]:
    image=Image.new('RGB',(S*2,S*2))
    for i,t in enumerate(tiles):
        im=Image.fromarray(np.uint8(np.clip(t*255,0,255)))
        image.paste(im,((i%2)*S,(1-i//2)*S))
    image.save(dest/(name+'.webp'),format='WEBP',quality=86 if name=='metal-normal' else 83,method=6)
